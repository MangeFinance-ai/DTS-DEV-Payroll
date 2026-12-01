import { dbRpc } from '../../../lib/db'
import { logSupabaseError, safeServerMessage } from '../../../lib/supabase-error'
import { parsePayslipDocument, type PayslipDocumentData, type PayslipTemplateChoice } from '../payslip/payslip-document'

/**
 * Payroll & Payslip.
 *
 * Every read and write goes through a SECURITY DEFINER function (supabase/ats-adoption/13_payroll_stage2_functions_PROPOSED.sql
 * and 20_payslip_download_PROPOSED.sql). Nothing here reads a payroll table directly any more: the functions re-check the
 * session, the active organization and the MFIN_MONTHLY_PAYROLL privilege, and that is the authority. The screens hide or
 * disable controls by privilege as a courtesy only.
 *
 * Services throw on failure so a failed read never looks like an empty result; callers show a retryable error.
 * `payrollMessage` turns a database error into text a person can act on (the server's own refusal text when it is safe).
 */

export function payrollMessage(error: unknown, fallback: string): string {
  return safeServerMessage(error, fallback)
}

async function call<T>(operation: string, fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = args ? await dbRpc(fn, args) : await dbRpc(fn)
  if (error) { logSupabaseError(operation, error); throw error }
  return data as T
}

export type PayrollRunStatus = 'draft' | 'processing' | 'processed' | 'paid' | 'cancelled'
export type PayslipStatus = 'draft' | 'approved' | 'published'

export interface PayrollRun {
  run_id: string
  organization_id: number
  payroll_month: string | null
  period_start: string
  period_end: string
  status: PayrollRunStatus
  currency_code: string
  total_gross: number | null
  total_deductions: number | null
  total_net: number | null
  employee_count: number | null
  notes: string | null
  run_by_auth_user_id: string | null
  approved_by_auth_user_id: string | null
  approved_at: string | null
  published_at: string | null
  published_by_auth_user_id: string | null
}

export interface PayrollRunSummary extends PayrollRun {
  payslips_draft: number
  payslips_approved: number
  payslips_published: number
}

export interface RunPayslip {
  payslip_id: string
  employee_id: string
  employee_name: string
  employee_number: string
  period_start: string
  period_end: string
  currency_code: string
  gross_pay: number | null
  total_deductions: number | null
  net_pay: number | null
  status: PayslipStatus
  approved_at: string | null
  approved_by_auth_user_id: string | null
  published_at: string | null
  published_by_auth_user_id: string | null
}

export interface PayrollRunDetail { run: PayrollRun; payslips: RunPayslip[] }

export interface PayslipHeader extends RunPayslip {
  organization_id: number
  run_id: string | null
  run_by_auth_user_id: string | null
}

export interface PayslipLineBase {
  line_id: string
  type: string
  label: string
  description: string | null
  calculation_method: string
  base_amount: number | null
  percentage: number | null
  amount: number
  source: 'auto' | 'manual'
  display_order: number | null
}
export type PayslipEarningLine = PayslipLineBase
export interface PayslipDeductionLine extends PayslipLineBase {
  borne_by: 'employee' | 'employer'
  show_on_payslip: boolean
  is_statutory: boolean
  statutory_code: string | null
}
export interface PayslipDetail { payslip: PayslipHeader; earnings: PayslipEarningLine[]; deductions: PayslipDeductionLine[] }

export type LineKind = 'earning' | 'deduction'
export const EARNING_TYPES = ['basic', 'hra', 'allowance', 'bonus', 'other'] as const
export const DEDUCTION_TYPES = ['pf_employee', 'pf_employer', 'pt', 'tds', 'advance', 'loan', 'other'] as const

export interface PayrollRegisterRow {
  employee_number: string
  employee_name: string
  period_start: string
  period_end: string
  currency: string
  gross_pay: number
  tds: number
  professional_tax: number
  total_deductions: number
  net_pay: number
  status: string
}

// ── Pay runs (MFIN_MONTHLY_PAYROLL; labelled "Monthly Payroll" until file 32 renames it) ───────────────────────────────────────────────────────────

/**
 * Who is ready to be paid in a month (wfo.fn_payroll_readiness, file 31). Flags and a pay total only: no account number, no PAN, not even the last 4.
 * `currency_code` is the organization's own, so no screen has to guess one. `existing_run` is the month's non-cancelled run, if any.
 */
export interface PayrollReadinessPerson {
  employee_id: string
  employee_number: string
  display_name: string
  has_pay: boolean
  gross_monthly: number
  has_bank: boolean
  has_tax: boolean
  ready: boolean
  will_be_in_run: boolean
  issues: string[]
}
export interface PayrollReadiness {
  organization_id: number
  payroll_month: string
  currency_code: string
  existing_run: { run_id: string; status: PayrollRunStatus } | null
  people: PayrollReadinessPerson[]
}

export const getPayrollReadiness = (organizationId: number, payrollMonth: string) =>
  call<PayrollReadiness>('getPayrollReadiness', 'fn_payroll_readiness', { p_organization_id: organizationId, p_payroll_month: payrollMonth })
    .then((r) => ({ ...r, people: (r.people ?? []).map((p) => ({ ...p, gross_monthly: Number(p.gross_monthly ?? 0), issues: p.issues ?? [] })) }))

/**
 * The numbers behind Payroll home (wfo.fn_payroll_home_summary, file 35). Plain numbers, no personal data. Trend, latest and split come from APPROVED runs only
 * (processing or processed); a draft or cancelled run never counts. `run_state` is the current month's non-cancelled run. `currency_code` is the organization's own.
 */
export interface PayrollHomeTrendPoint { run_id: string; payroll_month: string; status: PayrollRunStatus; gross: number; deductions: number; net: number; employee_count: number }
export interface PayrollHomeSummary {
  organization_id: number
  currency_code: string | null
  this_month: string
  run_state: { run_id: string; status: PayrollRunStatus; payroll_month: string } | null
  trend: PayrollHomeTrendPoint[]
  latest: (PayrollHomeTrendPoint & { previous_net: number | null }) | null
  split: {
    earnings: { type: string; amount: number }[]
    statutory: { code: string; label: string; amount: number }[]
    other_deductions: { type: string; amount: number }[]
    employer_cost: number
  } | null
}

const num = (v: unknown) => Number(v ?? 0)

export const getPayrollHomeSummary = (organizationId: number) =>
  call<PayrollHomeSummary>('getPayrollHomeSummary', 'fn_payroll_home_summary', { p_organization_id: organizationId })
    .then((r): PayrollHomeSummary => ({
      ...r,
      trend: (r.trend ?? []).map((t) => ({ ...t, gross: num(t.gross), deductions: num(t.deductions), net: num(t.net), employee_count: num(t.employee_count) })),
      latest: r.latest ? { ...r.latest, gross: num(r.latest.gross), deductions: num(r.latest.deductions), net: num(r.latest.net), employee_count: num(r.latest.employee_count), previous_net: r.latest.previous_net == null ? null : num(r.latest.previous_net) } : null,
      split: r.split ? {
        earnings: (r.split.earnings ?? []).map((e) => ({ ...e, amount: num(e.amount) })),
        statutory: (r.split.statutory ?? []).map((e) => ({ ...e, amount: num(e.amount) })),
        other_deductions: (r.split.other_deductions ?? []).map((e) => ({ ...e, amount: num(e.amount) })),
        employer_cost: num(r.split.employer_cost),
      } : null,
    }))

export const listPayrollRuns = (organizationId: number) =>
  call<PayrollRunSummary[]>('listPayrollRuns', 'fn_wfo_payroll_runs', { p_organization_id: organizationId })

export const getPayrollRunDetail = (runId: string) =>
  call<PayrollRunDetail>('getPayrollRunDetail', 'fn_wfo_payroll_run_detail', { p_run_id: runId })

export const getPayslipDetail = (payslipId: string) =>
  call<PayslipDetail>('getPayslipDetail', 'fn_wfo_payslip_detail', { p_payslip_id: payslipId })

/** One run per organization per month; the organization-wide run is generated from compensation rows plus deduction config. */
export const generatePayrollRun = (input: { organizationId: number; payrollMonth: string }) =>
  call<PayrollRun>('generatePayrollRun', 'fn_wfo_generate_payroll_run', { p_organization_id: input.organizationId, p_payroll_month: input.payrollMonth })

export const cancelPayrollRun = (runId: string) => call<PayrollRun>('cancelPayrollRun', 'fn_wfo_cancel_payroll_run', { p_run_id: runId })
export const approvePayrollRun = (runId: string) => call<PayrollRun>('approvePayrollRun', 'fn_wfo_approve_payroll_run', { p_run_id: runId })
export const publishPayrollRun = (runId: string) => call<PayrollRun>('publishPayrollRun', 'fn_wfo_publish_payroll_run', { p_run_id: runId })
export const approvePayslip = (payslipId: string) => call<unknown>('approvePayslip', 'fn_wfo_approve_payslip', { p_payslip_id: payslipId })
export const publishPayslip = (payslipId: string) => call<unknown>('publishPayslip', 'fn_wfo_publish_payslip', { p_payslip_id: payslipId })

/** What the selected-payslip functions return (supabase/ats-adoption/20261111090000_payroll_selected_payslip_actions_PROPOSED.sql). */
export interface SelectedPayslipsResult { run_id: string; changed: number; run_status: PayrollRunStatus }

/**
 * Approve or publish the ticked payslips of one run in ONE call: either every one changes or none does. The function
 * re-checks the session, the organization, the privilege, that every id belongs to the run and is in the right status, and
 * (approve) the maker-checker rule of file 33.
 */
export const approvePayslips = (runId: string, payslipIds: string[]) =>
  call<SelectedPayslipsResult>('approvePayslips', 'fn_wfo_approve_payslips', { p_run_id: runId, p_payslip_ids: payslipIds })
export const publishPayslips = (runId: string, payslipIds: string[]) =>
  call<SelectedPayslipsResult>('publishPayslips', 'fn_wfo_publish_payslips', { p_run_id: runId, p_payslip_ids: payslipIds })

export const setPayslipLine = (kind: LineKind, lineId: string, amount: number) =>
  call<unknown>('setPayslipLine', 'fn_wfo_set_payslip_line', { p_kind: kind, p_line_id: lineId, p_amount: amount })

export const addPayslipLine = (payslipId: string, kind: LineKind, type: string, label: string, amount: number) =>
  call<unknown>('addPayslipLine', 'fn_wfo_add_payslip_line', { p_payslip_id: payslipId, p_kind: kind, p_type: type, p_label: label, p_amount: amount })

export const removePayslipLine = (kind: LineKind, lineId: string) =>
  call<unknown>('removePayslipLine', 'fn_wfo_remove_payslip_line', { p_kind: kind, p_line_id: lineId })

export const getPayrollRegister = (runId: string) =>
  call<PayrollRegisterRow[]>('getPayrollRegister', 'fn_payroll_register', { p_run_id: runId })

// ── Payslip document and templates (fn_payslip_templates, fn_payslip_document; file 20) ─────────────────────────

/** The active PAYROLL templates of the payslip's organization, default first. Needs read access to the payslip. */
export const getPayslipTemplates = (payslipId: string) =>
  call<PayslipTemplateChoice[]>('getPayslipTemplates', 'fn_payslip_templates', { p_payslip_id: payslipId })

/**
 * The frozen payslip, the chosen template (the default when none is given) and year to date. `forDownload` true asks the
 * server for download permission AND writes the download-log row; false is a view and logs nothing.
 */
export async function getPayslipDocument(payslipId: string, forDownload: boolean, templateId?: string | null): Promise<PayslipDocumentData> {
  const data = await call<unknown>('getPayslipDocument', 'fn_payslip_document', {
    p_payslip_id: payslipId, p_download: forDownload, p_template_id: templateId ?? null,
  })
  return parsePayslipDocument(data)
}

// ── CSV export of the register ─────────────────────────────────────────────────────────────────────────

/** RFC 4180: quote a field that holds a comma, quote or line break; double any quote inside it. */
function csvField(value: unknown): string {
  const text = value == null ? '' : String(value)
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

const REGISTER_COLUMNS: { header: string; pick: (r: PayrollRegisterRow) => unknown }[] = [
  { header: 'Employee No.', pick: (r) => r.employee_number },
  { header: 'Employee', pick: (r) => r.employee_name },
  { header: 'Period start', pick: (r) => r.period_start },
  { header: 'Period end', pick: (r) => r.period_end },
  { header: 'Currency', pick: (r) => r.currency },
  { header: 'Gross pay', pick: (r) => r.gross_pay },
  { header: 'TDS', pick: (r) => r.tds },
  { header: 'Professional tax', pick: (r) => r.professional_tax },
  { header: 'Total deductions', pick: (r) => r.total_deductions },
  { header: 'Net pay', pick: (r) => r.net_pay },
  { header: 'Status', pick: (r) => r.status },
]

export function buildRegisterCsv(rows: PayrollRegisterRow[]): string {
  const lines = [REGISTER_COLUMNS.map((c) => csvField(c.header)).join(',')]
  for (const row of rows) lines.push(REGISTER_COLUMNS.map((c) => csvField(c.pick(row))).join(','))
  return lines.join('\r\n') + '\r\n'
}

export function registerFileName(organizationId: number, payrollMonth: string): string {
  return `payroll-register-${organizationId}-${payrollMonth.slice(0, 7)}.csv`
}

/** Saves a CSV through a temporary link; the register is only ever built from rows the server returned. */
export function downloadCsv(fileName: string, csv: string): void {
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

// ── My Payslips (WFO_MY_PAYSLIPS), unchanged ─────────────────────────────────────────────────────────────

export interface MyPayslipListItem {
  payslip_id: string
  organization_id: number
  employee_id: string
  run_id: string | null
  legal_entity_id: number | null
  period_start: string
  period_end: string
  currency_code: string
  gross_pay: number | null
  total_deductions: number | null
  net_pay: number | null
  status: string
  approved_by_auth_user_id: string | null
  approved_at: string | null
  published_at: string | null
  published_by_auth_user_id: string | null
}
export type MyPayslipLine = { component_label: string; description: string | null; amount: number }
export type MyPayslipDetail = { payslip: MyPayslipListItem; earnings: MyPayslipLine[]; deductions: MyPayslipLine[] }

/** The SECURITY DEFINER function derives employee and organization from the caller's session. */
export async function listMyPayslips(): Promise<MyPayslipListItem[]> {
  const { data, error } = await dbRpc('fn_my_payslips')
  if (error) { logSupabaseError('listMyPayslips', error); throw error }
  return (data ?? []) as MyPayslipListItem[]
}

/** The server re-checks caller ownership, organization and published status before returning lines. */
export async function getMyPayslipDetail(payslipId: string): Promise<MyPayslipDetail | null> {
  const { data, error } = await dbRpc('fn_my_payslip_detail', { p_payslip_id: payslipId })
  if (error) { logSupabaseError('getMyPayslipDetail', error); throw error }
  return data as MyPayslipDetail | null
}
