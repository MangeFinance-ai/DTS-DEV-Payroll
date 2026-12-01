import { getPayslipDocument } from '../services/wfo-payroll.service'
import { LOGO_WARNING, loadPayslipLogoForPdf, pickPayslipLogo, type OrganizationLogo } from './payslip-logo'
import { renderPayslipPdf } from './render-payslip-pdf'

/**
 * Downloads one payslip as a PDF in the chosen template. The database call both authorizes the download (DOWNLOAD privilege,
 * own payslip or payroll access) and logs it with the template used; a refusal throws and nothing is saved.
 * The logo is the template's own if it has one, else the organization's, else the PDF draws its chevrons. A logo that cannot be read
 * or decoded never stops the download: the payslip is saved without it and the returned `warning` says so.
 */
export async function downloadPayslipPdf(payslipId: string, templateId: string | null, orgLogo: OrganizationLogo | null = null): Promise<{ warning: string | null }> {
  const doc = await getPayslipDocument(payslipId, true, templateId)
  const chosen = pickPayslipLogo(doc.template?.logo_path ?? null, orgLogo)
  const loaded = await loadPayslipLogoForPdf(chosen)
  let warning = loaded.warning
  let blob: Blob
  try {
    blob = await renderPayslipPdf(doc, loaded.dataUrl)
  } catch (err) {
    if (!loaded.dataUrl) throw err
    // The file looked like an image but the PDF engine could not draw it: try once more without it.
    blob = await renderPayslipPdf(doc, null)
    warning = LOGO_WARNING
  }
  const ym = doc.snapshot.period.start.slice(0, 7)
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `Payslip-${doc.snapshot.employee.number}-${ym}.pdf`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
  return { warning }
}
