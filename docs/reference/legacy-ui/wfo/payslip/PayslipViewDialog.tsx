import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { getPayslipDocument, payrollMessage } from '../services/wfo-payroll.service'
import type { PayslipDocumentData } from './payslip-document'
import { PayslipOnScreen } from './PayslipOnScreen'
import { useOrganizationLogo } from './use-organization-logo'
import './payslip.css'

/** The published payslip in a dialog (used from Monthly Payroll). A view, so the server logs nothing. */
export function PayslipViewDialog({ payslipId, onClose }: { payslipId: string; onClose: () => void }) {
  const [doc, setDoc] = useState<PayslipDocumentData | null>(null)
  const [error, setError] = useState('')
  const panel = useRef<HTMLDivElement>(null)
  const orgLogo = useOrganizationLogo()

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    panel.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }
    document.addEventListener('keydown', onKey, true)
    return () => { document.removeEventListener('keydown', onKey, true); opener?.focus?.() }
  }, [onClose])

  useEffect(() => {
    let current = true
    setDoc(null); setError('')
    getPayslipDocument(payslipId, false).then((d) => { if (current) setDoc(d) }).catch((err) => { if (current) setError(payrollMessage(err, 'Could not load the payslip.')) })
    return () => { current = false }
  }, [payslipId])

  return (
    <div className="ps-dialog-wrap">
      <button type="button" className="ps-scrim" aria-label="Close" onClick={onClose} />
      <div ref={panel} tabIndex={-1} className="ps-dialog wide" role="dialog" aria-modal="true" aria-label="Payslip">
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}><button type="button" className="button ghost" aria-label="Close payslip" onClick={onClose}><X size={16} /></button></div>
        {error ? <p role="alert" className="ps-error">{error}</p> : doc ? <PayslipOnScreen doc={doc} orgLogo={orgLogo} /> : <p role="status">Loading payslip…</p>}
      </div>
    </div>
  )
}
