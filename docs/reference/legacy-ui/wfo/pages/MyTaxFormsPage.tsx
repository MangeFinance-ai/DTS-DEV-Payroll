import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Download, FileText, Paperclip, Send } from 'lucide-react'
import { useAuth } from '../../auth/context/AuthContext'
import { WfoLayout, WfoPageHeader } from '../components/WfoLayout'
import { EmptyPanel, ErrorPanel, LoadingRows, fmtDate } from '../components/wfo-ui'
import { useOrgScopedResource } from '../lib/useOrgScopedResource'
import {
  DECLARATIONS, allProblems, cleanAnswers, displayValue, hasAnyAnswer, section80cTotal, stepProblems, w4DependentsTotal,
  type Answers, type DeclarationDefinition, type DeclarationField,
} from '../tax-forms/declaration-forms'
import { renderDeclarationPdf, saveBlob } from '../tax-forms/render-declaration-pdf'
import {
  DECLARATION_FOR, FORM_DESCRIPTION, FORM_LABEL, STATUS_LABEL, addMyProof, getMyTaxForms, getTaxFormDetail, isDeclaration, openTaxFormFile,
  recentTaxYears, removeMyProof, saveMyDeclaration, submitMyDeclaration, taxFormMessage, taxYearLabel,
  type MyTaxForms, type TaxCountry, type TaxFormProof, type TaxFormRow,
} from '../services/wfo-tax-forms.service'
import '../tax-forms/tax-forms.css'

const INTERFACE_CODE = 'WFO_MY_TAX_FORMS'

interface Editing { year: string; def: DeclarationDefinition; form: TaxFormRow | null; answers: Answers; step: number; proofs: TaxFormProof[] }

/**
 * Workforce > My Workspace > My tax forms (WFO_MY_TAX_FORMS). One card per tax year: the forms payroll has ISSUED to me (Form 16 or W-2), and my
 * own declaration (Form 12BB or W-4), which I fill in step by step, save, attach proofs to and submit. The list and every change are
 * database functions that only ever touch my own rows (fn_wfo_my_tax_forms and the save, submit and proof functions); payroll never sees a
 * draft I have not submitted. Buttons are hidden without UPDATE or DOWNLOAD as a courtesy; the server enforces both.
 */
export function MyTaxFormsPage() {
  const { hasPrivilege, activeOrganizationId } = useAuth()
  const [tick, setTick] = useState(0)
  const mine = useOrgScopedResource(getMyTaxForms, [tick])
  const [editing, setEditing] = useState<Editing | null>(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const canUpdate = hasPrivilege(INTERFACE_CODE, 'UPDATE')
  const canDownload = hasPrivilege(INTERFACE_CODE, 'DOWNLOAD')
  const reload = () => setTick((t) => t + 1)

  // An organization switch closes the form being edited.
  useEffect(() => { setEditing(null) }, [activeOrganizationId])

  const data = mine.data
  const country = data?.country ?? null

  async function startEditing(year: string, form: TaxFormRow | null) {
    if (!country) return
    setError(''); setNotice('')
    const def = DECLARATIONS[DECLARATION_FOR[country]]
    let proofs: TaxFormProof[] = []
    if (form) {
      try { proofs = (await getTaxFormDetail(form.tax_form_id)).proofs } catch (err) { setError(taxFormMessage(err, 'Your declaration could not be opened.')); return }
    }
    setEditing({ year, def, form, answers: (form?.answers as Answers | null) ?? {}, step: 0, proofs })
  }

  async function downloadDeclaration(form: TaxFormRow) {
    if (!country || !data?.employee) return
    setError('')
    try {
      const def = DECLARATIONS[DECLARATION_FOR[country]]
      const detail = await getTaxFormDetail(form.tax_form_id)
      const blob = await renderDeclarationPdf({
        def, answers: (detail.answers as Answers | null) ?? {}, employeeName: data.employee.employee_name, employeeNumber: data.employee.employee_number,
        panLast4: data.employee.pan_last4, yearLabel: taxYearLabel(country, form.tax_year), statusLabel: STATUS_LABEL[form.status], version: form.version,
        proofs: detail.proofs, printedAt: new Date().toLocaleString(),
      })
      saveBlob(`${FORM_LABEL[def.code].replace(/\s+/g, '-')}-${form.tax_year}.pdf`, blob)
    } catch (err) { setError(taxFormMessage(err, 'The PDF could not be made.')) }
  }

  const openIssued = (form: TaxFormRow) => { setError(''); openTaxFormFile('form', form.tax_form_id).then(reload).catch((err) => setError(taxFormMessage(err, 'The form could not be opened.'))) }

  return <WfoLayout>
    <WfoPageHeader breadcrumb={{ module: 'My Workspace' }} title={editing ? editing.def.title : 'My tax forms'}
      description={editing ? editing.def.subtitle : 'Forms your employer issues to you, and the declarations you send to payroll.'} />
    <section className="wfo-content">
      {notice && <p role="status" className="tf-notice">{notice}</p>}
      {error && <p role="alert" className="wfo-field-error">{error}</p>}
      {mine.isLoading && !data ? <LoadingRows label="Loading your tax forms" />
        : mine.error ? <ErrorPanel error={mine.error} fallback="Your tax forms could not be loaded." onRetry={mine.reload} />
          : !data ? null
            : !country ? <EmptyPanel title="Tax forms are not set up">Your organization's country must be India or the United States. Ask payroll.</EmptyPanel>
              : editing ? <DeclarationWizard editing={editing} country={country} data={data} organizationId={activeOrganizationId} canUpdate={canUpdate}
                  onChange={setEditing} onClose={(message) => { setEditing(null); if (message) setNotice(message); reload() }} />
                : <YearCards data={data} country={country} canUpdate={canUpdate} canDownload={canDownload}
                    onStart={(year, form) => void startEditing(year, form)} onDownloadDeclaration={(f) => void downloadDeclaration(f)} onOpenIssued={openIssued} />}
    </section>
  </WfoLayout>
}

function YearCards({ data, country, canUpdate, canDownload, onStart, onDownloadDeclaration, onOpenIssued }: {
  data: MyTaxForms; country: TaxCountry; canUpdate: boolean; canDownload: boolean
  onStart: (year: string, form: TaxFormRow | null) => void; onDownloadDeclaration: (f: TaxFormRow) => void; onOpenIssued: (f: TaxFormRow) => void
}) {
  const declarationCode = DECLARATION_FOR[country]
  const years = useMemo(() => [...new Set([...recentTaxYears(country).slice(0, 2), ...data.forms.map((f) => f.tax_year)])].sort().reverse(), [country, data.forms])
  return <div className="tf-years">
    {years.map((year) => {
      const declaration = data.forms.find((f) => f.tax_year === year && f.form_code === declarationCode) ?? null
      const issued = data.forms.filter((f) => f.tax_year === year && !isDeclaration(f.form_code) && f.status === 'issued')
      const todo = canUpdate && (!declaration || declaration.status === 'draft' || declaration.status === 'returned') && year === recentTaxYears(country)[0]
      return <article key={year} className="tf-card" aria-label={taxYearLabel(country, year)}>
        <header className="tf-card-head">
          <h2>{taxYearLabel(country, year)}</h2>
          {declaration?.status === 'returned' ? <span className="tf-chip warn">Returned to you</span> : todo ? <span className="tf-chip warn">1 thing to do</span> : null}
        </header>
        <div className="tf-row">
          <span className="tf-doc" aria-hidden="true"><FileText size={18} /></span>
          <div className="tf-row-text">
            <b>{FORM_LABEL[declarationCode]} · {FORM_DESCRIPTION[declarationCode]}</b>
            <small>{!declaration ? 'Not started. Payroll uses it to work out the tax deducted each month.'
              : declaration.status === 'returned' ? `Returned by payroll: ${declaration.return_reason ?? ''}`
                : declaration.status === 'submitted' ? `Submitted ${fmtDate(declaration.submitted_at)}. Payroll is checking it.`
                  : declaration.status === 'approved' ? `Approved by payroll ${fmtDate(declaration.decided_at)}.`
                    : `Draft saved ${fmtDate(declaration.updated_at)}. Payroll sees nothing until you submit.`}</small>
          </div>
          {declaration && <span className={`tf-chip ${declaration.status === 'approved' ? 'ok' : declaration.status === 'returned' ? 'warn' : ''}`}>{STATUS_LABEL[declaration.status]}{declaration.version > 1 ? ` · v${declaration.version}` : ''}</span>}
          <span className="tf-row-actions">
            {declaration && <button type="button" className="button secondary small" onClick={() => onDownloadDeclaration(declaration)}><Download size={14} aria-hidden="true" /> PDF</button>}
            {canUpdate && declaration?.status !== 'submitted' && (!declaration ? year === recentTaxYears(country)[0] || year === recentTaxYears(country)[1] : true) && (
              <button type="button" className="button primary small" onClick={() => onStart(year, declaration)}>
                {!declaration ? 'Start' : declaration.status === 'approved' ? 'Change' : 'Continue'}
              </button>
            )}
          </span>
        </div>
        {issued.length === 0
          ? <div className="tf-row muted"><span className="tf-doc" aria-hidden="true"><FileText size={18} /></span><div className="tf-row-text"><b>{country === 'IN' ? 'Form 16' : 'W-2'}</b><small>Not issued yet. Payroll issues it after the year ends{country === 'IN' ? ', by 15 June' : ', by 31 January'}.</small></div></div>
          : issued.map((f) => (
            <div key={f.tax_form_id} className="tf-row">
              <span className="tf-doc" aria-hidden="true"><FileText size={18} /></span>
              <div className="tf-row-text"><b>{FORM_LABEL[f.form_code]} · {FORM_DESCRIPTION[f.form_code]}</b><small>Issued {fmtDate(f.issued_at)}{f.version > 1 ? ` · corrected version ${f.version}` : ''}</small></div>
              <span className="tf-chip ok">Issued</span>
              {canDownload && <span className="tf-row-actions"><button type="button" className="button secondary small" aria-label={`Download ${FORM_LABEL[f.form_code]} ${f.tax_year}`} onClick={() => onOpenIssued(f)}><Download size={14} aria-hidden="true" /> Download</button></span>}
            </div>
          ))}
      </article>
    })}
    <p className="tf-note">Only you and payroll can see these forms. Your manager cannot. Every download is recorded.</p>
  </div>
}

function DeclarationWizard({ editing, country, data, organizationId, canUpdate, onChange, onClose }: {
  editing: Editing; country: TaxCountry; data: MyTaxForms; organizationId: number | null; canUpdate: boolean
  onChange: (next: Editing) => void; onClose: (message?: string) => void
}) {
  const { def, answers, step } = editing
  const reviewIndex = def.steps.length
  const current = step < reviewIndex ? def.steps[step] : null
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [shown, setShown] = useState<Record<string, string>>({})
  const readOnly = !canUpdate || editing.form?.status === 'submitted'
  const money = (n: number) => new Intl.NumberFormat(def.currency === 'INR' ? 'en-IN' : 'en-US', { style: 'currency', currency: def.currency }).format(n)

  const set = (stepKey: string, field: string, value: unknown) =>
    onChange({ ...editing, answers: { ...answers, [stepKey]: { ...(answers[stepKey] ?? {}), [field]: value } } })

  async function save(): Promise<TaxFormRow | null> {
    setBusy(true); setError('')
    try {
      const row = await saveMyDeclaration(def.code, editing.year, cleanAnswers(def, answers))
      onChange({ ...editing, form: row, answers: (row.answers as Answers | null) ?? answers })
      return row
    } catch (err) { setError(taxFormMessage(err, 'Your declaration could not be saved.')); return null } finally { setBusy(false) }
  }

  function go(to: number) {
    if (current && to > step) {
      const problems = stepProblems(current, answers)
      setShown(problems)
      if (Object.keys(problems).length) return
    }
    setShown({}); setError('')
    onChange({ ...editing, step: Math.max(0, Math.min(reviewIndex, to)) })
  }

  async function submit() {
    const problems = allProblems(def, answers)
    const first = def.steps.findIndex((s) => problems[s.key])
    if (first >= 0) { onChange({ ...editing, step: first }); setShown(problems[def.steps[first].key]); return }
    if (!hasAnyAnswer(def, answers)) { setError('Fill in at least one part before submitting.'); return }
    const row = await save()
    if (!row) return
    setBusy(true)
    try { await submitMyDeclaration(row.tax_form_id); onClose(`${FORM_LABEL[def.code]} submitted to payroll.`) }
    catch (err) { setError(taxFormMessage(err, 'Your declaration could not be submitted.')) } finally { setBusy(false) }
  }

  async function attach(section: string, file: File | undefined) {
    if (!file || organizationId == null || !data.employee) return
    const row = editing.form ?? await save()
    if (!row) return
    setBusy(true); setError('')
    try {
      const proof = await addMyProof({ organizationId, employeeId: data.employee.employee_id, taxFormId: row.tax_form_id, section, file })
      onChange({ ...editing, form: row, proofs: [...editing.proofs, proof] })
    } catch (err) { setError(taxFormMessage(err, err instanceof Error ? err.message : 'The proof could not be added.')) } finally { setBusy(false) }
  }

  async function detach(proof: TaxFormProof) {
    setBusy(true); setError('')
    try { await removeMyProof(proof.attachment_id); onChange({ ...editing, proofs: editing.proofs.filter((p) => p.attachment_id !== proof.attachment_id) }) }
    catch (err) { setError(taxFormMessage(err, 'The proof could not be removed.')) } finally { setBusy(false) }
  }

  const field = (stepKey: string, f: DeclarationField) => {
    const value = answers[stepKey]?.[f.key]
    const id = `tf-${stepKey}-${f.key}`
    const problem = shown[f.key]
    const common = { id, disabled: readOnly || busy, 'aria-invalid': problem ? true : undefined, 'aria-describedby': problem ? `${id}-error` : f.help ? `${id}-help` : undefined }
    return <div key={f.key} className={`tf-field${f.wide || f.kind === 'longtext' ? ' wide' : ''}${f.kind === 'checkbox' ? ' check' : ''}`}>
      {f.kind === 'checkbox'
        ? <><input type="checkbox" {...common} checked={value === true} onChange={(e) => set(stepKey, f.key, e.target.checked)} /><label htmlFor={id}>{f.label}</label></>
        : <>
          <label htmlFor={id}>{f.label}</label>
          {f.kind === 'select'
            ? <select {...common} value={String(value ?? '')} onChange={(e) => set(stepKey, f.key, e.target.value)}>
              <option value="">Choose…</option>
              {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            : f.kind === 'longtext'
              ? <textarea {...common} rows={2} value={String(value ?? '')} onChange={(e) => set(stepKey, f.key, e.target.value)} />
              : <input {...common} inputMode={f.kind === 'money' ? 'decimal' : f.kind === 'number' ? 'numeric' : undefined}
                  type={f.kind === 'money' || f.kind === 'number' ? 'number' : 'text'} min={f.kind === 'money' || f.kind === 'number' ? 0 : undefined}
                  step={f.kind === 'money' ? '0.01' : f.kind === 'number' ? '1' : undefined} maxLength={f.kind === 'pan' ? 10 : 120}
                  value={String(value ?? '')} onChange={(e) => set(stepKey, f.key, f.kind === 'pan' ? e.target.value.toUpperCase() : e.target.value)} />}
        </>}
      {f.help && !problem && <small id={`${id}-help`}>{f.help}</small>}
      {problem && <small id={`${id}-error`} className="tf-error">{problem}</small>}
    </div>
  }

  return <div className="tf-wizard">
    <ol className="tf-steps" aria-label="Steps">
      {[...def.steps.map((s) => s.title), 'Review and submit'].map((title, i) => (
        <li key={title} className={i < step ? 'done' : i === step ? 'current' : ''} aria-current={i === step ? 'step' : undefined}>
          <button type="button" onClick={() => go(i)} disabled={busy || (i > step && !readOnly && Object.keys(current ? stepProblems(current, answers) : {}).length > 0)}>
            <i>{i < step ? '✓' : i + 1}</i>{title}
          </button>
        </li>
      ))}
    </ol>
    {editing.form?.status === 'returned' && <p className="tf-returned" role="note"><b>Returned by payroll:</b> {editing.form.return_reason}</p>}
    {editing.form?.status === 'approved' && !readOnly && <p className="tf-returned" role="note">This declaration is approved. Saving a change sends it back to draft, and payroll approves it again after you submit.</p>}
    {readOnly && <p className="tf-returned" role="note">{canUpdate ? 'This declaration is with payroll. You can change it after they approve or return it.' : 'You can view this declaration but not change it.'}</p>}

    <section className="tf-card">
      {current ? <>
        <h2>Step {step + 1} of {reviewIndex + 1} · {current.title}</h2>
        <p className="tf-muted">{current.intro}</p>
        <div className="tf-fields">{current.fields.map((f) => field(current.key, f))}</div>
        {current.key === 'deductions' && def.code === 'IN_FORM12BB' && (() => { const t = section80cTotal(answers); return <p className="tf-muted">80C items together: {money(t.declared)}{t.declared > 150000 ? ` (at most ${money(150000)} counts under the old regime)` : ''}.</p> })()}
        {current.key === 'dependents' && def.code === 'US_W4' && <p className="tf-muted">Step 3 total: {money(w4DependentsTotal(answers))}.</p>}
        {current.proofSection && (
          <div className="tf-proofs">
            <b>Proofs{current.proofHint ? `: ${current.proofHint}` : ''}</b>
            {editing.proofs.filter((p) => p.section === current.proofSection).map((p) => (
              <div key={p.attachment_id} className="tf-proof"><Paperclip size={14} aria-hidden="true" /><span>{p.file_name}</span>
                <button type="button" className="button secondary small" onClick={() => openTaxFormFile('proof', p.attachment_id).catch((err) => setError(taxFormMessage(err, 'The proof could not be opened.')))}>Open</button>
                {!readOnly && <button type="button" className="button secondary small" aria-label={`Remove ${p.file_name}`} disabled={busy} onClick={() => void detach(p)}>Remove</button>}
              </div>
            ))}
            {!readOnly && <label className="tf-upload"><Paperclip size={14} aria-hidden="true" /> Attach a PDF, PNG or JPEG (10 MB at most)
              <input type="file" className="sr-only" accept="application/pdf,image/png,image/jpeg" aria-label={`Attach a proof for ${current.title}`} disabled={busy}
                onChange={(e) => { void attach(current.proofSection!, e.target.files?.[0]); e.target.value = '' }} /></label>}
          </div>
        )}
      </> : <>
        <h2>Review and submit</h2>
        <p className="tf-muted">{taxYearLabel(country, editing.year)}. Check what you declared. After you submit, payroll approves it or returns it with a reason.</p>
        {def.steps.map((s) => (
          <div key={s.key} className="tf-review">
            <h3>{s.title}</h3>
            <dl>{s.fields.map((f) => <div key={f.key}><dt>{f.label}</dt><dd>{displayValue(f, answers[s.key]?.[f.key], money)}</dd></div>)}</dl>
            {s.proofSection && <p className="tf-muted">Proofs: {editing.proofs.filter((p) => p.section === s.proofSection).map((p) => p.file_name).join(', ') || 'none'}</p>}
          </div>
        ))}
      </>}
      {error && <p role="alert" className="wfo-field-error">{error}</p>}
    </section>

    <div className="tf-nav">
      {step > 0 ? <button type="button" className="button secondary" disabled={busy} onClick={() => go(step - 1)}><ArrowLeft size={15} aria-hidden="true" /> Previous: {def.steps[step - 1].title}</button>
        : <button type="button" className="button secondary" disabled={busy} onClick={() => onClose()}><ArrowLeft size={15} aria-hidden="true" /> Back to my tax forms</button>}
      <span className="tf-nav-right">
        {!readOnly && <button type="button" className="button secondary" disabled={busy} onClick={() => void save().then((row) => { if (row) setError('') })}>{busy ? 'Saving…' : 'Save draft'}</button>}
        {current ? <button type="button" className="button primary" disabled={busy} onClick={() => go(step + 1)}>Next: {step + 1 < reviewIndex ? def.steps[step + 1].title : 'Review'} <ArrowRight size={15} aria-hidden="true" /></button>
          : !readOnly && <button type="button" className="button primary" disabled={busy} onClick={() => void submit()}><Send size={15} aria-hidden="true" /> Submit to payroll</button>}
      </span>
    </div>
  </div>
}
