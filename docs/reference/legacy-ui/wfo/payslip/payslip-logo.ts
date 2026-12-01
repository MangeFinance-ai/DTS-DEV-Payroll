import { supabase } from '../../../lib/supabase'

/**
 * Which logo a payslip carries, and how it becomes something the screen and the PDF can draw.
 * Order: the template's own logo_path if it has one (an override), else the organization's logo (the one uploaded on the Organization
 * screen, kept in the public `organization-logos` bucket), else nothing, and the PDF draws its chevrons. A logo can never fail a payslip:
 * every problem here ends as `null` and a plain-language warning, never an exception.
 */

export interface OrganizationLogo { path: string | null; updatedAt: string | null }
export interface PayslipLogo { path: string; version: string | null }

const BUCKET = 'organization-logos'
export const LOGO_WARNING = 'The company logo could not be loaded, so the payslip was downloaded without it.'

export function pickPayslipLogo(templatePath: string | null | undefined, org: OrganizationLogo | null | undefined): PayslipLogo | null {
  const template = templatePath?.trim()
  if (template) return { path: template, version: null }
  const own = org?.path?.trim()
  // logo_updated_at changes whenever the file is replaced, so it is the cache-buster: a new upload shows at once, a stale copy never lingers.
  return own ? { path: own, version: org?.updatedAt ?? null } : null
}

export function payslipLogoUrl(logo: PayslipLogo | null): string | null {
  if (!logo) return null
  const base = supabase.storage.from(BUCKET).getPublicUrl(logo.path).data.publicUrl
  if (!logo.version) return base
  return `${base}${base.includes('?') ? '&' : '?'}v=${encodeURIComponent(logo.version)}`
}

function blobToDataUrl(blob: Blob): Promise<string | null> {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null)
    reader.onerror = () => resolve(null)
    reader.readAsDataURL(blob)
  })
}

/** SVG and WebP are drawn to a canvas and returned as PNG, because the PDF engine reads only PNG and JPEG. */
async function rasterToPngDataUrl(blob: Blob): Promise<string | null> {
  const url = URL.createObjectURL(blob)
  try {
    const img = new Image()
    await new Promise<void>((resolve, reject) => { img.onload = () => resolve(); img.onerror = () => reject(new Error('decode')); img.src = url })
    // 40 mm at 300 dpi is about 470 px: draw at least 600 px wide so the PDF stays sharp, and never above 2000 px.
    const w = img.naturalWidth || 600
    const h = img.naturalHeight || 600
    const scale = Math.min(2000 / Math.max(w, h), Math.max(1, 600 / w))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(w * scale))
    canvas.height = Math.max(1, Math.round(h * scale))
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/png')
  } catch {
    return null
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** The logo as a PNG or JPEG data URL for the PDF. `warning` is set only when a logo was expected and could not be used. */
export async function loadPayslipLogoForPdf(logo: PayslipLogo | null): Promise<{ dataUrl: string | null; warning: string | null }> {
  if (!logo) return { dataUrl: null, warning: null }
  const failed = { dataUrl: null, warning: LOGO_WARNING }
  try {
    const url = payslipLogoUrl(logo)
    if (!url) return failed
    const res = await fetch(url)
    if (!res.ok) return failed
    const blob = await res.blob()
    const type = blob.type.toLowerCase()
    const dataUrl = /^image\/(png|jpe?g)$/.test(type) ? await blobToDataUrl(blob)
      : /^image\/(svg\+xml|webp)$/.test(type) ? await rasterToPngDataUrl(blob)
      : null
    return dataUrl ? { dataUrl, warning: null } : failed
  } catch {
    return failed
  }
}
