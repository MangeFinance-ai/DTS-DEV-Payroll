import { dbRpc } from '../../../lib/db'
import { logSupabaseError } from '../../../lib/supabase-error'

/**
 * Employment & Benefits (files 54, 54a, 54d, 63 and 41; PROPOSED, NOT APPLIED). Every call is one secured function; no table is read or written here.
 * ⚠️ A block the caller may not read is { status: 'hidden' }, never an error for the whole tab, and never "none": hidden means "not allowed to see".
 * ⚠️ Bank and tax come back masked (last four only). Ciphertext never leaves the database, and nothing here asks for it.
 */
export type BlockStatus = 'complete' | 'missing' | 'pending' | 'hidden'
export type LegalEntityRef = { id: string; code: string; name: string; currency_code: string | null }
export type BenefitsSummary = {
  employee: { employee_id: string; employee_number: string; name: string; employment_type: string | null; worker_type: string | null; legal_entity: LegalEntityRef | null; is_self: boolean }
  compensation: { status: BlockStatus; currency?: string | null; frequency?: string | null; effective_from?: string | null; base?: number; recurring_allowances?: number; gross_monthly?: number; lines?: number; estimate?: number | null; calc_status?: string }
  leave: { status: BlockStatus; policies_applicable?: number; balances?: unknown }
  bank: { status: BlockStatus; country_code?: string; bank_name?: string; account_holder_name?: string; account_last4?: string; ifsc?: string | null; routing_last4?: string | null; account_type?: string | null; updated_at?: string }
  tax: {
    status: BlockStatus; country_code?: string; effective_from?: string; effective_to?: string | null; tax_regime?: string | null; pan_last4?: string | null; pf_eligible?: boolean | null; esi_eligible?: boolean | null
    pt_state_code?: string | null; nps_opt_in?: boolean | null; filing_status?: string | null; w4_step2_multiple_jobs?: boolean | null; w4_dependents_amount?: number | null; w4_other_income?: number | null
    w4_deductions?: number | null; w4_extra_withholding?: number | null; state_code?: string | null; state_election_percent?: number | null
  }
  completion: { percent: number; items: { item: string; label: string; done: boolean | null; status?: string; section?: string }[]; missing?: { item: string; label: string; section: string }[] } | null
}
export type PayEarning = { component: string; amount: number; currency_code: string; frequency: string | null; effective_from: string }
export type PayCatalogLine = { config_id: string; code: string | null; label: string; calculation_method: string; percentage: number | null; fixed_amount: number | null; cap_amount: number | null; is_statutory: boolean; amount: number | null; source: string }
export type CompensationDetail = { employee_id: string; as_of: string; currency: string | null; earnings: PayEarning[]; deductions: PayCatalogLine[]; employer_contributions: PayCatalogLine[]; calc_status: string }
export type CompensationHistoryRow = { change_id: string; component: string; event: string; previous_amount: number | null; new_amount: number | null; currency_code: string | null; effective_from: string | null; reason: string | null; changed_at: string; changed_by: string | null }
export type SetupItem = { item: string; label: string; section: string }
export type DashboardResult = {
  total: number; configured: number; incomplete: number; payroll_ready: number; pending_requests: number | null; employees_without_legal_entity: number
  employees_requiring_configuration: { employee_id: string; employee_number: string; name: string; department: string | null; missing: SetupItem[]; open_section: string | null }[]
  recent_changes: { employee_id: string; employee_number: string; name: string; component: string; previous_amount: number | null; new_amount: number | null; currency_code: string | null; effective_from: string | null; changed_at: string; changed_by: string | null }[]
}
export type BenefitType = 'health' | 'dental' | 'vision' | 'retirement' | 'life' | 'disability' | 'other'
export type HowPaid = 'payroll_deduction' | 'employer_paid' | 'paid_directly' | 'other'
export type Enrollment = {
  enrollment_id: string; plan_name: string; benefit_type: BenefitType; coverage: string | null; employee_amount: number; employer_amount: number; currency_code: string; how_paid: HowPaid
  effective_from: string; effective_to: string | null; notes: string | null; replaces_enrollment_id: string | null; is_current: boolean; is_active: boolean; created_at: string
}
export type EnrollmentInput = { plan_name: string; benefit_type: BenefitType; coverage: string | null; employee_amount: number; employer_amount: number; currency_code: string; how_paid: HowPaid; effective_from: string; effective_to: string | null; notes: string | null }

async function call<T>(operation: string, fn: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await dbRpc(fn, args)
  if (error) { logSupabaseError(operation, error); throw error }
  return data as T
}

export const getBenefitsSummary = (organizationId: number, employeeId: string) => call<BenefitsSummary>('getBenefitsSummary', 'fn_employee_benefits_summary', { p_organization_id: organizationId, p_employee_id: employeeId })
export const getCompensationDetail = (organizationId: number, employeeId: string) => call<CompensationDetail>('getCompensationDetail', 'fn_employee_compensation_get', { p_organization_id: organizationId, p_employee_id: employeeId, p_as_of: null })
export const getCompensationHistory = (organizationId: number, employeeId: string) =>
  call<{ history?: CompensationHistoryRow[] }>('getCompensationHistory', 'fn_employee_compensation_history', { p_organization_id: organizationId, p_employee_id: employeeId }).then((r) => r?.history ?? [])
export const saveCompensation = (organizationId: number, employeeId: string, changes: { compensation_type: string; amount: number; frequency?: string }[], effectiveFrom: string, reason: string) =>
  call<{ rows_added: number; rows_closed: number; gross_monthly: number; currency_code: string }>('saveCompensation', 'fn_employee_compensation_save', { p_organization_id: organizationId, p_employee_id: employeeId, p_changes: changes, p_effective_from: effectiveFrom, p_reason: reason })
export const getCompensationDashboard = (organizationId: number, legalEntity: string | null = null) =>
  call<DashboardResult>('getCompensationDashboard', 'fn_compensation_dashboard', { p_organization_id: organizationId, p_legal_entity: legalEntity })

export const listBenefitEnrollments = (employeeId: string, includeHistory = false) =>
  call<{ rows?: Enrollment[] }>('listBenefitEnrollments', 'fn_benefit_enrollments_list', { p_employee_id: employeeId, p_include_history: includeHistory })
    .then((r) => (r?.rows ?? []).map((x) => ({ ...x, employee_amount: Number(x.employee_amount), employer_amount: Number(x.employer_amount) })))
export const saveBenefitEnrollment = (employeeId: string, replaces: string | null, input: EnrollmentInput) =>
  call<{ enrollment_id: string }>('saveBenefitEnrollment', 'fn_benefit_enrollment_save', { p_employee_id: employeeId, p_replaces: replaces, p_payload: input })

export const listOrgLegalEntities = (organizationId: number) =>
  call<{ rows?: LegalEntityRef[] }>('listOrgLegalEntities', 'fn_org_legal_entities', { p_organization_id: organizationId }).then((r) => r?.rows ?? [])
export const setEmployeeLegalEntity = (employeeId: string, legalEntityId: string | null) =>
  call<{ employee_id: string; legal_entity: LegalEntityRef | null }>('setEmployeeLegalEntity', 'fn_set_employee_legal_entity', { p_employee_id: employeeId, p_legal_entity_id: legalEntityId })

/** Bank and tax saves (file 54a keeps the signature: the payload gains country_code and the US fields). */
export type BankSaveInput =
  | { country_code: 'IN'; account_holder_name: string; bank_name: string; branch?: string | null; ifsc: string; account_number: string; confirm_account_number: string }
  | { country_code: 'US'; account_holder_name: string; bank_name: string; routing_number: string; account_type: 'checking' | 'savings'; account_number: string; confirm_account_number: string }
export type TaxSaveInput =
  | { country_code: 'IN'; pan: string; tax_regime: 'old' | 'new'; effective_from?: string }
  | { country_code: 'US'; filing_status: 'single' | 'mfj' | 'hoh'; w4_step2_multiple_jobs: boolean; w4_dependents_amount: number; w4_other_income: number; w4_deductions: number; w4_extra_withholding: number; state_code: string | null; state_election_percent: number | null; effective_from?: string }
export const saveBankAccountV2 = (employeeId: string, input: BankSaveInput) => call<{ account_last4: string }>('saveBankAccountV2', 'fn_wfo_save_employee_bank_account', { p_employee_id: employeeId, p_payload: input })
/** An employee saving or removing THEIR OWN bank account (file 82). Own record only; no HR approval. The database checks CREATE / UPDATE / DELETE on WFO_MY_BANK. */
export const saveMyBankAccount = (input: BankSaveInput) => call<{ account_last4: string }>('saveMyBankAccount', 'fn_wfo_save_my_bank_account', { p_payload: input })
export const removeMyBankAccount = () => call<{ removed: number }>('removeMyBankAccount', 'fn_wfo_remove_my_bank_account', {})
export const saveTaxProfileV2 = (employeeId: string, input: TaxSaveInput) => call<{ country_code: string }>('saveTaxProfileV2', 'fn_wfo_save_employee_tax_profile', { p_employee_id: employeeId, p_payload: input })
