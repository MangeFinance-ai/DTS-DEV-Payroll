import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, CheckCircle2, Clock, FileText, PlayCircle, Users, Wallet } from 'lucide-react'
import { DataTable, type DataTableColumn } from '../../../components/data-table/DataTable'
import { MfinScreen, useMfinCan } from '../components/MfinPage'
import { Button, FormField, Select } from '../components/MfinForm'
import { Badge, Card, CardHeader } from '../components/MfinUi'
import { PayrollStat, PayrollStatGrid } from '../components/PayrollStat'
import { useMfinOrganizationId } from '../services/mfin-organization'
import { useAuth } from '../../auth/context/AuthContext'
import { authorizedProducts } from '../../launcher/product-catalog'
import { navigateTo } from '../../../lib/navigation'
import { formatMoney } from '../../wfo/payslip/money'
import {
  generatePayrollRun, getPayrollReadiness, getPayrollRunDetail, getPayslipDetail, listPayrollRuns, payrollMessage,
  type PayrollReadiness, type PayrollReadinessPerson, type PayrollRunDetail, type PayrollRunSummary,
} from '../../wfo/services/wfo-payroll.service'
import { summariseDeductionLines, type RunSummary } from './payroll-run-summary'

const INTERFACE_CODE = 'MFIN_PAYROLL_RUN'
const PAYROLL_CODE = 'MFIN_MONTHLY_PAYROLL'
const PAY_RUNS_ROUTE = '/mfin/payroll/monthly'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const STEPS = ['Period', 'People', 'Totals', 'Review and approve', 'Next steps'] as const

const currentYear = () => new Date().getFullYear()
const monthStart = (year: number, monthIndex1: number) => `${year}-${String(monthIndex1).padStart(2, '0')}-01`

type Loaded = {
  readiness: PayrollReadiness
  run: PayrollRunSummary | null
  detail: PayrollRunDetail | null
  summary: RunSummary | null
  summaryFailed: boolean
}

/** The step a run that already exists opens at: a draft is reviewed (3), anything later is explained (5). */
function stepForRun(run: PayrollRunSummary | null): number {
  if (!run) return 1
  return run.status === 'draft' ? 3 : 5
}

const code = (err: unknown) => String((err as { code?: unknown } | null)?.code ?? '')

/**
 * Run payroll — MFIN module MFIN_PAYROLL, five steps: period, people, totals, review and approve, next steps.
 *
 * ⚠️ IT NEVER MAKES A SECOND RUN. If the month already has a non-cancelled run the wizard CONTINUES it (a draft opens at step 3), and
 *    "Create draft run" exists only while there is none. Moving between steps has no side effect: the one write is that explicit button,
 *    and a 23505 from the database ("a run already exists") simply opens the existing run.
 * ⚠️ WHO IS READY comes from wfo.fn_payroll_readiness (flags only: never an account number, a PAN or even their last 4 digits).
 * ⚠️ THE CURRENCY is the organization's, from that function or the run; there is no literal fallback, so an unknown currency prints dashes.
 * ⚠️ APPROVAL IS NOT HERE. It lives on Pay runs, where the database decides who may approve and says so; this screen predicts nobody's role.
 */
export function RunPayrollScreen() {
  const organizationId = useMfinOrganizationId()
  const { hasPrivilege, grantedApplications = [] } = useAuth()
  const canCreate = useMfinCan(PAYROLL_CODE, 'CREATE')
  const workforceAllowed = authorizedProducts(grantedApplications, (c) => hasPrivilege(c, 'READ')).some((p) => p.code === 'WFO')

  const [year, setYear] = useState(currentYear())
  const [monthIndex1, setMonthIndex1] = useState(new Date().getMonth() + 1)
  const [step, setStep] = useState(1)
  const [loaded, setLoaded] = useState<Loaded | 'loading' | null>('loading')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [checks, setChecks] = useState([false, false])
  const requestRef = useRef(0)
  const autoStepFor = useRef('')

  const payrollMonth = monthStart(year, monthIndex1)
  const monthLabel = `${MONTHS[monthIndex1 - 1]} ${year}`

  const reload = useCallback(() => {
    const token = ++requestRef.current
    if (organizationId == null) { setLoaded(null); return }
    setLoaded('loading')
    setError('')
    Promise.all([getPayrollReadiness(organizationId, payrollMonth), listPayrollRuns(organizationId)])
      .then(async ([readiness, runs]) => {
        const run = runs.find((r) => r.payroll_month === payrollMonth && r.status !== 'cancelled') ?? null
        let detail: PayrollRunDetail | null = null
        let summary: RunSummary | null = null
        let summaryFailed = false
        if (run) {
          detail = await getPayrollRunDetail(run.run_id)
          try {
            const slips = await Promise.all(detail.payslips.map((p) => getPayslipDetail(p.payslip_id)))
            summary = summariseDeductionLines(slips.flatMap((s) => s.deductions))
          } catch { summaryFailed = true }
        }
        if (token !== requestRef.current) return
        setLoaded({ readiness, run, detail, summary, summaryFailed })
        // Open at the step that matches an existing run, once per month and organization; later navigation is the user's.
        const key = `${organizationId}|${payrollMonth}`
        if (autoStepFor.current !== key) { autoStepFor.current = key; setStep(stepForRun(run)) }
      })
      .catch((err) => {
        if (token !== requestRef.current) return
        setError(payrollMessage(err, 'Could not check this month. Please try again.'))
        setLoaded(null)
      })
  }, [organizationId, payrollMonth])

  useEffect(() => {
    setNotice(''); setChecks([false, false])
    reload()
    return () => { requestRef.current += 1 }
  }, [reload])

  const state = loaded === 'loading' || loaded === null ? null : loaded
  const readiness = state?.readiness ?? null
  const run = state?.run ?? null
  const payslips = state?.detail?.payslips ?? []
  const currency = readiness?.currency_code ?? run?.currency_code ?? null
  const money = (n: number | null | undefined) => (currency && n != null ? formatMoney(n, currency) : '—')

  const people = readiness?.people ?? []
  const inRun = people.filter((p) => p.will_be_in_run)
  const skipped = people.filter((p) => !p.will_be_in_run)
  const employeesInRun = run?.employee_count ?? (run ? payslips.length : inRun.length)

  async function handleCreate() {
    if (organizationId == null) return
    setBusy(true); setNotice(''); setError('')
    try {
      const created = await generatePayrollRun({ organizationId, payrollMonth })
      setNotice(created.notes || 'Draft run created.')
      reload()
    } catch (err) {
      if (code(err) === '23505') { setNotice(`A run already exists for ${monthLabel}. Opening it.`); reload() }
      else setError(payrollMessage(err, 'Could not create the draft run.'))
    } finally { setBusy(false) }
  }

  const columns: DataTableColumn<PayrollReadinessPerson>[] = [
    { key: 'employee', header: 'Employee', sortable: true, sortValue: (p) => p.display_name, render: (p) => p.display_name },
    { key: 'number', header: 'No.', sortable: true, sortValue: (p) => p.employee_number, render: (p) => p.employee_number },
    { key: 'gross', header: 'Gross a month', className: 'text-right', sortable: true, sortValue: (p) => p.gross_monthly, render: (p) => money(p.gross_monthly) },
    {
      key: 'issues', header: 'Issues', render: (p) => (p.issues.filter((i) => i !== 'No pay set').length === 0
        ? <Badge tone="success">Ready</Badge>
        : <span className="flex flex-wrap gap-1">{p.issues.filter((i) => i !== 'No pay set').map((i) => <Badge key={i} tone="warning">{i}</Badge>)}</span>),
    },
  ]

  const draftNote = run?.status === 'draft'
    ? <p role="note" className="rounded-md bg-[var(--dt-tone-warning-bg)] p-3 text-sm text-[var(--dt-tone-warning)]">Tax uses the rate set up in Setup. Confirm the method with your accountant before approving.</p>
    : null

  const createReason = !canCreate ? 'You do not have permission to create a payroll run.' : inRun.length === 0 ? 'No one has pay set, so there is no one to put in a run. Ask HR to set pay in Workforce.' : ''

  return (
    <MfinScreen interfaceCode={INTERFACE_CODE} title="Run payroll" subtitle="Check who is ready, create the monthly draft, and review it. Approval and publishing are on Pay runs.">
      <div className="flex flex-col gap-6">
        <ol className="grid grid-cols-1 gap-2 sm:grid-cols-5" aria-label="Steps">
          {STEPS.map((label, i) => (
            <li key={label}>
              <button type="button" aria-label={`Step ${i + 1} ${label}`} aria-current={step === i + 1 ? 'step' : undefined} onClick={() => setStep(i + 1)}
                className={`flex w-full items-center gap-2 border-b-2 px-1 py-2 text-left text-sm ${step === i + 1 ? 'border-[var(--dt-accent)] font-semibold text-[var(--dt-text)]' : 'border-[var(--dt-border)] text-[var(--dt-text-muted)]'}`}>
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[var(--dt-border-strong)] text-xs">{i + 1}</span>{label}
              </button>
            </li>
          ))}
        </ol>

        {notice && <p role="status" className="text-sm text-[var(--dt-text)]">{notice}</p>}
        {error && (
          <div role="alert" className="field-error flex items-center gap-3">
            <span>{error}</span>
            <button type="button" className="button ghost" onClick={reload}>Retry</button>
          </div>
        )}

        {organizationId == null ? <p className="text-sm text-[var(--dt-text-muted)]">No active organization.</p>
          : loaded === 'loading' ? <p role="status" className="text-sm text-[var(--dt-text-muted)]">Loading {monthLabel}…</p>
            : !state ? null
              : <>
                {step === 1 && (
                  <Card>
                    <CardHeader title="Pay period" subtitle="Payroll runs by calendar month, one run per month." />
                    <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-3">
                      <FormField label="Month">
                        <Select value={String(monthIndex1)} onChange={(e) => setMonthIndex1(Number(e.target.value))}>
                          {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                        </Select>
                      </FormField>
                      <FormField label="Year">
                        <Select value={String(year)} onChange={(e) => setYear(Number(e.target.value))}>
                          {[currentYear() - 1, currentYear(), currentYear() + 1].map((y) => <option key={y} value={y}>{y}</option>)}
                        </Select>
                      </FormField>
                      <div className="flex items-end"><Badge tone="info">{currency ?? 'Currency not known'}</Badge></div>
                    </div>
                    <div className="px-5 pb-5 text-sm text-[var(--dt-text)]">
                      {run
                        ? <p role="status">A <strong>{run.status}</strong> run already exists for {monthLabel}. This wizard continues it; it never creates a second one for the same month.</p>
                        : <p role="status">No run exists yet for {monthLabel}.</p>}
                    </div>
                  </Card>
                )}

                {step === 2 && (
                  <div className="flex flex-col gap-4">
                    {skipped.length > 0 && (
                      <p role="note" className="rounded-md bg-[var(--dt-tone-warning-bg)] p-3 text-sm text-[var(--dt-tone-warning)]">
                        {skipped.length} {skipped.length === 1 ? 'person has' : 'people have'} no pay set and will be skipped by this run. Missing bank or tax details are warnings; they do not stop the run.
                      </p>
                    )}
                    <DataTable<PayrollReadinessPerson>
                      ariaLabel="People in this run" data={inRun} columns={columns} getRowId={(p) => p.employee_id} isLoading={false}
                      searchPlaceholder="Search people…" searchValue={(p) => `${p.display_name} ${p.employee_number}`}
                      emptyTitle="No one has pay set for this month." emptyDescription="Ask HR to set pay in Workforce, then check again."
                    />
                    <Card>
                      <CardHeader title={`Skipped by this run (${skipped.length})`} subtitle="No pay set for this month." />
                      <div className="p-5">
                        {skipped.length === 0 ? <p className="text-sm text-[var(--dt-text-muted)]">Everyone has pay set.</p>
                          : <ul className="flex flex-wrap gap-2">{skipped.map((p) => <li key={p.employee_id}><Badge tone="neutral">{p.display_name}</Badge></li>)}</ul>}
                        {skipped.length > 0 && (
                          <p className="mt-3 text-sm text-[var(--dt-text-muted)]">
                            Ask HR to set pay in Workforce.{' '}
                            {workforceAllowed && <button type="button" className="underline" onClick={() => navigateTo('/wfo')}>Open Workforce</button>}
                          </p>
                        )}
                      </div>
                    </Card>
                  </div>
                )}

                {step === 3 && (
                  <div className="flex flex-col gap-4">
                    {!run ? (
                      <Card>
                        <CardHeader title="Create the draft run" subtitle={`${inRun.length} ${inRun.length === 1 ? 'person' : 'people'} will be included, ${skipped.length} skipped.`} />
                        <div className="flex flex-col gap-3 p-5">
                          <p className="text-sm text-[var(--dt-text-muted)]">Nothing is created until you press the button. A draft can be cancelled, employees cannot see it, and nothing is posted to the ledger.</p>
                          <div><Button onClick={handleCreate} disabled={busy || !!createReason}><PlayCircle size={16} /> {busy ? 'Working…' : 'Create draft run'}</Button></div>
                          {createReason && <p className="text-xs text-[var(--dt-text-muted)]">{createReason}</p>}
                        </div>
                      </Card>
                    ) : (
                      <>
                        {draftNote}
                        <PayrollStatGrid>
                          <PayrollStat label="Gross pay" value={money(run.total_gross)} icon={Wallet} hint={`${employeesInRun} employees`} />
                          <PayrollStat label="Employee deductions" value={money(run.total_deductions)} icon={Clock} />
                          <PayrollStat label="Net pay" value={money(run.total_net)} icon={CheckCircle2} />
                          <PayrollStat label="Employer cost" value={state.summary && state.summary.employerCost > 0 ? money(state.summary.employerCost) : '—'} icon={Users} hint={state.summary && state.summary.employerCost > 0 ? undefined : 'No employer contributions on this run'} />
                        </PayrollStatGrid>
                        <Card>
                          <CardHeader title="Amounts owed to authorities" subtitle="From the deduction lines of this run's payslips." />
                          <div className="p-5">
                            {state.summaryFailed ? <p role="alert" className="field-error">The deduction lines could not be loaded. Use Retry above.</p>
                              : !state.summary || state.summary.owed.length === 0 ? <p className="text-sm text-[var(--dt-text-muted)]">No tax or statutory lines on this run.</p>
                                : <table className="w-full text-sm" aria-label="Amounts owed">
                                  <thead><tr className="text-left text-[var(--dt-text-muted)]"><th className="py-1">Item</th><th className="py-1 text-right">Employee</th><th className="py-1 text-right">Employer</th></tr></thead>
                                  <tbody>{state.summary.owed.map((r) => <tr key={r.key}><td className="py-1">{r.label}</td><td className="py-1 text-right">{money(r.employee)}</td><td className="py-1 text-right">{r.employer > 0 ? money(r.employer) : '—'}</td></tr>)}</tbody>
                                </table>}
                          </div>
                        </Card>
                        <Card>
                          <CardHeader title="Ledger entry" subtitle="What posting will create once ledger posting is built. Nothing is posted today." />
                          <div className="p-5">
                            {!state.summary ? <p className="text-sm text-[var(--dt-text-muted)]">Shown once the deduction lines are loaded.</p>
                              : <table className="w-full text-sm" aria-label="Ledger entry">
                                <thead><tr className="text-left text-[var(--dt-text-muted)]"><th className="py-1">Account</th><th className="py-1 text-right">Debit</th><th className="py-1 text-right">Credit</th></tr></thead>
                                <tbody>
                                  <tr><td className="py-1">Salary expense</td><td className="py-1 text-right">{money(run.total_gross)}</td><td /></tr>
                                  <tr><td className="py-1">Employer contributions expense</td><td className="py-1 text-right">{state.summary.employerCost > 0 ? money(state.summary.employerCost) : '—'}</td><td /></tr>
                                  <tr><td className="py-1">Net pay payable</td><td /><td className="py-1 text-right">{money(run.total_net)}</td></tr>
                                  <tr><td className="py-1">Statutory liabilities</td><td /><td className="py-1 text-right">{state.summary.statutoryEmployee + state.summary.employerCost > 0 ? money(state.summary.statutoryEmployee + state.summary.employerCost) : '—'}</td></tr>
                                  <tr><td className="py-1">Other deductions payable</td><td /><td className="py-1 text-right">{state.summary.otherDeductions > 0 ? money(state.summary.otherDeductions) : '—'}</td></tr>
                                </tbody>
                              </table>}
                          </div>
                        </Card>
                      </>
                    )}
                  </div>
                )}

                {step === 4 && (
                  <Card>
                    <CardHeader title="Review and approve" subtitle="Approval happens on Pay runs." />
                    {!run ? <p className="p-5 text-sm text-[var(--dt-text-muted)]">There is no run for {monthLabel} yet. Create the draft run on step 3 first.</p> : (
                      <div className="flex flex-col gap-4 p-5">
                        {draftNote}
                        <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                          <div><dt className="text-[var(--dt-text-muted)]">Status</dt><dd>{run.status}</dd></div>
                          <div><dt className="text-[var(--dt-text-muted)]">Employees</dt><dd>{employeesInRun}</dd></div>
                          <div><dt className="text-[var(--dt-text-muted)]">Gross pay</dt><dd>{money(run.total_gross)}</dd></div>
                          <div><dt className="text-[var(--dt-text-muted)]">Net pay</dt><dd>{money(run.total_net)}</dd></div>
                        </dl>
                        <p className="text-sm text-[var(--dt-text-muted)]">
                          You can approve your own run because you are an organization admin. The run keeps a record that the same person prepared and approved it.
                          Anyone else needs a second person, and Pay runs says so if the database requires it.
                        </p>
                        {run.status === 'draft' && <>
                          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={checks[0]} onChange={(e) => setChecks([e.target.checked, checks[1]])} /> I reviewed every warning and the totals.</label>
                          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={checks[1]} onChange={(e) => setChecks([checks[0], e.target.checked])} /> I understand an approved run can never be cancelled.</label>
                          <div><Button onClick={() => navigateTo(PAY_RUNS_ROUTE)} disabled={!(checks[0] && checks[1])}><ArrowRight size={16} /> Go to Pay runs to approve</Button></div>
                        </>}
                      </div>
                    )}
                  </Card>
                )}

                {step === 5 && (
                  <Card>
                    <CardHeader title="What happens next" subtitle={run ? `${monthLabel} is ${run.status}.` : `No run for ${monthLabel} yet.`} />
                    <div className="flex flex-col gap-3 p-5 text-sm">
                      <ol className="list-decimal pl-5">
                        <li>The draft stays a draft until it is approved on Pay runs. A draft can still be cancelled, and employees cannot see it.</li>
                        <li>Approving sets every payslip to approved and the run to processing. An approved run can never be cancelled.</li>
                        <li>Publishing makes the payslips visible to employees in My payslips and sets the run to processed.</li>
                        <li>Paying salary and filing statutory returns are not part of Druthion One yet.</li>
                      </ol>
                      <div className="flex flex-wrap gap-2">
                        <Button onClick={() => navigateTo(PAY_RUNS_ROUTE)}><FileText size={16} /> Open Pay runs</Button>
                        <Button variant="secondary" onClick={() => navigateTo('/mfin')}>Back to MFIN</Button>
                      </div>
                    </div>
                  </Card>
                )}

                <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--dt-border)] bg-[var(--dt-surface)] px-5 py-3 shadow-[var(--dt-shadow)]" aria-label="Run summary">
                  <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
                    <div><dt className="text-[var(--dt-text-muted)]">Employees in run</dt><dd className="font-semibold">{run ? employeesInRun : inRun.length}</dd></div>
                    <div><dt className="text-[var(--dt-text-muted)]">Skipped</dt><dd className="font-semibold">{skipped.length}</dd></div>
                    {run && <div><dt className="text-[var(--dt-text-muted)]">Gross pay</dt><dd className="font-semibold">{money(run.total_gross)}</dd></div>}
                    {run && <div><dt className="text-[var(--dt-text-muted)]">Net pay</dt><dd className="font-semibold">{money(run.total_net)}</dd></div>}
                  </dl>
                  <div className="flex gap-2">
                    <Button variant="secondary" onClick={() => setStep((s) => Math.max(1, s - 1))} disabled={step === 1}>Back</Button>
                    <Button onClick={() => setStep((s) => Math.min(5, s + 1))} disabled={step === 5}>Next: {STEPS[Math.min(step, 4)]}</Button>
                  </div>
                </div>
              </>}
      </div>
    </MfinScreen>
  )
}
