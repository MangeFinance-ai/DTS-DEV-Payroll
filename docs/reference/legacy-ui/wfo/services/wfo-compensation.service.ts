import { dbFrom, dbRpc } from '../../../lib/db'
import { logSupabaseError, safeServerMessage } from '../../../lib/supabase-error'

/**
 * People > Compensation (supabase/ats-adoption/27_payroll_people_data_PROPOSED.sql).
 *
 * The list comes from one SECURITY DEFINER function; the pay rows are read through the existing RLS on wfo_employee_compensation;
 * every write is a function that re-checks the session, the organization, the privilege and the owner rule (nobody changes their own
 * pay, bank account or tax profile). Services throw, so a failed read never looks like an empty list; the screen shows the server's own
 * refusal text when it is safe (`compensationMessage`).
 *
 * ⚠️ SECRETS. The account number and the PAN are passed to the save functions and nowhere else: not stored on a returned object, not
 *    logged (logSupabaseError records the operation and the error code, never the request), not part of a thrown message. The save
 *    functions return the MASKED row only, and no read function returns a number or a PAN at all.
 */

/**
 * The own-record refusal ends "...organization admin.", which safeServerMessage's schema-leak filter (it drops anything containing "admin.")
 * would replace with the fallback. It is our own sentence, so it is let through by its fixed opening; every other message still goes through the filter.
 */
const OWN_RECORD_PREFIX = 'You cannot change your own pay details.'

/** File 54 and 54d word the same refusal for pay and for benefit enrollments; both end "...HR admin." / "...organization admin." and would be dropped by the filter. */
const OWN_RECORD_PREFIXES = [OWN_RECORD_PREFIX, 'You can\'t change your own pay.', 'You cannot change your own benefit enrollments.']
/** File 43's currency guard: "<Name>'s pay is set in USD, but <entity> pays in INR. Change the pay currency or move <Name> to the right legal entity." Shown as written, never as a generic error. */
const CURRENCY_GUARD = /pay is set in [A-Z]{3}, but .+ pays in [A-Z]{3}\. Change the pay currency or move /

export function compensationMessage(error: unknown, fallback: string): string {
  const e = (error && typeof error === 'object' ? error : {}) as { code?: unknown; message?: unknown }
  const message = typeof e.message === 'string' ? e.message : ''
  if (e.code === '42501' && OWN_RECORD_PREFIXES.some((prefix) => message.startsWith(prefix))) return message
  if (e.code === '23514' && CURRENCY_GUARD.test(message)) return message
  return safeServerMessage(error, fallback)
}

async function call<T>(operation: string, fn: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await dbRpc(fn, args)
  if (error) { logSupabaseError(operation, error); throw error }
  return data as T
}

/** The components the payroll generator recognises (and fn_wfo_set_employee_compensation allows), in payslip order. */
export const COMPENSATION_COMPONENTS: readonly { code: string; label: string }[] = Object.freeze([
  { code: 'basic', label: 'Basic' },
  { code: 'hra', label: 'House rent allowance' },
  { code: 'transport_allowance', label: 'Transport allowance' },
  { code: 'other_allowance', label: 'Other allowance' },
  { code: 'wellbeing_subsidy', label: 'Wellbeing subsidy' },
  { code: 'bonus', label: 'Bonus' },
])

export function componentLabel(code: string): string {
  return COMPENSATION_COMPONENTS.find((c) => c.code === code)?.label ?? code.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase())
}

/**
 * One row per active employee. `has_bank`, `bank_last4`, `has_tax`, `tax_regime` and `pan_last4` are NULL when the caller may not
 * read that screen: null means "not allowed to see", never "none". `is_self` is true for the signed-in user's own record.
 */
export interface EmployeePayStatus {
  employee_id: string
  employee_number: string
  display_name: string
  department_name: string | null
  has_pay: boolean
  gross_monthly: number
  currency_code: string
  has_bank: boolean | null
  bank_last4: string | null
  has_tax: boolean | null
  tax_regime: 'old' | 'new' | null
  pan_last4: string | null
  is_self: boolean
}

export const listEmployeePayStatus = (organizationId: number) =>
  call<EmployeePayStatus[]>('listEmployeePayStatus', 'fn_wfo_employee_pay_status', { p_organization_id: organizationId })
    .then((rows) => (rows ?? []).map((r) => ({ ...r, gross_monthly: Number(r.gross_monthly ?? 0) })))

export interface CompensationRow {
  employee_compensation_id: string
  compensation_type: string
  amount: number
  currency_code: string
  effective_from: string
  effective_to: string | null
  change_reason: string | null
}

/** Every pay row of one person, newest first. Reads through RLS (READ on WFO_HR_EMP_COMPENSATION); a failure throws. */
export async function listEmployeeCompensation(employeeId: string): Promise<CompensationRow[]> {
  const { data, error } = await dbFrom('wfo_employee_compensation')
    .select('employee_compensation_id, compensation_type, amount, currency_code, effective_from, effective_to, change_reason')
    .eq('employee_id', employeeId).eq('status', true)
    .order('effective_from', { ascending: false })
  if (error) { logSupabaseError('listEmployeeCompensation', error); throw error }
  return ((data ?? []) as CompensationRow[]).map((r) => ({ ...r, amount: Number(r.amount) }))
}

/** Rows in force on `day` (an ISO date): started, and not ended. */
export function currentRows(rows: CompensationRow[], day: string): CompensationRow[] {
  return rows.filter((r) => r.effective_from <= day && (r.effective_to == null || r.effective_to >= day))
}

export interface PayLine { compensation_type: string; amount: number }

export interface SetCompensationResult { employee_id: string; effective_from: string; rows_closed: number; rows_added: number; gross_monthly: number; currency_code: string }

export const setEmployeeCompensation = (input: { employeeId: string; effectiveFrom: string; reason: string; lines: PayLine[] }) =>
  call<SetCompensationResult>('setEmployeeCompensation', 'fn_wfo_set_employee_compensation', {
    p_employee_id: input.employeeId, p_effective_from: input.effectiveFrom, p_reason: input.reason, p_lines: input.lines,
  })

export interface BankAccountInput {
  account_holder_name: string
  bank_name: string
  branch: string
  ifsc: string
  account_number: string
  confirm_account_number: string
}
/** What a save returns: never the number. */
export interface MaskedBankAccount { bank_account_id: string; employee_id: string; account_holder_name: string; bank_name: string; branch: string | null; ifsc: string; account_last4: string; updated_at: string; duplicate_account_warning: boolean }

export const saveEmployeeBankAccount = (employeeId: string, input: BankAccountInput) =>
  call<MaskedBankAccount>('saveEmployeeBankAccount', 'fn_wfo_save_employee_bank_account', { p_employee_id: employeeId, p_payload: input })

export interface TaxProfileInput { pan: string; tax_regime: 'old' | 'new' }
export interface MaskedTaxProfile { tax_profile_id: string; employee_id: string; pan_last4: string; tax_regime: 'old' | 'new'; updated_at: string }

export const saveEmployeeTaxProfile = (employeeId: string, input: TaxProfileInput) =>
  call<MaskedTaxProfile>('saveEmployeeTaxProfile', 'fn_wfo_save_employee_tax_profile', { p_employee_id: employeeId, p_payload: input })

/** The masked bank details already on file, read through RLS and the column privileges (the ciphertext columns are not selectable). */
export interface BankAccountOnFile { account_holder_name: string; bank_name: string; branch: string | null; ifsc: string; account_last4: string }
export async function getBankAccountOnFile(employeeId: string): Promise<BankAccountOnFile | null> {
  const { data, error } = await dbFrom('wfo_employee_bank_account')
    .select('account_holder_name, bank_name, branch, ifsc, account_last4').eq('employee_id', employeeId).eq('status', true).maybeSingle()
  if (error) { logSupabaseError('getBankAccountOnFile', error); throw error }
  return (data as BankAccountOnFile | null) ?? null
}
