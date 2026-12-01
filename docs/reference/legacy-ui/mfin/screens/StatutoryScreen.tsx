import { useCallback, useEffect, useRef, useState } from 'react'
import { CalendarClock, CheckCircle2, Landmark } from 'lucide-react'
import { MfinScreen } from '../components/MfinPage'
import { Button, FormField, Input, Select } from '../components/MfinForm'
import { Badge, Card, CardHeader, EmptyPanel } from '../components/MfinUi'
import { PayrollStat, PayrollStatGrid } from '../components/PayrollStat'
import { useMfinOrganizationId } from '../services/mfin-organization'
import { useAuth } from '../../auth/context/AuthContext'
import { formatMoney } from '../../wfo/payslip/money'
import { downloadCsv, payrollMessage } from '../../wfo/services/wfo-payroll.service'
import {
  getStatutoryObligations, getStatutoryPaymentSheet, listAuthorities, recordStatutoryFiling, recordStatutoryPayment, saveAuthority, voidStatutoryEntry,
  type Authority, type AuthorityInput, type Obligation, type ObligationStatus, type ObligationsResult,
} from '../../wfo/services/wfo-payroll-statutory.service'
import { buildCsv } from './report-csv'
import { OBLIGATION_CSV_HEADERS, STATUS_LABEL, obligationCsvRow } from './statutory-csv'
import { dateLabel, lastDayOfMonth, monthLabel } from './payroll-home'
import { WageTaxRulesSection } from './WageTaxRulesSection'

const CODE = 'MFIN_PAYROLL_STATUTORY'

const STATUS_TONE: Record<ObligationStatus, 'success' | 'warning' | 'critical' | 'info' | 'neutral'> = { paid: 'success', rule_missing: 'neutral', overdue: 'critical', due_soon: 'warning', upcoming: 'info' }

const owedOf = (o: Obligation) => o.amount_owed_employee + o.amount_owed_employer

type Panel =
  | { kind: 'pay'; row: Obligation }
  | { kind: 'file'; row: Obligation }
  | { kind: 'void'; entry: 'payment' | 'filing'; id: string; label: string }

/**
 * Payroll > Taxes and statutory, a working tracker. What is owed comes from the DEDUCTION LINES of approved runs, derived by the database on every call; this screen never computes an amount,
 * a rate or a due date. Authorities and their due-date rules are data entered in the Rules tab; until a rule exists the row says "Due date not set" and links to Rules.
 * ⚠️ DRAFTS ARE NEVER COUNTED. They are mentioned in one line and that is all.
 * ⚠️ NOTHING IS PRE-FILLED. No authority, rate or date is proposed; an empty organization sees an empty state that points at Rules.
 * ⚠️ A US organization sees "Later": US payroll rules and a sample payslip are needed first. Posting to the ledger and year-end certificates are not built.
 */
export function StatutoryScreen() {
  const organizationId = useMfinOrganizationId()
  const { hasPrivilege } = useAuth()
  const canCreate = hasPrivilege(CODE, 'CREATE')
  const canUpdate = hasPrivilege(CODE, 'UPDATE')
  const canExport = hasPrivilege(CODE, 'EXPORT')
  const canApprove = hasPrivilege(CODE, 'APPROVE')
  const canRead = hasPrivilege(CODE, 'READ')

  const [tab, setTab] = useState<'obligations' | 'rules' | 'taxrules'>('obligations')
  const [loaded, setLoaded] = useState<{ obligations: ObligationsResult; authorities: Authority[] } | 'loading' | null>('loading')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [panel, setPanel] = useState<Panel | null>(null)
  const requestRef = useRef(0)

  const reload = useCallback(() => {
    const token = ++requestRef.current
    if (organizationId == null) { setLoaded(null); return }
    setLoaded('loading'); setError('')
    Promise.all([getStatutoryObligations(organizationId, 10), listAuthorities()]).then(
      ([obligations, authorities]) => { if (token === requestRef.current) setLoaded({ obligations, authorities }) },
      (err) => { if (token === requestRef.current) { setError(payrollMessage(err, 'Could not load Taxes and statutory. Please try again.')); setLoaded(null) } })
  }, [organizationId])

  useEffect(() => { setTab('obligations'); setPanel(null); setNotice(''); reload(); return () => { requestRef.current += 1 } }, [reload])

  const state = loaded === 'loading' || loaded === null ? null : loaded
  const ob = state?.obligations ?? null
  const currency = ob?.currency_code ?? null
  const money = (v: number | null | undefined) => (currency && v != null ? formatMoney(v, currency) : '—')
  const rows = ob?.rows ?? []
  const authorities = state?.authorities ?? []
  const unpaid = rows.filter((r) => r.status !== 'paid')
  const owedUnpaid = unpaid.reduce((s, r) => s + Math.max(owedOf(r) - r.amount_paid, 0), 0)
  const dueSoon = rows.filter((r) => r.status === 'due_soon')

  async function run(action: () => Promise<unknown>, done: string) {
    setError(''); setNotice('')
    try { await action(); setPanel(null); setNotice(done); reload() } catch (err) { setError(payrollMessage(err, 'That could not be saved. Nothing was changed.')) }
  }

  async function paymentSheet(authorityId: string) {
    if (organizationId == null) return
    setError('')
    try {
      const sheet = await getStatutoryPaymentSheet(organizationId, authorityId, '2000-01-01', '2999-12-31')
      downloadCsv(`payroll-statutory-${organizationId}-${sheet.authority_name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`, buildCsv(OBLIGATION_CSV_HEADERS, sheet.rows.map(obligationCsvRow)))
    } catch (err) { setError(payrollMessage(err, 'Could not build the payment sheet.')) }
  }

  const authoritiesWithRows = [...new Map(rows.map((r) => [r.authority_id, r.authority_name])).entries()]

  return (
    <MfinScreen interfaceCode={CODE} title="Taxes and statutory" subtitle="What is owed to each authority, from the deduction lines of approved runs, and whether it is paid and filed.">
      <div className="flex flex-col gap-6">
        {error && <div role="alert" className="field-error flex items-center gap-3"><span>{error}</span><button type="button" className="button ghost" onClick={reload}>Retry</button></div>}
        {notice && <p role="status" className="text-sm text-[var(--dt-text)]">{notice}</p>}
        {organizationId == null ? <p className="text-sm text-[var(--dt-text-muted)]">No active organization.</p>
          : loaded === 'loading' ? <p role="status" className="text-sm text-[var(--dt-text-muted)]">Loading Taxes and statutory…</p>
            : !state || !ob ? null
              : currency === 'USD' ? (
                <>
                  <EmptyPanel title="Later" hint="US payroll taxes are not built yet. They need the US payroll rules and a sample payslip from the owner." />
                  {canRead && <WageTaxRulesSection organizationId={organizationId} canCreate={canCreate} canUpdate={canUpdate} canApprove={canApprove} />}
                </>
              ) : <>
                <div role="tablist" aria-label="Taxes and statutory" className="flex gap-2 border-b border-[var(--dt-border)]">
                  {(['obligations', 'rules', 'taxrules'] as const).map((t) => (
                    <button key={t} role="tab" type="button" aria-selected={tab === t} onClick={() => setTab(t)}
                      className={`px-3 py-2 text-sm ${tab === t ? 'border-b-2 border-[var(--dt-accent)] font-semibold text-[var(--dt-text)]' : 'text-[var(--dt-text-muted)]'}`}>{t === 'obligations' ? 'Obligations' : t === 'rules' ? 'Rules' : 'State wage tax'}</button>
                  ))}
                </div>

                {tab === 'obligations' && <>
                  <PayrollStatGrid columns={3}>
                    <PayrollStat label="Owed and unpaid" value={money(owedUnpaid)} icon={Landmark} hint={`${unpaid.length} ${unpaid.length === 1 ? 'obligation' : 'obligations'} from approved runs`} />
                    <PayrollStat label={`Due in the next ${ob.due_soon_days} days`} value={String(dueSoon.length)} icon={CalendarClock} hint={dueSoon.length > 0 ? money(dueSoon.reduce((s, r) => s + Math.max(owedOf(r) - r.amount_paid, 0), 0)) : undefined} />
                    <PayrollStat label="Filed this year" value={String(ob.filed_this_year)} icon={CheckCircle2} hint="Returns recorded as filed" />
                  </PayrollStatGrid>
                  <p className="text-xs text-[var(--dt-text-muted)]">
                    Amounts follow the tax method set up in Setup, which has not been confirmed yet.
                    {ob.draft_runs > 0 && ` ${ob.draft_runs} draft ${ob.draft_runs === 1 ? 'run exists' : 'runs exist'} and ${ob.draft_runs === 1 ? 'is' : 'are'} not counted.`}
                  </p>

                  {panel && organizationId != null && <ActionPanel key={panel.kind + ('row' in panel ? panel.row.run_id + panel.row.authority_id : panel.id)} panel={panel} onCancel={() => setPanel(null)}
                    onPay={(row, v) => run(() => recordStatutoryPayment(organizationId, row.run_id, row.authority_id, v), 'Payment recorded.')}
                    onFile={(row, v) => run(() => recordStatutoryFiling(organizationId, row.authority_id, v), 'Filing recorded.')}
                    onVoid={(p, reason) => run(() => voidStatutoryEntry(organizationId, p.entry, p.id, reason), 'Entry voided. It is kept with its reason.')} />}

                  {authorities.length === 0 ? <EmptyPanel title="Add your first authority in Rules. Your accountant tells you which apply." />
                    : rows.length === 0 ? <EmptyPanel title="Nothing is owed yet" hint="Obligations appear for each approved run once its deduction lines match an authority's statutory codes. Draft runs are not counted." />
                      : <Card>
                        <CardHeader title="Obligations" subtitle="One row for each approved run and authority."
                          actions={canExport && authoritiesWithRows.length > 0 ? <span className="flex flex-wrap gap-2">{authoritiesWithRows.map(([id, name]) => <Button key={id} variant="secondary" size="sm" onClick={() => paymentSheet(id)}>Payment sheet: {name}</Button>)}</span> : undefined} />
                        {!canExport && <p className="px-5 pt-3 text-xs text-[var(--dt-text-muted)]">The payment sheet needs the Export permission. Ask an organization admin.</p>}
                        <div className="overflow-x-auto p-5">
                          <table className="w-full text-sm" aria-label="Obligations">
                            <thead><tr className="text-left text-[var(--dt-text-muted)]"><th className="py-1">Authority</th><th className="py-1">Month</th><th className="py-1 text-right">Owed</th><th className="py-1">Due date</th><th className="py-1">Status</th><th className="py-1 text-right">Paid</th><th className="py-1">Filed</th><th className="py-1">Actions</th></tr></thead>
                            <tbody>{rows.map((r) => (
                              <tr key={`${r.run_id}-${r.authority_id}`} className="align-top">
                                <td className="py-2">{r.authority_name}</td>
                                <td className="py-2">{monthLabel(r.payroll_month)}</td>
                                <td className="py-2 text-right">{money(owedOf(r))}{r.amount_owed_employer > 0 && <span className="block text-xs text-[var(--dt-text-muted)]">of which employer {money(r.amount_owed_employer)}</span>}</td>
                                <td className="py-2">{r.due_date ? dateLabel(r.due_date) : <>Due date not set. <button type="button" className="underline" onClick={() => setTab('rules')}>Set it in Rules</button></>}</td>
                                <td className="py-2"><Badge tone={STATUS_TONE[r.status]}>{STATUS_LABEL[r.status]}</Badge></td>
                                <td className="py-2 text-right">{money(r.amount_paid)}
                                  {r.payments.map((p) => <span key={p.payment_id} className={`block text-xs ${p.status === 'voided' ? 'text-[var(--dt-text-faint)] line-through' : 'text-[var(--dt-text-muted)]'}`}>
                                    {dateLabel(p.paid_on)} · {money(p.amount)} · {p.reference_number}{p.status === 'voided' ? ` (voided: ${p.void_reason})` : ''}
                                    {canUpdate && p.status === 'recorded' && <> <button type="button" className="underline" aria-label={`Void payment ${p.reference_number}`} onClick={() => setPanel({ kind: 'void', entry: 'payment', id: p.payment_id, label: `payment ${p.reference_number}` })}>Void</button></>}
                                  </span>)}
                                </td>
                                <td className="py-2">{r.filing_status === 'filed'
                                  ? <>Filed {r.filed_on ? dateLabel(r.filed_on) : ''}<span className="block text-xs text-[var(--dt-text-muted)]">Ack {r.acknowledgement_number}</span>
                                    {canUpdate && r.filing_id && <button type="button" className="text-xs underline" aria-label={`Void filing ${r.acknowledgement_number}`} onClick={() => setPanel({ kind: 'void', entry: 'filing', id: r.filing_id!, label: `filing ${r.acknowledgement_number}` })}>Void</button>}</>
                                  : 'Not filed'}</td>
                                <td className="py-2">{canUpdate
                                  ? <span className="flex flex-wrap gap-1"><Button size="sm" variant="secondary" aria-label={`Mark paid ${r.authority_name} ${monthLabel(r.payroll_month)}`} onClick={() => setPanel({ kind: 'pay', row: r })}>Mark paid</Button>
                                    <Button size="sm" variant="secondary" aria-label={`Mark filed ${r.authority_name} ${monthLabel(r.payroll_month)}`} onClick={() => setPanel({ kind: 'file', row: r })}>Mark filed</Button></span>
                                  : <span className="text-xs text-[var(--dt-text-muted)]">Read only</span>}</td>
                              </tr>))}</tbody>
                          </table>
                        </div>
                      </Card>}
                </>}

                {tab === 'rules' && <RulesTab authorities={authorities} canCreate={canCreate} canUpdate={canUpdate}
                  onSave={(id, input) => run(() => saveAuthority(organizationId, id, input), id ? 'Authority saved.' : 'Authority added.')} />}
                {tab === 'taxrules' && (canRead ? <WageTaxRulesSection organizationId={organizationId} canCreate={canCreate} canUpdate={canUpdate} canApprove={canApprove} />
                  : <EmptyPanel title="You can't read the tax rules" hint="Ask an organization admin for the Read permission on Taxes and statutory." />)}
              </>}
      </div>
    </MfinScreen>
  )
}

const toInt = (v: string) => (v.trim() === '' ? null : /^\d{1,2}$/.test(v.trim()) ? Number(v.trim()) : NaN)

function ActionPanel({ panel, onCancel, onPay, onFile, onVoid }: {
  panel: Panel; onCancel: () => void
  onPay: (row: Obligation, v: { paid_on: string; amount: number; reference_number: string; bank_account_note: string | null }) => void
  onFile: (row: Obligation, v: { period_start: string; period_end: string; filed_on: string; acknowledgement_number: string }) => void
  onVoid: (p: Extract<Panel, { kind: 'void' }>, reason: string) => void
}) {
  const row = panel.kind === 'void' ? null : panel.row
  const [paidOn, setPaidOn] = useState('')
  const [amount, setAmount] = useState(row ? String(Math.max(owedOf(row) - row.amount_paid, 0)) : '')
  const [ref, setRef] = useState('')
  const [note, setNote] = useState('')
  const [from, setFrom] = useState(row ? row.payroll_month : '')
  const [to, setTo] = useState(row ? lastDayOfMonth(row.payroll_month) : '')
  const [filedOn, setFiledOn] = useState('')
  const [ack, setAck] = useState('')
  const [reason, setReason] = useState('')
  const [err, setErr] = useState<Record<string, string>>({})

  function submit() {
    const e: Record<string, string> = {}
    if (panel.kind === 'pay') {
      if (!paidOn) e.paidOn = 'Enter the date the payment was made.'
      if (!(Number(amount) > 0)) e.amount = 'Enter an amount above zero.'
      if (!ref.trim()) e.ref = 'Enter the challan or reference number.'
      setErr(e); if (Object.keys(e).length) return
      onPay(panel.row, { paid_on: paidOn, amount: Number(amount), reference_number: ref.trim(), bank_account_note: note.trim() || null })
    } else if (panel.kind === 'file') {
      if (!from || !to) e.period = 'Enter the period the return covers.'
      else if (to < from) e.period = 'The period must end on or after it starts.'
      if (!filedOn) e.filedOn = 'Enter the date the return was filed.'
      if (!ack.trim()) e.ack = 'Enter the acknowledgement number.'
      setErr(e); if (Object.keys(e).length) return
      onFile(panel.row, { period_start: from, period_end: to, filed_on: filedOn, acknowledgement_number: ack.trim() })
    } else {
      if (!reason.trim()) { setErr({ reason: 'Give a reason for voiding this entry.' }); return }
      onVoid(panel, reason.trim())
    }
  }
  const title = panel.kind === 'pay' ? `Mark paid: ${panel.row.authority_name}, ${monthLabel(panel.row.payroll_month)}` : panel.kind === 'file' ? `Mark filed: ${panel.row.authority_name}` : `Void ${panel.label}`
  return (
    <Card>
      <CardHeader title={title} subtitle={panel.kind === 'void' ? 'The entry is kept, marked voided, with your reason.' : undefined} />
      <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
        {panel.kind === 'pay' && <>
          <FormField label="Date paid" required error={err.paidOn}><Input type="date" value={paidOn} onChange={(e) => setPaidOn(e.target.value)} /></FormField>
          <FormField label="Amount" required error={err.amount} hint="Several payments can be recorded for one obligation."><Input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} /></FormField>
          <FormField label="Challan or reference number" required error={err.ref}
            hint="For a TDS challan, enter the 20-digit CIN from the counterfoil: Form 16 Part A reads the BSR code, date and challan serial from it.">
            <Input value={ref} onChange={(e) => setRef(e.target.value)} />
          </FormField>
          <FormField label="Bank account note" hint="Optional, for example which account paid it."><Input value={note} onChange={(e) => setNote(e.target.value)} /></FormField>
        </>}
        {panel.kind === 'file' && <>
          <FormField label="Period from" required error={err.period}><Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></FormField>
          <FormField label="Period to" required><Input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></FormField>
          <FormField label="Date filed" required error={err.filedOn}><Input type="date" value={filedOn} onChange={(e) => setFiledOn(e.target.value)} /></FormField>
          <FormField label="Acknowledgement number" required error={err.ack}><Input value={ack} onChange={(e) => setAck(e.target.value)} /></FormField>
        </>}
        {panel.kind === 'void' && <FormField label="Reason" required error={err.reason}><Input value={reason} onChange={(e) => setReason(e.target.value)} /></FormField>}
      </div>
      <div className="flex gap-2 px-5 pb-5"><Button onClick={submit}>{panel.kind === 'void' ? 'Void entry' : 'Save'}</Button><Button variant="secondary" onClick={onCancel}>Cancel</Button></div>
    </Card>
  )
}

const blankForm = { name: '', country: '', codes: '', payDay: '', payOffset: '0', freq: '', retDay: '', retOffset: '0', regLabel: '', regNumber: '' }
const formOf = (a: Authority) => ({ name: a.name, country: a.country_code ?? '', codes: a.statutory_codes.join(', '), payDay: a.payment_due_day != null ? String(a.payment_due_day) : '', payOffset: String(a.payment_due_month_offset ?? 0),
  freq: a.return_frequency ?? '', retDay: a.return_due_day != null ? String(a.return_due_day) : '', retOffset: String(a.return_due_month_offset ?? 0), regLabel: a.registration_label ?? '', regNumber: a.registration_number ?? '' })

function ruleText(a: Authority) {
  const pay = a.payment_due_day == null ? 'No payment due date' : `Pay by day ${a.payment_due_day} of ${a.payment_due_month_offset === 1 ? 'the next month' : 'the pay month'}`
  const ret = a.return_frequency == null ? 'No return rule' : a.return_frequency === 'none' ? 'No return' : `${a.return_frequency[0].toUpperCase()}${a.return_frequency.slice(1)} return${a.return_due_day != null ? `, due day ${a.return_due_day} of ${a.return_due_month_offset === 1 ? 'the next month' : 'the month'}` : ''}`
  return `${pay}. ${ret}.`
}

function RulesTab({ authorities, canCreate, canUpdate, onSave }: { authorities: Authority[]; canCreate: boolean; canUpdate: boolean; onSave: (id: string | null, input: AuthorityInput) => void }) {
  const [editing, setEditing] = useState<{ id: string | null; form: typeof blankForm; status: boolean } | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = (k: keyof typeof blankForm, v: string) => setEditing((cur) => (cur ? { ...cur, form: { ...cur.form, [k]: v } } : cur))

  function submit() {
    if (!editing) return
    const f = editing.form
    const e: Record<string, string> = {}
    if (!f.name.trim()) e.name = 'Enter the authority\'s name.'
    const pd = toInt(f.payDay); const rd = toInt(f.retDay)
    if (pd !== null && (Number.isNaN(pd) || pd < 1 || pd > 31)) e.payDay = 'The due day must be from 1 to 31, or empty.'
    if (rd !== null && (Number.isNaN(rd) || rd < 1 || rd > 31)) e.retDay = 'The due day must be from 1 to 31, or empty.'
    setErrors(e); if (Object.keys(e).length) return
    onSave(editing.id, {
      name: f.name.trim(), country_code: f.country.trim() || null, statutory_codes: f.codes.split(',').map((c) => c.trim()).filter(Boolean), payment_due_day: pd, payment_due_month_offset: pd == null ? null : Number(f.payOffset),
      return_frequency: f.freq || null, return_due_day: rd, return_due_month_offset: rd == null ? null : Number(f.retOffset), registration_label: f.regLabel.trim() || null, registration_number: f.regNumber.trim() || null, status: editing.status,
    })
    setEditing(null)
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-[var(--dt-text-muted)]">Authorities, the statutory codes that belong to each, and their due-date rules are entered here. Nothing is pre-filled: your accountant tells you which apply and when they are due.</p>
      {canCreate && !editing && <div><Button onClick={() => { setErrors({}); setEditing({ id: null, form: blankForm, status: true }) }}>Add authority</Button></div>}
      {editing && (
        <Card>
          <CardHeader title={editing.id ? 'Edit authority' : 'Add authority'} />
          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
            <FormField label="Name" required error={errors.name} hint="For example the name of the tax office or fund."><Input value={editing.form.name} onChange={(e) => set('name', e.target.value)} /></FormField>
            <FormField label="Country code" hint="Optional, for example IN."><Input value={editing.form.country} onChange={(e) => set('country', e.target.value)} /></FormField>
            <FormField label="Statutory codes" hint="The codes on payslip deduction lines that belong to this authority, separated by commas. A code can belong to one authority."><Input value={editing.form.codes} onChange={(e) => set('codes', e.target.value)} /></FormField>
            <div />
            <FormField label="Payment due day" error={errors.payDay} hint="Day of the month the payment is due, 1 to 31 (capped to the month's last day). Empty means no due date."><Input inputMode="numeric" value={editing.form.payDay} onChange={(e) => set('payDay', e.target.value)} /></FormField>
            <FormField label="Payment due in" hint="Whether that day falls in the pay month or the month after it."><Select value={editing.form.payOffset} onChange={(e) => set('payOffset', e.target.value)}><option value="0">The pay month</option><option value="1">The next month</option></Select></FormField>
            <FormField label="Return frequency" hint="How often a return is filed."><Select value={editing.form.freq} onChange={(e) => set('freq', e.target.value)}><option value="">Not set</option><option value="monthly">Monthly</option><option value="quarterly">Quarterly</option><option value="annual">Annual</option><option value="none">No return</option></Select></FormField>
            <div />
            <FormField label="Return due day" error={errors.retDay} hint="Day of the month the return is due, 1 to 31, or empty."><Input inputMode="numeric" value={editing.form.retDay} onChange={(e) => set('retDay', e.target.value)} /></FormField>
            <FormField label="Return due in" hint="Whether that day falls in the period's month or the month after."><Select value={editing.form.retOffset} onChange={(e) => set('retOffset', e.target.value)}><option value="0">The same month</option><option value="1">The next month</option></Select></FormField>
            <FormField label="Registration label" hint="For example TAN or PF code. Optional."><Input value={editing.form.regLabel} onChange={(e) => set('regLabel', e.target.value)} /></FormField>
            <FormField label="Registration number" hint="Not secret. Optional."><Input value={editing.form.regNumber} onChange={(e) => set('regNumber', e.target.value)} /></FormField>
          </div>
          <div className="flex gap-2 px-5 pb-5"><Button onClick={submit}>Save authority</Button><Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button></div>
        </Card>
      )}
      {authorities.length === 0 ? <EmptyPanel title="Add your first authority in Rules. Your accountant tells you which apply." />
        : <Card><CardHeader title="Authorities" />
          <div className="overflow-x-auto p-5"><table className="w-full text-sm" aria-label="Authorities">
            <thead><tr className="text-left text-[var(--dt-text-muted)]"><th className="py-1">Name</th><th className="py-1">Codes</th><th className="py-1">Rules</th><th className="py-1">Registration</th><th className="py-1">Status</th><th className="py-1">Actions</th></tr></thead>
            <tbody>{authorities.map((a) => (
              <tr key={a.authority_id} className="align-top">
                <td className="py-2">{a.name}</td><td className="py-2">{a.statutory_codes.join(', ') || '—'}</td><td className="py-2">{ruleText(a)}</td>
                <td className="py-2">{a.registration_number ? `${a.registration_label ?? 'Registration'}: ${a.registration_number}` : '—'}</td>
                <td className="py-2"><Badge tone={a.status ? 'success' : 'neutral'}>{a.status ? 'Active' : 'Inactive'}</Badge></td>
                <td className="py-2">{canUpdate ? <span className="flex gap-1">
                  <Button size="sm" variant="secondary" aria-label={`Edit ${a.name}`} onClick={() => { setErrors({}); setEditing({ id: a.authority_id, form: formOf(a), status: a.status }) }}>Edit</Button>
                  <Button size="sm" variant="secondary" aria-label={`${a.status ? 'Deactivate' : 'Activate'} ${a.name}`} onClick={() => onSave(a.authority_id, { ...({ name: a.name, country_code: a.country_code, statutory_codes: a.statutory_codes, payment_due_day: a.payment_due_day, payment_due_month_offset: a.payment_due_month_offset, return_frequency: a.return_frequency, return_due_day: a.return_due_day, return_due_month_offset: a.return_due_month_offset, registration_label: a.registration_label, registration_number: a.registration_number }), status: !a.status })}>{a.status ? 'Deactivate' : 'Activate'}</Button></span>
                  : <span className="text-xs text-[var(--dt-text-muted)]">Read only</span>}</td>
              </tr>))}</tbody>
          </table></div></Card>}
    </div>
  )
}
