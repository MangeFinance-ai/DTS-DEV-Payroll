import type { PayrollReadinessPerson, PayrollRunStatus, PayrollRunSummary } from '../../wfo/services/wfo-payroll.service'

/**
 * Pure rules behind Payroll home. Months are 'YYYY-MM-01' strings and are never turned into Dates, so no time zone can move a month.
 * Nothing here is fetched; the screen passes in what the database returned.
 */

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export function monthStartOfToday(now: Date = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
}

export function addMonths(isoMonth: string, n: number): string {
  const y = Number(isoMonth.slice(0, 4))
  const m = Number(isoMonth.slice(5, 7)) - 1 + n
  const year = y + Math.floor(m / 12)
  const month = ((m % 12) + 12) % 12
  return `${year}-${String(month + 1).padStart(2, '0')}-01`
}

export const monthLabel = (isoMonth: string) => `${MONTHS[Number(isoMonth.slice(5, 7)) - 1]} ${isoMonth.slice(0, 4)}`
export const shortMonthLabel = (isoMonth: string) => `${MONTHS[Number(isoMonth.slice(5, 7)) - 1].slice(0, 3)} ${isoMonth.slice(2, 4)}`

export function lastDayOfMonth(isoMonth: string): string {
  const y = Number(isoMonth.slice(0, 4))
  const m = Number(isoMonth.slice(5, 7))
  return `${isoMonth.slice(0, 8)}${String(new Date(Date.UTC(y, m, 0)).getUTCDate()).padStart(2, '0')}`
}

/** "1 Nov to 30 Nov 2026" for a period, from ISO dates. */
export function periodLabel(start: string, end: string): string {
  const part = (d: string) => `${Number(d.slice(8, 10))} ${MONTHS[Number(d.slice(5, 7)) - 1].slice(0, 3)}`
  return `${part(start)} to ${part(end)} ${end.slice(0, 4)}`
}

export function dateLabel(iso: string): string {
  return `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1].slice(0, 3)} ${iso.slice(0, 4)}`
}

/** One upcoming pay period. cutoff_date and pay_date are null under the calendar-month rule (nothing saved in Setup). */
export interface UpcomingPeriod { period_start: string; period_end: string; cutoff_date: string | null; pay_date: string | null }

/** The default rule when no pay calendar is saved: calendar months, no cut-off, no pay date. */
export function calendarMonthPeriods(fromMonth: string, count: number): UpcomingPeriod[] {
  return Array.from({ length: count }, (_, i) => {
    const start = addMonths(fromMonth, i)
    return { period_start: start, period_end: lastDayOfMonth(start), cutoff_date: null, pay_date: null }
  })
}

const runMonth = (r: Pick<PayrollRunSummary, 'payroll_month' | 'period_start'>) => r.payroll_month ?? r.period_start

/**
 * Which run the page is about. The OLDEST run still waiting on a person (a draft to approve, or an approved run to publish) comes first; otherwise
 * the current month, or the next one when the current month's run is already finished. Cancelled runs are ignored.
 */
export function pickFocus(runs: readonly PayrollRunSummary[], thisMonth: string): { month: string; run: PayrollRunSummary | null } {
  const pending = runs.filter((r) => r.status === 'draft' || r.status === 'processing').sort((a, b) => runMonth(a).localeCompare(runMonth(b)))
  if (pending.length > 0) return { month: runMonth(pending[0]), run: pending[0] }
  const current = runs.find((r) => runMonth(r) === thisMonth && r.status !== 'cancelled')
  return { month: current ? addMonths(thisMonth, 1) : thisMonth, run: null }
}

export const STEP_TITLES = ['Get people ready', 'Run payroll', 'Review and approve', 'Publish payslips', 'Pay authorities and file'] as const

/** The step ("you are here", 1 to 5) from real state: no run yet is step 1 until anyone has pay, then 2; a draft is 3; an approved run 4; a published run 5. */
export function currentStep(runStatus: PayrollRunStatus | null, peopleWithPay: number): number {
  if (runStatus === 'draft') return 3
  if (runStatus === 'processing') return 4
  if (runStatus === 'processed' || runStatus === 'paid') return 5
  return peopleWithPay > 0 ? 2 : 1
}

export interface TodoItem { key: 'pay' | 'bank' | 'tax'; tone: 'critical' | 'warning'; title: string; detail: string; count: number }

const people = (n: number) => `${n} ${n === 1 ? 'person' : 'people'}`

/** The to-do list, from readiness counts only. An item with nothing to do is left out, so an empty list means everything is set. */
export function buildTodos(list: readonly PayrollReadinessPerson[]): TodoItem[] {
  const noPay = list.filter((p) => !p.has_pay).length
  const noBank = list.filter((p) => !p.has_bank).length
  const noTax = list.filter((p) => !p.has_tax).length
  const out: TodoItem[] = []
  if (noPay > 0) out.push({ key: 'pay', tone: 'critical', count: noPay, title: `Add pay for ${people(noPay)}`, detail: 'They have no pay set for this month, so a run skips them.' })
  if (noBank > 0) out.push({ key: 'bank', tone: 'warning', count: noBank, title: `Add a bank account for ${people(noBank)}`, detail: 'Needed to pay salary. Only the last 4 digits are shown after saving.' })
  if (noTax > 0) out.push({ key: 'tax', tone: 'warning', count: noTax, title: `Add a tax profile for ${people(noTax)}`, detail: 'PAN and tax regime, needed for tax at source.' })
  return out
}

/** Change against the month before, as a signed percentage; null when there is nothing to compare against. */
export function changePercent(latestNet: number, previousNet: number | null): number | null {
  if (previousNet == null || previousNet <= 0) return null
  return Math.round(((latestNet - previousNet) / previousNet) * 1000) / 10
}
