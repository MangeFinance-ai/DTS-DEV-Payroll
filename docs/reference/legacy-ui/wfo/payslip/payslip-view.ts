import { amountInWords } from './amount-in-words'
import { formatMoney } from './money'
import type { PayslipDocumentData } from './payslip-document'

/**
 * What the payslip SAYS, decided once, so the on-screen view and the PDF cannot differ. Layout lives in the renderers.
 * The header (company name, address, registration, footer, logo) comes from the template picked at download; the published
 * snapshot does not freeze it. With no template the payslip is the BASIC one: organization name, logo, currency, earnings, deductions and net pay, and nothing that belongs to one country.
 */

export interface PayslipRowPair { earning: { label: string; amount: string } | null; deduction: { label: string; amount: string } | null }

export interface PayslipView {
  variant: 'IN' | 'US' | 'BASIC'
  currency: string
  header: { name: string; address: string[]; registration: string | null }
  logoPath: string | null
  title: string
  summary: { employeeName: string; employeeNumber: string; paidDays: string | null; lopDays: string | null; currency: string | null }
  pairs: PayslipRowPair[]
  grossRow: { earnings: string; deductions: string }
  net: { gross: string; deductions: string; net: string }
  netPayableLine: string
  words: string | null
  footnote: string
  remarks: string | null
  footer: string | null
  donut: { net: number; deductions: number; gross: number }
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** 'YYYY-MM-DD' parts without Date, so a timezone can never move the day. */
function parts(iso: string): { y: string; m: number; d: string } {
  const [y = '', m = '1', d = '1'] = iso.slice(0, 10).split('-')
  return { y, m: Number(m), d }
}
export const monthYear = (iso: string) => `${MONTHS[parts(iso).m - 1] ?? ''}, ${parts(iso).y}`
export const usDate = (iso: string) => `${String(parts(iso).m).padStart(2, '0')}/${parts(iso).d}/${parts(iso).y}`

export function buildPayslipView(doc: PayslipDocumentData, options: { rupeeSign?: boolean } = {}): PayslipView {
  const { snapshot: s, template: t } = doc
  // No template is the default for every organization: a clean basic payslip, never one country's layout guessed from the currency.
  const variant: PayslipView['variant'] = t ? t.variant : 'BASIC'
  const money = (n: number) => {
    const text = formatMoney(n, s.currency)
    return options.rupeeSign === false ? text.replace('₹', 'Rs.') : text
  }
  // An earning prints only when it is non-zero or was entered by hand: an empty component never shows as a 0.00 row.
  // (Deductions are different: Professional Tax prints 0.00 on purpose until its slab is supplied.)
  const earnings = s.earnings.filter((l) => l.amount !== 0 || l.source === 'manual').map((l) => ({ label: l.label, amount: money(l.amount) }))
  const deductions = s.deductions
    .filter((l) => l.show_on_payslip !== false)
    .map((l) => ({ label: l.borne_by === 'employer' ? `${l.label} (employer)` : l.label, amount: money(l.amount) }))
  const rows = Math.max(earnings.length, deductions.length)
  const pairs: PayslipRowPair[] = Array.from({ length: rows }, (_, i) => ({ earning: earnings[i] ?? null, deduction: deductions[i] ?? null }))

  const registration = t?.registration_label && t.registration_value ? `${t.registration_label}: ${t.registration_value}` : null
  const title = variant === 'US'
    ? `Earnings Statement, pay period ${usDate(s.period.start)} to ${usDate(s.period.end)}`
    : variant === 'BASIC' ? `Payslip for ${monthYear(s.period.start)}`
    : `Payslip for the Month of ${monthYear(s.period.start)}`
  const netText = money(s.totals.net)
  return {
    variant,
    currency: s.currency,
    header: { name: t?.issuer_name?.trim() || s.organization_name, address: t?.address_lines ?? [], registration },
    logoPath: t?.logo_path ?? null,
    title,
    summary: {
      employeeName: s.employee.name, employeeNumber: s.employee.number,
      paidDays: variant === 'IN' ? String(s.paid_days) : null, lopDays: variant === 'IN' ? String(s.lop_days) : null,
      currency: variant === 'BASIC' ? s.currency : null,
    },
    pairs,
    grossRow: { earnings: money(s.totals.gross), deductions: money(s.totals.total_deductions) },
    net: { gross: money(s.totals.gross), deductions: money(s.totals.total_deductions), net: netText },
    netPayableLine: `Total Net Payable ${netText}${variant === 'IN' ? ` (${amountInWords(s.totals.net)})` : ''}`,
    words: variant === 'IN' ? amountInWords(s.totals.net) : null,
    footnote: 'Total Net Payable = Gross Earnings - Total Deductions',
    remarks: s.remarks,
    footer: t?.footer_text ?? null,
    donut: { net: s.totals.net, deductions: s.totals.total_deductions, gross: s.totals.gross },
  }
}

/** Deduction types that are taxes or statutory contributions; everything else the employee pays is "other deductions". */
const TAX_TYPES = new Set(['tds', 'pt', 'pf_employee'])

/** Net pay, taxes and statutory, other deductions: three shares of gross (employer-borne lines are not deducted from the employee). */
export function splitDeductions(lines: { type: string; amount: number; borne_by?: 'employee' | 'employer' }[], totalDeductions: number): { taxes: number; other: number } {
  const taxes = lines.filter((l) => l.borne_by !== 'employer' && TAX_TYPES.has(l.type)).reduce((s, l) => s + l.amount, 0)
  const clamped = Math.min(Math.max(taxes, 0), Math.max(totalDeductions, 0))
  return { taxes: clamped, other: Math.max(totalDeductions - clamped, 0) }
}
