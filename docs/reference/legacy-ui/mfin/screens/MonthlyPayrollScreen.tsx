import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { CheckCircle2, Clock, Download, FileDown, PlayCircle, Send, Trash2, Users, Wallet } from 'lucide-react'
import type { DataTableColumn } from '../../../components/data-table/DataTable'
import { DataTable } from '../../../components/data-table/DataTable'
import { MfinScreen, useMfinCan } from '../components/MfinPage'
import { Button, FormField, Select } from '../components/MfinForm'
import { Badge, type Tone } from '../components/MfinUi'
import { PayrollStat, PayrollStatGrid } from '../components/PayrollStat'
import { useDialogFocus } from '../components/use-dialog-focus'
import { useMfinOrganizationId } from '../services/mfin-organization'
import { formatMoney } from '../../wfo/payslip/money'
import {
  approvePayrollRun, approvePayslips, buildRegisterCsv, cancelPayrollRun, downloadCsv, generatePayrollRun, getPayrollRegister,
  getPayrollReadiness, getPayrollRunDetail, listPayrollRuns, payrollMessage, publishPayrollRun, publishPayslips, registerFileName,
  type PayrollRun, type PayrollRunDetail, type RunPayslip,
} from '../../wfo/services/wfo-payroll.service'
import { PayslipDetailDrawer } from './PayslipDetailDrawer'
import { PayslipTemplateDialog } from '../../wfo/payslip/PayslipTemplateDialog'
import { navigateTo } from '../../../lib/navigation'

const INTERFACE_CODE = 'MFIN_MONTHLY_PAYROLL'

const MONTHS = [
  '01 — January', '02 — February', '03 — March', '04 — April', '05 — May', '06 — June',
  '07 — July', '08 — August', '09 — September', '10 — October', '11 — November', '12 — December',
]

function currentYear() { return new Date().getFullYear() }
function monthStart(year: number, monthIndex1: number) { return `${year}-${String(monthIndex1).padStart(2, '0')}-01` }

const RUN_TONE: Record<string, { label: string; tone: Tone }> = {
  draft: { label: 'Draft', tone: 'neutral' },
  processing: { label: 'Processing', tone: 'info' },
  processed: { label: 'Processed', tone: 'success' },
  paid: { label: 'Paid', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
}

/** Payslip status as a person reads it, capitalised like the run's chip ("Processed"). */
const PAYSLIP_STATUS_LABEL: Record<string, string> = { draft: 'Draft', approved: 'Approved', published: 'Published' }

type Loaded = { run: PayrollRun; detail: PayrollRunDetail } | { run: null; detail: null }
type Pending = 'approve' | 'publish' | 'cancel' | 'approveSelected' | 'publishSelected' | null
type SelectedAction = 'approveSelected' | 'publishSelected' | 'exportSelected' | 'viewSelected' | 'approveAll' | 'publishAll' | 'exportAll' | 'cancelRun' | 'selectAll' | 'clear'

/**
 * Pay runs (formerly Monthly Payroll) — MFin module MFIN_PAYROLL, interface MFIN_MONTHLY_PAYROLL.
 *
 * Every read and write is a database function (wfo-payroll.service.ts). The buttons below are enabled or disabled
 * from the caller's privileges and the run's state as a courtesy; the functions refuse anything the caller may not
 * do, and their message is shown. Who may approve a run is the database's decision (a second person, or an organization admin on their own run
 * once file 33 is applied); this screen does not predict it, it shows the server's message and a pill when the same person prepared and approved.
 * An organization switch resets the screen, and a response that arrives after a switch (or a month change) is ignored.
 *
 * Actions on selected rows (owner, 10 Nov 2026: not only "all at once"): tick payslips, then pick Approve selected or Publish
 * selected. Each is ONE database call over the ticked payslips that are in the right status (fn_wfo_approve_payslips /
 * fn_wfo_publish_payslips): every one changes or none does. Published payslips cannot be ticked. The selection clears on
 * every reload, so it never points at rows from another month, run or organization.
 */
export function MonthlyPayrollScreen() {
  const organizationId = useMfinOrganizationId()
  const canCreate = useMfinCan(INTERFACE_CODE, 'CREATE')
  const canApprove = useMfinCan(INTERFACE_CODE, 'APPROVE')
  const canPublish = useMfinCan(INTERFACE_CODE, 'PUBLISH')
  const canDelete = useMfinCan(INTERFACE_CODE, 'DELETE')
  const canExport = useMfinCan(INTERFACE_CODE, 'EXPORT')
  const canDownload = useMfinCan(INTERFACE_CODE, 'DOWNLOAD')
  const canOpenRunPayroll = useMfinCan('MFIN_PAYROLL_RUN', 'READ')

  const [year, setYear] = useState(currentYear())
  const [monthIndex1, setMonthIndex1] = useState(new Date().getMonth() + 1)
  const [loaded, setLoaded] = useState<Loaded | 'loading'>('loading')
  // The organization's own currency when the month has no run to carry one: never a literal.
  const [fallbackCurrency, setFallbackCurrency] = useState<string | null>(null)
  const [error, setError] = useState('')
  // A refused or failed ACTION (approve, publish, cancel, generate, export) is shown above the table, which stays on screen:
  // only a failed LOAD replaces the table with an error and Retry (a failed read must never look like an empty run).
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [pending, setPending] = useState<Pending>(null)
  const [openPayslipId, setOpenPayslipId] = useState<string | null>(null)
  const [downloadFor, setDownloadFor] = useState<RunPayslip | null>(null)
  const [selected, setSelected] = useState<Set<string | number>>(() => new Set())
  const requestRef = useRef(0)

  const payrollMonth = monthStart(year, monthIndex1)

  const reload = useCallback(() => {
    const token = ++requestRef.current
    setSelected(new Set())
    if (organizationId == null) { setLoaded({ run: null, detail: null }); return }
    setLoaded('loading')
    setError('')
    setActionError('')
    listPayrollRuns(organizationId)
      .then(async (runs) => {
        const found = runs.find((r) => r.payroll_month === payrollMonth && r.status !== 'cancelled') ?? null
        const next: Loaded = found ? { run: found, detail: await getPayrollRunDetail(found.run_id) } : { run: null, detail: null }
        let orgCurrency: string | null = null
        if (!found) { try { orgCurrency = (await getPayrollReadiness(organizationId, payrollMonth)).currency_code } catch { orgCurrency = null } }
        if (token === requestRef.current) { setFallbackCurrency(orgCurrency); setLoaded(next) }
      })
      .catch((err) => {
        if (token !== requestRef.current) return
        setError(payrollMessage(err, 'Could not load the payroll run.'))
        setLoaded({ run: null, detail: null })
      })
  }, [organizationId, payrollMonth])

  useEffect(() => {
    setNotice('')
    reload()
    return () => { requestRef.current += 1 }
  }, [reload])

  const state = loaded === 'loading' ? null : loaded
  const run = state?.run ?? null
  const payslips = state?.detail?.payslips ?? []
  const currency = run?.currency_code ?? fallbackCurrency
  const money = (n: number) => (currency ? formatMoney(n, currency) : '—')

  const samePerson = Boolean(run?.run_by_auth_user_id && run.run_by_auth_user_id === run.approved_by_auth_user_id)
  const hasDraft = payslips.some((p) => p.status === 'draft')
  const hasApproved = payslips.some((p) => p.status === 'approved')
  const allDraft = payslips.length > 0 && payslips.every((p) => p.status === 'draft')
  const netTotal = payslips.reduce((sum, p) => sum + (p.net_pay ?? 0), 0)

  // Ticking is offered on every run that is not cancelled: Export selected works on any run, Approve and Publish selected only
  // where the run's state allows them (owner, 10 Nov 2026: a processed run showed no checkboxes, which read as "not built").
  const canSelect = Boolean(run) && run?.status !== 'cancelled' && payslips.length > 0
  const selectedSlips = payslips.filter((p) => selected.has(p.payslip_id))
  const selectedDraft = selectedSlips.filter((p) => p.status === 'draft')
  const selectedApproved = selectedSlips.filter((p) => p.status === 'approved')
  const selectedNet = (list: RunPayslip[]) => list.reduce((sum, p) => sum + (p.net_pay ?? 0), 0)

  function exportSelected() {
    const cell = (v: string | number | null | undefined) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const header = ['Employee', 'Employee number', 'Currency', 'Gross', 'Deductions', 'Net pay', 'Status'].map(cell).join(',')
    const lines = selectedSlips.map((p) => [p.employee_name, p.employee_number, p.currency_code, p.gross_pay, p.total_deductions, p.net_pay, PAYSLIP_STATUS_LABEL[p.status] ?? p.status].map(cell).join(','))
    downloadCsv(`payslips-${payrollMonth}-selected.csv`, [header, ...lines].join('\n'))
    setNotice(`Exported ${selectedSlips.length} selected payslip${selectedSlips.length === 1 ? '' : 's'}.`)
  }

  // Why each menu entry is unavailable, or null when it can be used. The same rules as the buttons and their "why" list;
  // the database still decides every write.
  const why: Record<Exclude<SelectedAction, 'clear' | 'selectAll'>, string | null> = {
    approveSelected: !canApprove ? 'needs APPROVE permission' : run?.status !== 'draft' ? 'only a draft run' : selectedDraft.length === 0 ? 'tick a draft payslip' : null,
    publishSelected: !canPublish ? 'needs PUBLISH permission' : !(run?.status === 'draft' || run?.status === 'processing') ? 'run is ' + (run?.status ?? 'missing') : selectedApproved.length === 0 ? 'tick an approved payslip' : null,
    exportSelected: selected.size === 0 ? 'tick a payslip' : null,
    viewSelected: selected.size !== 1 ? 'tick exactly one payslip' : null,
    approveAll: !canApprove ? 'needs APPROVE permission' : !hasDraft ? 'no draft payslip' : null,
    publishAll: !canPublish ? 'needs PUBLISH permission' : hasDraft ? 'approve every payslip first' : !hasApproved ? 'no approved payslip' : null,
    exportAll: !canExport ? 'needs EXPORT permission' : payslips.length === 0 ? 'no payslips' : null,
    cancelRun: !canDelete ? 'needs DELETE permission' : (run?.status !== 'draft' || !allDraft) ? 'only an all-draft run' : null,
  }

  function chooseSelectedAction(value: string) {
    const action = value as SelectedAction
    if (action === 'clear') { setSelected(new Set()); return }
    if (action === 'selectAll') { setSelected(new Set(payslips.map((p) => p.payslip_id))); return }
    if (why[action] !== null) return
    if (action === 'exportSelected') exportSelected()
    else if (action === 'approveSelected') setPending('approveSelected')
    else if (action === 'publishSelected') setPending('publishSelected')
    else if (action === 'viewSelected') setOpenPayslipId(selectedSlips[0]?.payslip_id ?? null)
    else if (action === 'approveAll') setPending('approve')
    else if (action === 'publishAll') setPending('publish')
    else if (action === 'exportAll') void handleExport()
    else if (action === 'cancelRun') setPending('cancel')
  }

  const actionOption = (value: Exclude<SelectedAction, 'clear' | 'selectAll'>, label: string) => (
    <option value={value} disabled={why[value] !== null}>{why[value] ? `${label} — ${why[value]}` : label}</option>
  )
  const actionsMenu = canSelect ? (
    <div className="flex flex-wrap items-center justify-end gap-3">
      <span className="text-sm text-[var(--dt-text-muted)]" aria-live="polite">{selected.size} of {payslips.length} selected</span>
      <div className="w-full sm:w-72">
        <Select aria-label="Actions on selected rows" value="" onChange={(e) => chooseSelectedAction(e.target.value)} disabled={busy}>
          <option value="">{selected.size === 0 ? 'Actions…' : `Actions on ${selected.size} selected…`}</option>
          <optgroup label="Selected payslips">
            {actionOption('approveSelected', `Approve selected (${selectedDraft.length})`)}
            {actionOption('publishSelected', `Publish selected (${selectedApproved.length})`)}
            {actionOption('exportSelected', `Export selected (${selected.size})`)}
            {actionOption('viewSelected', 'View selected payslip')}
          </optgroup>
          <optgroup label="Whole run">
            {actionOption('approveAll', 'Approve all')}
            {actionOption('publishAll', 'Publish all')}
            {actionOption('exportAll', 'Export register (CSV)')}
            {actionOption('cancelRun', 'Cancel run')}
          </optgroup>
          <optgroup label="Selection">
            <option value="selectAll">Select all ({payslips.length})</option>
            <option value="clear" disabled={selected.size === 0}>Clear selection</option>
          </optgroup>
        </Select>
      </div>
    </div>
  ) : null

  async function act(label: string, work: () => Promise<unknown>, success: string) {
    setBusy(true); setNotice(''); setActionError('')
    try {
      await work()
      setNotice(success)
      setPending(null)
      reload()
    } catch (err) {
      setActionError(payrollMessage(err, `Could not ${label}.`))
      setPending(null)
    } finally { setBusy(false) }
  }

  async function handleGenerate() {
    if (organizationId == null) return
    setBusy(true); setNotice(''); setActionError('')
    try {
      const created = await generatePayrollRun({ organizationId, payrollMonth })
      setNotice(created.notes || 'Payroll run generated.')
      reload()
    } catch (err) {
      setActionError(payrollMessage(err, 'Could not generate the payroll run.'))
    } finally { setBusy(false) }
  }

  async function handleExport() {
    if (!run || organizationId == null) return
    setBusy(true); setNotice(''); setActionError('')
    try {
      const rows = await getPayrollRegister(run.run_id)
      downloadCsv(registerFileName(organizationId, payrollMonth), buildRegisterCsv(rows))
      setNotice('Payroll register exported.')
    } catch (err) {
      setActionError(payrollMessage(err, 'Could not export the payroll register.'))
    } finally { setBusy(false) }
  }

  const columns: DataTableColumn<RunPayslip>[] = [
    { key: 'employee', header: 'Employee', sortable: true, sortValue: (r) => r.employee_name, render: (r) => r.employee_name },
    { key: 'number', header: 'No.', sortable: true, sortValue: (r) => r.employee_number, render: (r) => r.employee_number },
    { key: 'gross', header: 'Gross', className: 'text-right', headerClassName: 'text-right', sortable: true, sortValue: (r) => r.gross_pay ?? 0, render: (r) => formatMoney(r.gross_pay, r.currency_code) },
    { key: 'deductions', header: 'Deductions', className: 'text-right', headerClassName: 'text-right', sortable: true, sortValue: (r) => r.total_deductions ?? 0, render: (r) => formatMoney(r.total_deductions, r.currency_code) },
    { key: 'net', header: 'Net Pay', className: 'text-right', headerClassName: 'text-right', sortable: true, sortValue: (r) => r.net_pay ?? 0, render: (r) => formatMoney(r.net_pay, r.currency_code) },
    { key: 'status', header: 'Status', sortable: true, sortValue: (r) => r.status, render: (r) => <span className={`status-pill ${r.status === 'published' ? 'active' : ''}`}>{PAYSLIP_STATUS_LABEL[r.status] ?? r.status}</span> },
    {
      key: 'actions', header: 'Actions', render: (r) => (
        <span className="flex gap-1">
          <button aria-label={`${r.status === 'draft' ? 'Edit' : 'View'} payslip for ${r.employee_name}`} type="button" className="button ghost" onClick={() => setOpenPayslipId(r.payslip_id)}>{r.status === 'draft' ? 'Edit' : 'View'}</button>
          {r.status === 'published' && canDownload && (
            <button aria-label={`Download PDF for ${r.employee_name}`} type="button" className="button ghost" onClick={() => setDownloadFor(r)}><Download size={14} aria-hidden /> PDF</button>
          )}
        </span>
      ),
    },
  ]

  const chip = run ? RUN_TONE[run.status] : null

  return (
    <MfinScreen
      interfaceCode={INTERFACE_CODE}
      title="Pay runs"
      subtitle="Check a run, approve it, publish payslips or cancel it. A correction is always a new run, never an edit."
    >
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
          <div className="flex flex-wrap items-end gap-2">{chip && <Badge tone={chip.tone}>{chip.label}</Badge>}{samePerson && <Badge tone="warning">Prepared and approved by the same person</Badge>}</div>
        </div>

        <PayrollStatGrid>
          <PayrollStat label="Employees" value={String(run?.employee_count ?? payslips.length)} icon={Users} />
          <PayrollStat label="Gross" value={money(run?.total_gross ?? 0)} icon={Wallet} />
          <PayrollStat label="Deductions" value={money(run?.total_deductions ?? 0)} icon={Clock} />
          <PayrollStat label="Net" value={money(run?.total_net ?? 0)} icon={CheckCircle2} />
        </PayrollStatGrid>

        <div className="flex flex-wrap items-center gap-2">
          {/* Shown only while the month has no run: once a run exists, generating again is impossible (one run per month), so a
              greyed-out Generate beside "Run payroll" only looked like a second way to do the same thing. */}
          {run === null && (
            <Button onClick={handleGenerate} disabled={organizationId == null || busy || !canCreate || loaded === 'loading'}>
              <PlayCircle size={16} /> {busy ? 'Working…' : 'Generate Payroll'}
            </Button>
          )}
          <Button variant="secondary" disabled={busy || !canApprove || !hasDraft} onClick={() => setPending('approve')}><CheckCircle2 size={16} /> Approve All</Button>
          <Button variant="secondary" disabled={busy || !canPublish || !hasApproved || hasDraft} onClick={() => setPending('publish')}><Send size={16} /> Publish All</Button>
          <Button variant="secondary" disabled={busy || !canExport || payslips.length === 0} onClick={handleExport}><FileDown size={16} /> Export CSV</Button>
          <Button variant="secondary" disabled={busy || !canDelete || !allDraft || run?.status !== 'draft'} onClick={() => setPending('cancel')}><Trash2 size={16} /> Cancel run</Button>
          {canOpenRunPayroll && <Button variant="secondary" onClick={() => navigateTo('/mfin/payroll/run')}>Run payroll</Button>}
        </div>
        {run && (
          <ul className="text-xs text-[var(--dt-text-muted)]" aria-label="Why a button is disabled">
            {!canApprove ? <li>Approve All is disabled: you do not have APPROVE permission.</li> : !hasDraft ? <li>Approve All is disabled: only a draft run can be approved.</li> : null}
            {!canPublish ? <li>Publish All is disabled: you do not have PUBLISH permission.</li> : hasDraft ? <li>Publish All is disabled: approve the run first.</li> : !hasApproved ? <li>Publish All is disabled: there is no approved payslip to publish.</li> : null}
            {!canDelete ? <li>Cancel run is disabled: you do not have DELETE permission.</li> : (run.status !== 'draft' || !allDraft) ? <li>Cancel run is disabled: only a draft run with no approved payslip can be cancelled. An approved run can never be cancelled.</li> : null}
          </ul>
        )}
        {notice && <p role="status" className="text-sm text-[var(--dt-text)]">{notice}</p>}
        {actionError && <div role="alert" className="field-error">{actionError}</div>}
        {error && (
          <div role="alert" className="field-error flex items-center gap-3">
            <span>{error}</span>
            <button type="button" className="button ghost" onClick={reload}>Retry</button>
          </div>
        )}

        {organizationId == null ? (
          <p className="text-sm text-[var(--dt-text-muted)]">No active organization.</p>
        ) : !error && state && run === null ? (
          <p className="text-sm text-[var(--dt-text-muted)]">No payroll run exists yet for this month. Use Generate Payroll above.</p>
        ) : error ? null : (
          <DataTable<RunPayslip>
            ariaLabel="Payroll" loadingLabel="Loading payroll" data={payslips} columns={columns}
            getRowId={(r) => r.payslip_id} isLoading={loaded === 'loading'} error=""
            onRetry={reload} searchPlaceholder="Search employees…"
            searchValue={(r) => `${r.employee_name} ${r.employee_number}`}
            emptyTitle="No payslips in this run." emptyDescription=""
            toolbarEnd={actionsMenu}
            selection={canSelect ? {
              selectedIds: selected,
              onChange: setSelected,
              rowLabel: (r) => `payslip for ${r.employee_name}`,
            } : undefined}
          />
        )}
      </div>

      {(pending === 'approveSelected' || pending === 'publishSelected') && run && (() => {
        const approving = pending === 'approveSelected'
        const list = approving ? selectedDraft : selectedApproved
        const skipped = selectedSlips.length - list.length
        const noun = `payslip${list.length === 1 ? '' : 's'}`
        return (
          <ConfirmModal
            title={approving ? `Approve ${list.length} selected ${noun}?` : `Publish ${list.length} selected ${noun}?`}
            body={`${list.map((p) => p.employee_name).join(', ')}. Net total ${money(selectedNet(list))}.`
              + (skipped > 0 ? ` ${skipped} other selected payslip${skipped === 1 ? ' is' : 's are'} not ${approving ? 'draft' : 'approved'} and will be left as ${skipped === 1 ? 'it is' : 'they are'}.` : '')
              + (approving ? '' : ' Published payslips become visible to employees and can no longer be edited.')}
            confirmLabel={approving ? 'Approve selected' : 'Publish selected'}
            busy={busy}
            onCancel={() => setPending(null)}
            onConfirm={() => {
              const ids = list.map((p) => p.payslip_id)
              if (approving) void act('approve the selected payslips', () => approvePayslips(run.run_id, ids), `${ids.length} ${noun} approved.`)
              else void act('publish the selected payslips', () => publishPayslips(run.run_id, ids), `${ids.length} ${noun} published.`)
            }}
          />
        )
      })()}

      {(pending === 'approve' || pending === 'publish' || pending === 'cancel') && run && (
        <ConfirmModal
          title={pending === 'approve' ? 'Approve all payslips?' : pending === 'publish' ? 'Publish all payslips?' : 'Cancel this payroll run?'}
          body={pending === 'cancel'
            ? `This removes the ${payslips.length} draft payslip${payslips.length === 1 ? '' : 's'} for this month. You can generate the month again afterwards.`
            : `${payslips.filter((p) => p.status === (pending === 'approve' ? 'draft' : 'approved')).length} payslip${payslips.length === 1 ? '' : 's'}, net total ${money(netTotal)}.${pending === 'publish' ? ' Published payslips become visible to employees and can no longer be edited.' : ''}`}
          confirmLabel={pending === 'approve' ? 'Approve all' : pending === 'publish' ? 'Publish all' : 'Cancel run'}
          busy={busy}
          onCancel={() => setPending(null)}
          onConfirm={() => {
            if (pending === 'approve') void act('approve the run', () => approvePayrollRun(run.run_id), 'All draft payslips approved.')
            else if (pending === 'publish') void act('publish the run', () => publishPayrollRun(run.run_id), 'All approved payslips published.')
            else void act('cancel the run', () => cancelPayrollRun(run.run_id), 'Payroll run cancelled.')
          }}
        />
      )}

      {openPayslipId && (
        <PayslipDetailDrawer
          payslipId={openPayslipId}
          employeeName={payslips.find((x) => x.payslip_id === openPayslipId)?.employee_name ?? ''}
          onClose={() => setOpenPayslipId(null)}
          onChanged={reload}
        />
      )}
      {downloadFor && (
        <PayslipTemplateDialog payslipId={downloadFor.payslip_id} employeeName={downloadFor.employee_name} onClose={() => setDownloadFor(null)} />
      )}
    </MfinScreen>
  )
}

function ConfirmModal({ title, body, confirmLabel, busy, onConfirm, onCancel }: {
  title: string; body: ReactNode; confirmLabel: string; busy: boolean; onConfirm: () => void; onCancel: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  useDialogFocus(ref, { onClose: onCancel })
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-[var(--dt-overlay)]" onClick={onCancel} />
      <div ref={ref} tabIndex={-1} className="relative w-full max-w-md rounded-lg bg-[var(--dt-surface)] p-6 shadow-[var(--dt-shadow-lg)] focus:outline-none">
        <h2 className="text-lg font-semibold text-[var(--dt-text)]">{title}</h2>
        <p className="mt-2 text-sm text-[var(--dt-text-muted)]">{body}</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={onCancel} disabled={busy}>Back</Button>
          <Button onClick={onConfirm} disabled={busy}>{busy ? 'Working…' : confirmLabel}</Button>
        </div>
      </div>
    </div>
  )
}
