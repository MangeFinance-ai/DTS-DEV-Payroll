import type { TaxStatement } from '../services/wfo-tax-forms.service'

/** Loads the PDF engine only when a form is generated (fixed module paths, nothing data-driven), as render-payslip-pdf does. */
export async function renderTaxStatementPdf(statement: TaxStatement, part: 'A' | 'B' = 'B'): Promise<Blob> {
  const { pdf } = await import('@react-pdf/renderer')
  if (part === 'A') {
    const mod = await import('./Form16PartADocument')
    return pdf(mod.Form16PartADocument({ statement })).toBlob()
  }
  const mod = await import('./TaxStatementDocument')
  return pdf(mod.TaxStatementDocument({ statement })).toBlob()
}
