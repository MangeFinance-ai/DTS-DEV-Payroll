import { useCallback, useEffect, useRef, useState } from 'react'
import { AlertTriangle, ArrowRight, BarChart3, CheckCircle2, CircleDollarSign, Users, Wallet } from 'lucide-react'
import { MfinScreen } from '../components/MfinPage'
import { Button } from '../components/MfinForm'
import { Badge, Card, CardHeader, EmptyPanel } from '../components/MfinUi'
import { PayrollStat, PayrollStatGrid } from '../components/PayrollStat'
import { useMfinOrganizationId } from '../services/mfin-organization'
import { useAuth } from '../../auth/context/AuthContext'
import { authorizedProducts } from '../../launcher/product-catalog'
import { navigateTo } from '../../../lib/navigation'
import { formatMoney, formatMoneyCompact } from '../../wfo/payslip/money'
import {
  getPayrollHomeSummary, getPayrollReadiness, listPayrollRuns, payrollMessage,
  type PayrollHomeSummary, type PayrollReadiness, type PayrollRunSummary,
} from '../../wfo/services/wfo-payroll.service'
import { getPayrollCalendarPeriods } from '../../wfo/services/wfo-payroll-setup.service'
import { PayDonut, TrendBars } from './PayrollCharts'
import {
  STEP_TITLES, buildTodos, calendarMonthPeriods, changePercent, currentStep, dateLabel, monthLabel, monthStartOfToday, periodLabel, pickFocus, shortMonthLabel,
  type UpcomingPeriod,
} from './payroll-home'

const HOME_CODE = 'MFIN_PAYROLL_HOME'
const RUN_ROUTE = '/mfin/payroll/run'
const PAY_RUNS_ROUTE = '/mfin/payroll/monthly'
const SETUP_ROUTE = '/mfin/payroll/setup'

const QUICK_LINKS = [
  { code: 'MFIN_PAYROLL_RUN', label: 'Run payroll', route: RUN_ROUTE },
  { code: 'MFIN_MONTHLY_PAYROLL', label: 'Pay runs', route: PAY_RUNS_ROUTE },
  { code: 'MFIN_PAYROLL_STATUTORY', label: 'Taxes and statutory', route: '/mfin/payroll/statutory' },
  { code: 'MFIN_PAYROLL_REPORTS', label: 'Reports', route: '/mfin/payroll/reports' },
  { code: 'MFIN_PAYROLL_SETUP', label: 'Setup', route: '/mfin/payroll/setup' },
] as const

type Loaded = { summary: PayrollHomeSummary; runs: PayrollRunSummary[]; readiness: PayrollReadiness; focusMonth: string; focusRun: PayrollRunSummary | null; periods: UpcomingPeriod[]; periodsFromCalendar: boolean; calendarFailed: boolean }

const runMonthOf = (r: PayrollRunSummary) => r.payroll_month ?? r.period_start

/**
 * Payroll home — the page an organization admin lands on. What to do next, this month's run, the last approved payroll, the trend and the to-do list.
 *
 * ⚠️ APPROVED RUNS ONLY feed the tiles, the trend and the ring (the database function never counts a draft or a cancelled run), and with none they show dashes and
 *    "No approved runs yet". Nothing here is a sample figure.
 * ⚠️ NOTHING IS CREATED OR CHANGED FROM THIS PAGE. Every button navigates; the run is made on Run payroll and approved on Pay runs.
 * ⚠️ THE CURRENCY is the organization's, from the summary; unknown prints dashes, never a literal currency.
 * ⚠️ WORKFORCE LINKS appear only when authorizedProducts() allows entering Workforce, and open People > Compensation only when that screen is readable.
 */
export function PayrollHomeScreen() {
  const organizationId = useMfinOrganizationId()
  const { hasPrivilege, grantedApplications = [] } = useAuth()
  const workforceAllowed = authorizedProducts(grantedApplications, (c) => hasPrivilege(c, 'READ')).some((p) => p.code === 'WFO')
  const workforceRoute = hasPrivilege('WFO_HR_COMPENSATION', 'READ') ? '/wfo/people/compensation' : '/wfo'

  const [loaded, setLoaded] = useState<Loaded | 'loading' | null>('loading')
  const [error, setError] = useState('')
  const requestRef = useRef(0)

  const reload = useCallback(() => {
    const token = ++requestRef.current
    if (organizationId == null) { setLoaded(null); return }
    setLoaded('loading')
    setError('')
    ;(async () => {
      const [summary, runs] = await Promise.all([getPayrollHomeSummary(organizationId), listPayrollRuns(organizationId)])
      const focus = pickFocus(runs, summary.this_month || monthStartOfToday())
      const readiness = await getPayrollReadiness(organizationId, focus.month)
      // The saved pay calendar (Setup) supplies the pay date. None saved is ZERO rows, and then the calendar-month rule applies and the page says so. A calendar that cannot
      // be read falls back the same way: it must not blank the rest of the page.
      let saved: UpcomingPeriod[] = []
      let calendarFailed = false
      try { saved = await getPayrollCalendarPeriods(organizationId, focus.month, 5) } catch { calendarFailed = true }
      const periods = saved.length > 0 ? saved : calendarMonthPeriods(focus.month, 5)
      if (token !== requestRef.current) return
      setLoaded({ summary, runs, readiness, focusMonth: focus.month, focusRun: focus.run, periods, periodsFromCalendar: saved.length > 0, calendarFailed })
    })().catch((err) => {
      if (token !== requestRef.current) return
      setError(payrollMessage(err, 'Could not load Payroll home. Please try again.'))
      setLoaded(null)
    })
  }, [organizationId])

  useEffect(() => {
    reload()
    return () => { requestRef.current += 1 }
  }, [reload])

  const state = loaded === 'loading' || loaded === null ? null : loaded
  const summary = state?.summary ?? null
  const currency = summary?.currency_code ?? null
  const money = (n: number | null | undefined) => (currency && n != null ? formatMoney(n, currency) : '—')
  const compact = (n: number | null | undefined) => (currency && n != null ? formatMoneyCompact(n, currency) : '—')

  const latest = summary?.latest ?? null
  const split = summary?.split ?? null
  const people = state?.readiness.people ?? []
  const peopleWithPay = people.filter((p) => p.has_pay).length
  const todos = buildTodos(people)
  const focusRun = state?.focusRun ?? null
  const step = currentStep(focusRun?.status ?? (state?.readiness.existing_run?.status ?? null), peopleWithPay)
  const focusMonth = state?.focusMonth ?? ''
  const focusLabel = focusMonth ? monthLabel(focusMonth) : ''
  const nextPeriod = state?.periods[0] ?? null
  const canRun = hasPrivilege('MFIN_PAYROLL_RUN', 'READ')
  const canPayRuns = hasPrivilege('MFIN_MONTHLY_PAYROLL', 'READ')
  const canSetup = hasPrivilege('MFIN_PAYROLL_SETUP', 'READ')

  const totalCost = latest ? latest.gross + (split?.employer_cost ?? 0) : null
  const averageNet = latest && latest.employee_count > 0 ? latest.net / latest.employee_count : null
  const change = latest ? changePercent(latest.net, latest.previous_net) : null
  const pending = (state?.runs ?? []).filter((r) => r.status === 'draft' || r.status === 'processing').sort((a, b) => runMonthOf(a).localeCompare(runMonthOf(b)))
  const skipped = people.filter((p) => !p.will_be_in_run)
  const noBank = people.filter((p) => !p.has_bank).length
  const noTax = people.filter((p) => !p.has_tax).length

  /** The one thing to do next, from real state. null when the user cannot do it (the reason is shown instead). */
  const next = (() => {
    if (!state) return null
    if (focusRun?.status === 'draft') return canRun ? { label: `Continue the ${focusLabel} draft`, go: RUN_ROUTE } : canPayRuns ? { label: `Open Pay runs for the ${focusLabel} draft`, go: PAY_RUNS_ROUTE } : null
    if (focusRun?.status === 'processing') return canPayRuns ? { label: `Publish ${focusLabel} payslips on Pay runs`, go: PAY_RUNS_ROUTE } : null
    if (peopleWithPay === 0) return workforceAllowed ? { label: 'Next step: add pay in Workforce', go: workforceRoute } : null
    return canRun ? { label: `Start the ${focusLabel} run`, go: RUN_ROUTE } : null
  })()

  const trendPoints = (summary?.trend ?? []).map((t) => ({ key: t.run_id, label: shortMonthLabel(t.payroll_month), value: t.net }))
  const segments = latest && split ? [
    { label: 'Net pay', value: latest.net, color: 'var(--dt-accent)' },
    { label: 'Taxes and statutory', value: split.statutory.reduce((s, x) => s + x.amount, 0), color: 'var(--dt-tone-info)' },
    { label: 'Other deductions', value: split.other_deductions.reduce((s, x) => s + x.amount, 0), color: 'var(--dt-tone-warning)' },
  ].filter((s) => s.value > 0) : []

  const stepPill = (i: number) => {
    const n = i + 1
    if (n < step) return <Badge tone="success">Done</Badge>
    if (n === step) return <Badge tone="info">You are here</Badge>
    return <Badge tone="neutral">{n === step + 1 ? 'Next' : 'Later'}</Badge>
  }

  const workforceButton = (label: string) => (workforceAllowed
    ? <Button variant="secondary" onClick={() => navigateTo(workforceRoute)}>{label}</Button>
    : <span className="text-xs text-[var(--dt-text-muted)]">Ask HR.</span>)

  return (
    <MfinScreen interfaceCode={HOME_CODE} title="Payroll" subtitle={focusLabel ? `Monthly, ${focusLabel}. The next thing to do is shown first.` : 'The next thing to do is shown first.'}
      actions={next ? <Button onClick={() => navigateTo(next.go)}><ArrowRight size={16} /> {next.label}</Button> : undefined}>
      <div className="flex flex-col gap-6">
        {error && (
          <div role="alert" className="field-error flex items-center gap-3">
            <span>{error}</span>
            <button type="button" className="button ghost" onClick={reload}>Retry</button>
          </div>
        )}
        {organizationId == null ? <p className="text-sm text-[var(--dt-text-muted)]">No active organization.</p>
          : loaded === 'loading' ? <p role="status" className="text-sm text-[var(--dt-text-muted)]">Loading Payroll home…</p>
            : !state || !summary ? null
              : <>
                <PayrollStatGrid>
                  <PayrollStat label="Total payroll cost" value={compact(totalCost)} icon={Wallet} hint={latest ? `Latest approved run, ${monthLabel(latest.payroll_month)}` : 'No approved run yet'} />
                  <PayrollStat label="Employees paid" value={latest ? String(latest.employee_count) : '—'} icon={Users} hint={latest ? 'Latest approved run' : 'No approved run yet'} />
                  <PayrollStat label="Average net pay" value={compact(averageNet)} icon={CircleDollarSign} hint={latest ? (change == null ? 'Latest approved run' : `${change >= 0 ? '+' : ''}${change}% net pay against the month before`) : 'No approved run yet'} />
                  <PayrollStat label="Next payroll run" value={focusMonth ? monthLabel(focusMonth) : '—'} icon={BarChart3}
                    hint={`${focusRun ? (focusRun.status === 'draft' ? 'Draft exists' : 'Approved, not published') : 'No run yet'}. ${nextPeriod?.pay_date ? `Pay date ${dateLabel(nextPeriod.pay_date)}` : 'Pay date not set'}`} />
                </PayrollStatGrid>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <Card>
                    <CardHeader title="Pay trend by month" subtitle="Net pay for each approved run. Drafts are not counted." />
                    <div className="p-5">
                      {trendPoints.length === 0 || !currency ? <EmptyPanel title="No approved runs yet" hint="The bars appear after the first run is approved." />
                        : <TrendBars points={trendPoints} currency={currency} caption="Net pay by approved run, oldest to newest" />}
                    </div>
                  </Card>
                  <Card>
                    <CardHeader title="Pay by component" subtitle="How the latest approved run splits between net pay, taxes and other deductions." />
                    <div className="p-5">
                      {!latest || !split || !currency ? <EmptyPanel title="No approved runs yet" hint="The ring appears after the first run is approved." />
                        : <>
                          <PayDonut segments={segments} centerLabel="Gross pay" centerValue={compact(latest.gross)} currency={currency} />
                          {split.earnings.length > 0 && (
                            <table className="mt-4 w-full text-sm" aria-label="Earnings by type">
                              <thead><tr className="text-left text-[var(--dt-text-muted)]"><th className="py-1">Earnings</th><th className="py-1 text-right">Amount</th></tr></thead>
                              <tbody>{split.earnings.map((e) => <tr key={e.type}><td className="py-1 capitalize">{e.type}</td><td className="py-1 text-right">{money(e.amount)}</td></tr>)}</tbody>
                            </table>
                          )}
                        </>}
                    </div>
                  </Card>
                </div>

                <Card>
                  <CardHeader title="Pending approvals and exceptions" subtitle="Things waiting on a person, or that need a look." />
                  <ul className="flex flex-col divide-y divide-[var(--dt-border)]">
                    {pending.map((r) => (
                      <li key={r.run_id} className="flex flex-wrap items-center gap-3 p-4">
                        <AlertTriangle size={18} className="text-[var(--dt-tone-warning)]" aria-hidden="true" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-[var(--dt-text)]">{r.status === 'draft' ? `${monthLabel(runMonthOf(r))} draft is waiting for approval` : `${monthLabel(runMonthOf(r))} is approved and not published`}</p>
                          <p className="text-xs text-[var(--dt-text-muted)]">{r.status === 'draft' ? 'Employees cannot see it until it is approved and published.' : 'Employees cannot see their payslips until it is published.'}</p>
                        </div>
                        {canPayRuns && <Button variant="secondary" onClick={() => navigateTo(PAY_RUNS_ROUTE)}>Open Pay runs</Button>}
                      </li>
                    ))}
                    {skipped.length > 0 && (
                      <li className="flex flex-wrap items-center gap-3 p-4">
                        <AlertTriangle size={18} className="text-[var(--dt-tone-critical)]" aria-hidden="true" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-[var(--dt-text)]">{skipped.length} {skipped.length === 1 ? 'person has' : 'people have'} no pay set for {focusLabel} and will be skipped</p>
                          <p className="text-xs text-[var(--dt-text-muted)]">They have no pay components, so a run leaves them out.</p>
                        </div>
                        {workforceButton('Open in Workforce')}
                      </li>
                    )}
                    {(noBank > 0 || noTax > 0) && (
                      <li className="flex flex-wrap items-center gap-3 p-4">
                        <AlertTriangle size={18} className="text-[var(--dt-tone-warning)]" aria-hidden="true" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-[var(--dt-text)]">{[noBank > 0 ? `${noBank} without a bank account` : '', noTax > 0 ? `${noTax} without a tax profile` : ''].filter(Boolean).join(', ')}</p>
                          <p className="text-xs text-[var(--dt-text-muted)]">These are warnings. They do not stop a run.</p>
                        </div>
                        {workforceButton('Open in Workforce')}
                      </li>
                    )}
                    {pending.length === 0 && skipped.length === 0 && noBank === 0 && noTax === 0 && (
                      <li className="flex items-center gap-3 p-4 text-sm text-[var(--dt-text-muted)]"><CheckCircle2 size={18} aria-hidden="true" /> Nothing is waiting.</li>
                    )}
                  </ul>
                </Card>

                <Card>
                  <CardHeader title="How a payroll month works" subtitle={`Five steps, in this order. You are on step ${step}.`} />
                  <ol className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 lg:grid-cols-5" aria-label="Payroll steps">
                    {STEP_TITLES.map((title, i) => (
                      <li key={title} aria-current={i + 1 === step ? 'step' : undefined} className={`flex flex-col gap-2 rounded-md border p-3 ${i + 1 === step ? 'border-[var(--dt-accent)] bg-[var(--dt-accent-soft)]' : 'border-[var(--dt-border)]'}`}>
                        <span className="text-[11px] uppercase tracking-wide text-[var(--dt-text-muted)]">Step {i + 1}</span>
                        <strong className="text-sm text-[var(--dt-text)]">{title}</strong>
                        <p className="text-xs text-[var(--dt-text-muted)]">{[
                          `${peopleWithPay} of ${people.length} have pay set. HR sets pay, bank and tax in Workforce.`,
                          'Check who is ready, create the monthly draft and review the totals.',
                          'Approval happens on Pay runs.',
                          'Employees see their payslips in My payslips.',
                          'Amounts owed to each authority are tracked in Taxes and statutory.',
                        ][i]}</p>
                        {stepPill(i)}
                      </li>
                    ))}
                  </ol>
                </Card>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                  <div className="flex flex-col gap-4 lg:col-span-2">
                    <Card>
                      <CardHeader title="Upcoming payroll" subtitle={`Monthly, ${focusLabel}`}
                        actions={next ? <Button onClick={() => navigateTo(next.go)}><ArrowRight size={16} /> {next.label}</Button> : undefined} />
                      <div className="flex flex-col gap-3 p-5">
                        <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
                          <div><dt className="text-[var(--dt-text-muted)]">Pay period</dt><dd className="font-semibold">{nextPeriod ? periodLabel(nextPeriod.period_start, nextPeriod.period_end) : '—'}</dd></div>
                          <div><dt className="text-[var(--dt-text-muted)]">Pay date</dt><dd className="font-semibold">{nextPeriod?.pay_date ? dateLabel(nextPeriod.pay_date) : 'Not set'}</dd></div>
                          <div><dt className="text-[var(--dt-text-muted)]">Employees</dt><dd className="font-semibold">{people.length} active</dd></div>
                          <div><dt className="text-[var(--dt-text-muted)]">Pay set</dt><dd className="font-semibold">{peopleWithPay} of {people.length}</dd></div>
                        </dl>
                        {focusRun && (
                          <p className="text-sm text-[var(--dt-text-muted)]">
                            The {focusLabel} run is {focusRun.status === 'draft' ? 'a draft' : 'approved'}: gross {money(focusRun.total_gross)}, net pay {money(focusRun.total_net)}, {focusRun.employee_count ?? 0} people.
                            {focusRun.status === 'draft' ? ' Employees cannot see it.' : ''}
                          </p>
                        )}
                        {!next && <p className="text-xs text-[var(--dt-text-muted)]">{focusRun ? 'You do not have access to the screen that moves this run on.' : peopleWithPay === 0 ? 'Ask HR to set pay in Workforce.' : 'You do not have access to Run payroll.'}</p>}
                      </div>
                    </Card>

                    <Card>
                      <CardHeader title="To do before you run" subtitle="Pay, bank and tax details are set by HR in Workforce, under People, Compensation. If you cannot open it, ask your HR manager." />
                      <ul className="flex flex-col divide-y divide-[var(--dt-border)]">
                        {todos.map((t) => (
                          <li key={t.key} className="flex flex-wrap items-center gap-3 p-4">
                            <span className={`h-2.5 w-2.5 rounded-full ${t.tone === 'critical' ? 'bg-[var(--dt-tone-critical)]' : 'bg-[var(--dt-tone-warning)]'}`} aria-hidden="true" />
                            <div className="min-w-0 flex-1"><p className="text-sm font-medium text-[var(--dt-text)]">{t.title}</p><p className="text-xs text-[var(--dt-text-muted)]">{t.detail}</p></div>
                            {workforceButton('Open in Workforce')}
                          </li>
                        ))}
                        {!state.periodsFromCalendar && !state.calendarFailed && (
                          <li className="flex flex-wrap items-center gap-3 p-4">
                            <span className="h-2.5 w-2.5 rounded-full bg-[var(--dt-tone-warning)]" aria-hidden="true" />
                            <div className="min-w-0 flex-1"><p className="text-sm font-medium text-[var(--dt-text)]">Set the pay calendar</p><p className="text-xs text-[var(--dt-text-muted)]">The cut-off and pay date show here once Setup stores them.</p></div>
                            {canSetup ? <Button variant="secondary" onClick={() => navigateTo(SETUP_ROUTE)}>Open Setup</Button> : <span className="text-xs text-[var(--dt-text-muted)]">Ask an organization admin.</span>}
                          </li>
                        )}
                        {todos.length === 0 && (state.periodsFromCalendar || state.calendarFailed) && <li className="flex items-center gap-3 p-4 text-sm text-[var(--dt-text-muted)]"><CheckCircle2 size={18} aria-hidden="true" /> Everyone has pay, a bank account and a tax profile.</li>}
                      </ul>
                    </Card>
                  </div>

                  <div className="flex flex-col gap-4">
                    <Card>
                      <CardHeader title="Last payroll" subtitle={latest ? `${monthLabel(latest.payroll_month)}, ${latest.status === 'processed' ? 'published' : 'approved'}` : 'Nothing has been approved yet.'} />
                      <div className="p-5 text-sm">
                        {!latest || !split ? <p className="text-[var(--dt-text-muted)]">Nothing has been approved yet. After the first approved run, this shows net pay, taxes and deductions for the month and the change from the month before.</p>
                          : <dl className="flex flex-col gap-2">
                            <div className="flex justify-between"><dt className="text-[var(--dt-text-muted)]">Gross pay</dt><dd>{money(latest.gross)}</dd></div>
                            <div className="flex justify-between"><dt className="text-[var(--dt-text-muted)]">Taxes and statutory</dt><dd>{money(split.statutory.reduce((s, x) => s + x.amount, 0))}</dd></div>
                            <div className="flex justify-between"><dt className="text-[var(--dt-text-muted)]">Other deductions</dt><dd>{money(split.other_deductions.reduce((s, x) => s + x.amount, 0))}</dd></div>
                            <div className="flex justify-between font-semibold"><dt>Net pay</dt><dd>{money(latest.net)}</dd></div>
                            <div className="flex justify-between"><dt className="text-[var(--dt-text-muted)]">Against the month before</dt><dd>{change == null ? '—' : `${change >= 0 ? '+' : ''}${change}%`}</dd></div>
                          </dl>}
                      </div>
                    </Card>

                    <Card>
                      <CardHeader title="Pay calendar" subtitle={state.periodsFromCalendar ? 'The next five pay periods, from the pay calendar saved in Setup.' : state.calendarFailed ? 'The saved pay calendar could not be read, so these use the calendar-month rule.' : 'No pay calendar is saved in Setup, so these use the calendar-month rule: whole calendar months, no cut-off and no pay date.'} />
                      <ul className="flex flex-col divide-y divide-[var(--dt-border)]" aria-label="Next five pay periods">
                        {state.periods.map((p) => {
                          const run = state.runs.find((r) => runMonthOf(r) === p.period_start && r.status !== 'cancelled')
                          return (
                            <li key={p.period_start} className="flex items-center justify-between gap-3 p-3 text-sm">
                              <div><p className="font-medium text-[var(--dt-text)]">{monthLabel(p.period_start)}</p><p className="text-xs text-[var(--dt-text-muted)]">{periodLabel(p.period_start, p.period_end)}{p.pay_date ? `. Pay date ${dateLabel(p.pay_date)}` : ''}</p></div>
                              <Badge tone={run ? (run.status === 'draft' ? 'warning' : 'success') : 'neutral'}>{run ? (run.status === 'draft' ? 'Draft' : run.status === 'processing' ? 'Approved' : run.status === 'processed' ? 'Published' : run.status) : 'Upcoming'}</Badge>
                            </li>
                          )
                        })}
                      </ul>
                    </Card>

                    <Card>
                      <CardHeader title="Quick links" />
                      <div className="flex flex-col gap-2 p-5">
                        {QUICK_LINKS.filter((l) => hasPrivilege(l.code, 'READ')).map((l) => <Button key={l.code} variant="secondary" onClick={() => navigateTo(l.route)}>{l.label}</Button>)}
                      </div>
                    </Card>
                  </div>
                </div>
              </>}
      </div>
    </MfinScreen>
  )
}
