import type { DeclarationPdfInput } from './DeclarationDocument'

/** Loads the PDF engine only when a declaration is downloaded (two fixed module paths, nothing data-driven), as render-payslip-pdf does. */
export async function renderDeclarationPdf(input: DeclarationPdfInput): Promise<Blob> {
  const [{ pdf }, mod] = await Promise.all([import('@react-pdf/renderer'), import('./DeclarationDocument')])
  return pdf(mod.DeclarationDocument(input)).toBlob()
}

export function saveBlob(fileName: string, blob: Blob): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
