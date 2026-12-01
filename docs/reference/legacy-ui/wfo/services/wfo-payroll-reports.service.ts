import { dbRpc } from '../../../lib/db'
import { logSupabaseError } from '../../../lib/supabase-error'

/**
 * Payroll > Reports (supabase/ats-adoption/37_payroll_reports_PROPOSED.sql). Every function is SECURITY DEFINER and re-checks the session, the organization and the
 * caller's MFIN_PAYROLL_REPORTS privilege; the register (file 20) and readiness (file 31) are reused through wfo-payroll.service. Services throw, so a failed read
 * never looks like an empty report. The bank sheet is the only call that returns full account numbers; it is audited on the server and never shown on screen.
 */

async function call<T>(operation: string, fn: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await dbRpc(fn, args)
  if (error) { logSupabaseError(operation, error); throw error }
  return data as T
}

const n = (v: unknown) => Number(v ?? 0)
const nn = (v: unknown) => (v == null ? null : Number(v))

export interface ReportRun { run_id: string; payroll_month: string; status: string; currency_code: string; total_gross: number | null; total_net: number | null; employee_count: number | null; created_at: string }
export const listReportRuns = (organizationId: number) =>
  call<{ runs: ReportRun[] }>('listReportRuns', 'fn_payroll_report_runs', { p_organization_id: organizationId }).then((r) => (r.runs ?? []).map((x) => ({ ...x, total_gross: nn(x.total_gross), total_net: nn(x.total_net), employee_count: nn(x.employee_count) })))

export interface VarianceRow { employee_number: string; employee_name: string; net_now: number | null; net_previous: number | null; change: number; change_percent: number | null; flagged: boolean; note: string | null }
export interface VarianceReport { run_id: string; previous_run_id: string | null; previous_payroll_month: string | null; threshold: number; currency_code: string; rows: VarianceRow[] }
export const getVarianceReport = (runId: string, threshold: number) =>
  call<VarianceReport>('getVarianceReport', 'fn_payroll_report_variance', { p_run_id: runId, p_threshold: threshold })
    .then((r) => ({ ...r, rows: (r.rows ?? []).map((x) => ({ ...x, net_now: nn(x.net_now), net_previous: nn(x.net_previous), change: n(x.change), change_percent: nn(x.change_percent) })) }))

export interface PayslipStatusRow { employee_number: string; employee_name: string; status: string; approved_at: string | null; published_at: string | null; download_count: number }
export const getPayslipStatusReport = (runId: string) =>
  call<{ run_id: string; run_status: string; rows: PayslipStatusRow[] }>('getPayslipStatusReport', 'fn_payroll_report_payslip_status', { p_run_id: runId })
    .then((r) => ({ ...r, rows: (r.rows ?? []).map((x) => ({ ...x, download_count: n(x.download_count) })) }))

export interface AuditPerson { auth_user_id: string; display_name: string | null }
export interface RunAudit {
  run_id: string; payroll_month: string; status: string; created_at: string; updated_at: string
  created_by: AuditPerson | null; approved_at: string | null; approved_by: AuditPerson | null; published_at: string | null; published_by: AuditPerson | null; same_person: boolean
}
export const getRunAudit = (runId: string) => call<RunAudit>('getRunAudit', 'fn_payroll_report_run_audit', { p_run_id: runId })

export interface DeductionSummaryRow { deduction_type: string; label: string; borne_by: 'employee' | 'employer'; is_statutory: boolean; statutory_code: string | null; employees: number; total: number }
export const getDeductionSummary = (runId: string) =>
  call<{ run_id: string; currency_code: string; rows: DeductionSummaryRow[] }>('getDeductionSummary', 'fn_payroll_report_deduction_summary', { p_run_id: runId })
    .then((r) => ({ ...r, rows: (r.rows ?? []).map((x) => ({ ...x, employees: n(x.employees), total: n(x.total) })) }))

export interface DepartmentCostRow { department_id: number | null; department_name: string; employees: number; gross: number; deductions: number; net: number; employer_cost: number; percent_of_gross: number }
export interface DepartmentCost { run_id: string; currency_code: string; departments: DepartmentCostRow[]; people: { employee_number: string; department_name: string }[] }
export const getDepartmentCost = (runId: string) =>
  call<DepartmentCost>('getDepartmentCost', 'fn_payroll_report_department_cost', { p_run_id: runId })
    .then((r) => ({ ...r, departments: (r.departments ?? []).map((d) => ({ ...d, employees: n(d.employees), gross: n(d.gross), deductions: n(d.deductions), net: n(d.net), employer_cost: n(d.employer_cost), percent_of_gross: n(d.percent_of_gross) })), people: r.people ?? [] }))

export interface PayHistoryRow { employee_number: string; employee_name: string; compensation_type: string; amount: number; currency_code: string; effective_from: string; effective_to: string | null; is_active: boolean; change_reason: string | null; changed_at: string | null; changed_by: string | null }
export const getPayHistory = (employeeId: string | null = null) =>
  call<{ rows: PayHistoryRow[] }>('getPayHistory', 'fn_payroll_report_pay_history', { p_employee_id: employeeId }).then((r) => (r.rows ?? []).map((x) => ({ ...x, amount: n(x.amount) })))

export interface BankSheetRow { employee_number: string; employee_name: string; bank_name: string | null; branch: string | null; ifsc: string | null; account_number: string | null; net_pay: number; flag: string | null }
/** *** Returns FULL account numbers and writes an audit row on the server. Used only to build the download; the numbers are never put on screen or in a log. *** */
export const getBankSheet = (runId: string) =>
  call<{ run_id: string; payroll_month: string; currency_code: string; rows: BankSheetRow[] }>('getBankSheet', 'fn_payroll_bank_sheet', { p_run_id: runId })
    .then((r) => ({ ...r, rows: (r.rows ?? []).map((x) => ({ ...x, net_pay: n(x.net_pay) })) }))
