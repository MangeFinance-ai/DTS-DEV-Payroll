import { useEffect, useRef, useState } from 'react'
import { getPayslipTemplates, payrollMessage } from '../services/wfo-payroll.service'
import type { PayslipTemplateChoice } from './payslip-document'
import { downloadPayslipPdf } from './payslip-download'
import { useOrganizationLogo } from './use-organization-logo'
import './payslip.css'

/**
 * Download PDF: pick the template (the default is preselected) and download. With no PAYROLL template there is nothing to choose
 * and the PDF is the basic payslip (organization name, logo, currency, earnings, deductions, net pay). With one template the select still shows, so the choice is visible.
 * Escape closes; focus moves in and returns to the opener.
 */
export function PayslipTemplateDialog({ payslipId, employeeName, onClose }: { payslipId: string; employeeName?: string; onClose: () => void }) {
  const [templates, setTemplates] = useState<PayslipTemplateChoice[] | null>(null)
  const [templateId, setTemplateId] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [warning, setWarning] = useState('')
  const orgLogo = useOrganizationLogo()
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    panel.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }
    document.addEventListener('keydown', onKey, true)
    return () => { document.removeEventListener('keydown', onKey, true); opener?.focus?.() }
  }, [onClose])

  useEffect(() => {
    let current = true
    setTemplates(null); setError('')
    getPayslipTemplates(payslipId)
      .then((list) => { if (!current) return; setTemplates(list); setTemplateId((list.find((t) => t.is_default) ?? list[0])?.id ?? '') })
      .catch((err) => { if (current) { setError(payrollMessage(err, 'Could not load the payslip templates.')); setTemplates([]) } })
    return () => { current = false }
  }, [payslipId])

  async function download() {
    setBusy(true); setError('')
    try {
      const result = await downloadPayslipPdf(payslipId, templateId || null, orgLogo)
      // A logo problem is a notice, not a failure: the file was saved. The dialog stays open so the sentence can be read, then Close.
      if (result?.warning) setWarning(result.warning); else onClose()
    } catch (err) { setError(payrollMessage(err, 'Could not download the payslip.')) } finally { setBusy(false) }
  }

  return (
    <div className="ps-dialog-wrap">
      <button type="button" className="ps-scrim" aria-label="Close" onClick={onClose} />
      <div ref={panel} tabIndex={-1} className="ps-dialog" role="dialog" aria-modal="true" aria-label={`Download payslip${employeeName ? ` for ${employeeName}` : ''}`}>
        <h2>Download payslip{employeeName ? ` — ${employeeName}` : ''}</h2>
        {templates === null ? <p role="status">Loading templates…</p> : templates.length > 0 ? (
          <label>Template
            <select value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
              {templates.map((t) => <option key={t.id} value={t.id}>{t.name}{t.is_default ? ' (default)' : ''}</option>)}
            </select>
          </label>
        ) : <p>No payslip template is set up, so the PDF will be the basic payslip: organization name, logo, currency, earnings, deductions and net pay.</p>}
        {warning && <p role="status" className="ps-warning">Downloaded. {warning}</p>}
        {error && <p role="alert" className="ps-error">{error}</p>}
        <div className="ps-actions">
          <button type="button" className="button secondary" onClick={onClose} disabled={busy}>{warning ? 'Close' : 'Cancel'}</button>
          {!warning && <button type="button" className="button primary" onClick={() => void download()} disabled={busy || templates === null}>{busy ? 'Preparing…' : 'Download'}</button>}
        </div>
      </div>
    </div>
  )
}
