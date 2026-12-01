/**
 * The result of wfo.fn_payslip_document, parsed. The on-screen view and the PDF both read this one shape, so they cannot disagree.
 * The snapshot is the payslip frozen at publish time (version 1); the template and year to date come from the database at read time.
 */

export interface SnapshotLine { label: string; type: string; amount: number; source?: 'auto' | 'manual'; borne_by?: 'employee' | 'employer'; show_on_payslip?: boolean }

export interface PayslipSnapshot {
  version: 1
  employee: { id: string; name: string; number: string }
  organization_name: string
  period: { start: string; end: string }
  currency: string
  paid_days: number
  lop_days: number
  earnings: SnapshotLine[]
  deductions: SnapshotLine[]
  totals: { gross: number; total_deductions: number; net: number }
  remarks: string | null
  published_at: string | null
  published_by: string | null
}

export interface PayslipTemplate {
  id: string
  code: string
  name: string
  issuer_name: string | null
  address_lines: string[]
  footer_text: string | null
  logo_path: string | null
  variant: 'IN' | 'US'
  registration_label: string | null
  registration_value: string | null
}

export interface PayslipYtd {
  label: string
  from: string
  to: string
  payslip_count: number
  gross: number
  deductions: number
  tds: number
  net: number
}

export interface PayslipDocumentData {
  payslip_id: string
  run_id: string | null
  access: 'employee' | 'payroll'
  snapshot: PayslipSnapshot
  template: PayslipTemplate | null
  ytd: PayslipYtd
}

export interface PayslipTemplateChoice { id: string; code: string; name: string; is_default: boolean }

function fail(message: string): never { throw new Error(`Payslip document is not usable: ${message}`) }
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const num = (v: unknown, what: string): number => { const n = Number(v); if (v == null || !Number.isFinite(n)) fail(`${what} is not a number`); return n }

function lines(value: unknown, what: string): SnapshotLine[] {
  if (!Array.isArray(value)) fail(`${what} is missing`)
  return value.map((l) => {
    if (!isObj(l) || typeof l.label !== 'string') fail(`a line in ${what} has no label`)
    return {
      label: l.label, type: String(l.type ?? ''), amount: num(l.amount, `${what} amount`),
      borne_by: l.borne_by === 'employer' ? 'employer' : l.borne_by === 'employee' ? 'employee' : undefined,
      show_on_payslip: l.show_on_payslip === false ? false : undefined,
      source: l.source === 'manual' ? 'manual' : l.source === 'auto' ? 'auto' : undefined,
    }
  })
}

export function parsePayslipDocument(json: unknown): PayslipDocumentData {
  if (!isObj(json)) fail('no data returned')
  const snap = json.snapshot
  if (!isObj(snap)) fail('the published snapshot is missing')
  if (snap.version !== 1) fail(`unsupported snapshot version ${String(snap.version)}`)
  if (!isObj(snap.employee) || !isObj(snap.period) || !isObj(snap.totals)) fail('the snapshot is incomplete')
  const ytd = json.ytd
  if (!isObj(ytd)) fail('year to date is missing')
  const t = json.template
  return {
    payslip_id: String(json.payslip_id),
    run_id: json.run_id == null ? null : String(json.run_id),
    access: json.access === 'employee' ? 'employee' : 'payroll',
    snapshot: {
      version: 1,
      employee: { id: String(snap.employee.id), name: String(snap.employee.name), number: String(snap.employee.number) },
      organization_name: String(snap.organization_name ?? ''),
      period: { start: String(snap.period.start), end: String(snap.period.end) },
      currency: String(snap.currency),
      paid_days: num(snap.paid_days, 'paid_days'),
      lop_days: num(snap.lop_days, 'lop_days'),
      earnings: lines(snap.earnings, 'earnings'),
      deductions: lines(snap.deductions, 'deductions'),
      totals: { gross: num(snap.totals.gross, 'gross'), total_deductions: num(snap.totals.total_deductions, 'total_deductions'), net: num(snap.totals.net, 'net') },
      remarks: typeof snap.remarks === 'string' && snap.remarks.trim() ? snap.remarks : null,
      published_at: snap.published_at == null ? null : String(snap.published_at),
      published_by: snap.published_by == null ? null : String(snap.published_by),
    },
    template: isObj(t) ? {
      id: String(t.id), code: String(t.code ?? ''), name: String(t.name ?? ''),
      issuer_name: t.issuer_name == null ? null : String(t.issuer_name),
      address_lines: Array.isArray(t.address_lines) ? t.address_lines.map(String) : [],
      footer_text: t.footer_text == null ? null : String(t.footer_text),
      logo_path: t.logo_path == null ? null : String(t.logo_path),
      variant: t.variant === 'US' ? 'US' : 'IN',
      registration_label: t.registration_label == null ? null : String(t.registration_label),
      registration_value: t.registration_value == null ? null : String(t.registration_value),
    } : null,
    ytd: {
      label: String(ytd.label), from: String(ytd.from), to: String(ytd.to), payslip_count: num(ytd.payslip_count, 'payslip_count'),
      gross: num(ytd.gross, 'ytd gross'), deductions: num(ytd.deductions, 'ytd deductions'), tds: num(ytd.tds, 'ytd tds'), net: num(ytd.net, 'ytd net'),
    },
  }
}
