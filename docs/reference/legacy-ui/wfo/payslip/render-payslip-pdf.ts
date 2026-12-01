import type { PayslipDocumentData } from './payslip-document'
import { fontsAvailable } from './payslip-fonts'
import { buildPayslipView } from './payslip-view'

/**
 * The only place the PDF engine is loaded: import() of two FIXED module paths (nothing data-driven, CLAUDE.md rule 5), so
 * @react-pdf stays out of the main bundle until a payslip is downloaded. The Noto Sans files (for the rupee sign) are looked up
 * in ./assets; when they are absent the document falls back to Helvetica and 'Rs.' and says so through `fontsAvailable`.
 */
export async function renderPayslipPdf(doc: PayslipDocumentData, logoDataUrl: string | null): Promise<Blob> {
  const [{ pdf }, mod] = await Promise.all([import('@react-pdf/renderer'), import('./PayslipDocument')])
  const view = buildPayslipView(doc, { rupeeSign: fontsAvailable })
  // Called as a function, not mounted: the engine wants the <Document> element itself.
  return pdf(mod.PayslipDocument({ view, logo: logoDataUrl })).toBlob()
}
