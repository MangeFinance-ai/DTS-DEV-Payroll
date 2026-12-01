import { dbFrom, dbRpc } from '../../../lib/db'
import { logSupabaseError } from '../../../lib/supabase-error'

/**
 * Payroll > Taxes and statutory (supabase/ats-adoption/38_payroll_statutory_PROPOSED.sql). What is owed is derived by the database on every call from the lines of APPROVED runs; nothing is
 * synced and nothing about a rate or a due date lives in this code: authorities and their due-date rules are data an admin enters. Writes go through functions only.
 * Services throw, so a failed read never looks like an empty tracker.
 */

async function call<T>(operation: string, fn: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await dbRpc(fn, args)
  if (error) { logSupabaseError(operation, error); throw error }
  return data as T
}

const n = (v: unknown) => Number(v ?? 0)

export type ObligationStatus = 'paid' | 'rule_missing' | 'overdue' | 'due_soon' | 'upcoming'

export interface StatutoryPayment { payment_id: string; paid_on: string; amount: number; reference_number: string; bank_account_note: string | null; status: 'recorded' | 'voided'; void_reason: string | null }
export interface Obligation {
  run_id: string; payroll_month: string; authority_id: string; authority_name: string
  amount_owed_employee: number; amount_owed_employer: number; due_date: string | null; amount_paid: number; status: ObligationStatus
  filing_status: 'filed' | 'not_filed'; filing_id: string | null; filed_on: string | null; acknowledgement_number: string | null; payments: StatutoryPayment[]
}
export interface ObligationsResult { organization_id: number; currency_code: string | null; today: string; due_soon_days: number; draft_runs: number; filed_this_year: number; rows: Obligation[] }

export const getStatutoryObligations = (organizationId: number, dueSoonDays = 10) =>
  call<ObligationsResult>('getStatutoryObligations', 'fn_payroll_statutory_obligations', { p_organization_id: organizationId, p_due_soon_days: dueSoonDays })
    .then((r): ObligationsResult => ({
      ...r, draft_runs: n(r.draft_runs), filed_this_year: n(r.filed_this_year),
      rows: (r.rows ?? []).map((o) => ({ ...o, amount_owed_employee: n(o.amount_owed_employee), amount_owed_employer: n(o.amount_owed_employer), amount_paid: n(o.amount_paid), payments: (o.payments ?? []).map((p) => ({ ...p, amount: n(p.amount) })) })),
    }))

export interface Authority {
  authority_id: string; organization_id: number; name: string; country_code: string | null; statutory_codes: string[]
  payment_due_day: number | null; payment_due_month_offset: number | null; return_frequency: 'monthly' | 'quarterly' | 'annual' | 'none' | null
  return_due_day: number | null; return_due_month_offset: number | null; registration_label: string | null; registration_number: string | null; status: boolean
}

/** Every authority of the organization, active or not (the Rules tab). Read through the table's own policy: READ on MFIN_PAYROLL_STATUTORY. */
export async function listAuthorities(): Promise<Authority[]> {
  const { data, error } = await dbFrom('wfo_payroll_authority').select('*').order('name')
  if (error) { logSupabaseError('listAuthorities', error); throw error }
  return ((data ?? []) as unknown as Authority[]).map((a) => ({ ...a, statutory_codes: a.statutory_codes ?? [] }))
}

export interface AuthorityInput {
  name: string; country_code: string | null; statutory_codes: string[]; payment_due_day: number | null; payment_due_month_offset: number | null
  return_frequency: string | null; return_due_day: number | null; return_due_month_offset: number | null; registration_label: string | null; registration_number: string | null; status: boolean
}
export const saveAuthority = (organizationId: number, authorityId: string | null, input: AuthorityInput) =>
  call<unknown>('saveAuthority', 'fn_payroll_statutory_save_authority', { p_organization_id: organizationId, p_authority_id: authorityId, p_payload: input })

export interface PaymentInput { paid_on: string; amount: number; reference_number: string; bank_account_note: string | null }
export const recordStatutoryPayment = (organizationId: number, runId: string, authorityId: string, input: PaymentInput) =>
  call<unknown>('recordStatutoryPayment', 'fn_payroll_statutory_record_payment', { p_organization_id: organizationId, p_run_id: runId, p_authority_id: authorityId, p_payload: input })

export interface FilingInput { period_start: string; period_end: string; filed_on: string; acknowledgement_number: string }
export const recordStatutoryFiling = (organizationId: number, authorityId: string, input: FilingInput) =>
  call<unknown>('recordStatutoryFiling', 'fn_payroll_statutory_record_filing', { p_organization_id: organizationId, p_authority_id: authorityId, p_payload: input })

export const voidStatutoryEntry = (organizationId: number, kind: 'payment' | 'filing', id: string, reason: string) =>
  call<unknown>('voidStatutoryEntry', 'fn_payroll_statutory_void', { p_organization_id: organizationId, p_kind: kind, p_id: id, p_reason: reason })

export interface PaymentSheet { authority_name: string; registration_label: string | null; registration_number: string | null; currency_code: string | null; from: string; to: string; rows: Obligation[] }
export const getStatutoryPaymentSheet = (organizationId: number, authorityId: string, from: string, to: string) =>
  call<PaymentSheet>('getStatutoryPaymentSheet', 'fn_payroll_statutory_payment_sheet', { p_organization_id: organizationId, p_authority_id: authorityId, p_from: from, p_to: to })
    .then((r) => ({ ...r, rows: (r.rows ?? []).map((o) => ({ ...o, amount_owed_employee: n(o.amount_owed_employee), amount_owed_employer: n(o.amount_owed_employer), amount_paid: n(o.amount_paid), payments: o.payments ?? [] })) }))
