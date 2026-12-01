import { dbRpc } from '../../../lib/db'
import { logSupabaseError } from '../../../lib/supabase-error'

/**
 * Payroll > Setup and the pay calendar (supabase/ats-adoption/36_payroll_calendar_PROPOSED.sql).
 *
 * Every read and write is a SECURITY DEFINER function that re-checks the session, the active organization and the caller's MFIN_PAYROLL_SETUP privilege.
 * An MFIN screen never reads wfo tables or the template table directly. Services throw, so a failed read never looks like an empty result.
 */

async function call<T>(operation: string, fn: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await dbRpc(fn, args)
  if (error) { logSupabaseError(operation, error); throw error }
  return data as T
}

export type PayDateRule = 'fixed_day' | 'last_day' | 'last_working_day'

export interface PayrollCalendar {
  pay_frequency: 'monthly'
  period_rule: 'calendar_month'
  cutoff_day: number | null
  pay_date_rule: PayDateRule
  pay_day: number | null
  reminder_days: number | null
  updated_at?: string
}

export interface PayrollComponentConfigRow {
  component_category: 'earning' | 'deduction'
  component_type: string
  component_label: string
  calculation_method: string
  percentage: number | null
  fixed_amount: number | null
  borne_by: string | null
  is_statutory: boolean
  statutory_code: string | null
  is_active: boolean
  effective_from: string
  effective_to: string | null
}

export interface PayrollSetupSummary {
  organization_id: number
  currency_code: string | null
  components: PayrollComponentConfigRow[]
  template: { template_id: string; template_name: string; issuer_display_name: string | null; issuer_address_lines: string[]; footer_text: string | null; has_own_logo: boolean } | null
  active_employees: number
  calendar: PayrollCalendar | null
}

export interface CalendarPeriod { period_start: string; period_end: string; cutoff_date: string | null; pay_date: string | null }

const numOrNull = (v: unknown) => (v == null ? null : Number(v))

export const getPayrollSetupSummary = (organizationId: number) =>
  call<PayrollSetupSummary>('getPayrollSetupSummary', 'fn_payroll_setup_summary', { p_organization_id: organizationId })
    .then((r): PayrollSetupSummary => ({
      ...r,
      components: (r.components ?? []).map((c) => ({ ...c, percentage: numOrNull(c.percentage), fixed_amount: numOrNull(c.fixed_amount) })),
      template: r.template ? { ...r.template, issuer_address_lines: r.template.issuer_address_lines ?? [] } : null,
      active_employees: Number(r.active_employees ?? 0),
      calendar: r.calendar ? { ...r.calendar, cutoff_day: numOrNull(r.calendar.cutoff_day), pay_day: numOrNull(r.calendar.pay_day), reminder_days: numOrNull(r.calendar.reminder_days) } : null,
    }))

/** What the screen sends. Empty fields are sent as null; the function validates and refuses with a plain message. */
export interface SavePayrollCalendarInput { pay_date_rule: PayDateRule; pay_day: number | null; cutoff_day: number | null; reminder_days: number | null }

export const savePayrollCalendar = (organizationId: number, input: SavePayrollCalendarInput) =>
  call<unknown>('savePayrollCalendar', 'fn_wfo_save_payroll_calendar', { p_organization_id: organizationId, p_payload: input })

// ── Setup steps marked complete (supabase/ats-adoption/20261113100000_payroll_setup_steps_PROPOSED.sql) ─────────────────

/** The eight steps (13 Nov 2026 reorder: no payslip template step, ledger accounts second, tax rules merged into statutory_registrations,
 *  which the screen calls "Taxes and statutory"). */
export type SetupStepCode =
  | 'company_logo' | 'ledger_accounts' | 'pay_components' | 'pay_calendar' | 'pay_groups'
  | 'statutory_registrations' | 'salary_bank_account' | 'approvals_roles'
export interface SetupStepState { step_code: SetupStepCode; position: number; completed_at: string | null }

/** The eight steps in order, each with when it was marked complete (null = not yet). READ on MFIN_PAYROLL_SETUP. */
export const getSetupSteps = (organizationId: number) =>
  call<SetupStepState[]>('getSetupSteps', 'fn_wfo_payroll_setup_steps', { p_organization_id: organizationId })

/**
 * Mark a step complete (every earlier step must already be) or reopen it (which reopens every later step too). UPDATE on MFIN_PAYROLL_SETUP.
 * Returns the eight steps after the change.
 */
export const setSetupStep = (organizationId: number, step: SetupStepCode, complete: boolean) =>
  call<SetupStepState[]>('setSetupStep', 'fn_wfo_set_payroll_setup_step', { p_organization_id: organizationId, p_step_code: step, p_complete: complete })

/** The next `count` calendar months from the month of `from`. EMPTY when no calendar has been saved: the caller says so and falls back to calendar months. */
export const getPayrollCalendarPeriods = (organizationId: number, from: string, count: number) =>
  call<CalendarPeriod[]>('getPayrollCalendarPeriods', 'fn_wfo_payroll_calendar_periods', { p_organization_id: organizationId, p_from: from, p_count: count })
    .then((rows) => (rows ?? []).map((r) => ({ period_start: r.period_start, period_end: r.period_end, cutoff_date: r.cutoff_date ?? null, pay_date: r.pay_date ?? null })))
