import type { DeclarationCode } from '../services/wfo-tax-forms.service'

/**
 * The two declarations an employee fills in, as data: steps, fields, and where a proof can be attached.
 * Answers are stored as { [stepKey]: { [fieldKey]: value } } in wfo_tax_form.answers (jsonb, at most 20,000 characters).
 * These checks run in the browser to help the person; the database stores what is declared and payroll approves or returns it.
 *
 * ⚠️ Section names and limits follow the Income-tax Rules (Form 12BB) and the IRS Form W-4 as generally known. Confirm the wording with
 *    your CA and CPA before relying on it; nothing here computes tax.
 */

export type FieldKind = 'money' | 'number' | 'text' | 'longtext' | 'select' | 'checkbox' | 'pan'

export interface DeclarationField {
  key: string
  label: string
  kind: FieldKind
  help?: string
  options?: { value: string; label: string }[]
  /** Required always, or only when another answer in the same step makes it so. */
  required?: boolean | ((step: Record<string, unknown>) => boolean)
  wide?: boolean
}

export interface DeclarationStep {
  key: string
  title: string
  intro: string
  fields: DeclarationField[]
  /** Proofs can be attached to this step under this section name. */
  proofSection?: string
  proofHint?: string
}

export interface DeclarationDefinition {
  code: DeclarationCode
  title: string
  subtitle: string
  currency: 'INR' | 'USD'
  steps: DeclarationStep[]
}

const num = (v: unknown) => (typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN)
const positive = (v: unknown) => Number.isFinite(num(v)) && num(v) > 0

export const FORM_12BB: DeclarationDefinition = {
  code: 'IN_FORM12BB',
  title: 'Form 12BB declaration',
  subtitle: 'Tell payroll about rent, travel, home loan and deductions, so the tax deducted from your salary each month is right.',
  currency: 'INR',
  steps: [
    {
      key: 'rent', title: 'House rent', intro: 'House rent allowance (HRA). Leave the amount empty if you do not pay rent.',
      proofSection: 'rent', proofHint: 'Rent receipts or the rent agreement',
      fields: [
        { key: 'annual_rent', label: 'Rent paid this year (₹)', kind: 'money', help: 'The total for the financial year.' },
        { key: 'landlord_name', label: 'Landlord name', kind: 'text', required: (s) => positive(s.annual_rent) },
        { key: 'landlord_address', label: 'Rented house address', kind: 'longtext', wide: true, required: (s) => positive(s.annual_rent) },
        { key: 'landlord_pan', label: 'Landlord PAN', kind: 'pan', help: 'Needed when the rent is more than ₹1,00,000 a year.', required: (s) => num(s.annual_rent) > 100000 },
      ],
    },
    {
      key: 'travel', title: 'Leave travel', intro: 'Leave travel concession or assistance (LTA) for travel within India.',
      proofSection: 'travel', proofHint: 'Tickets or boarding passes',
      fields: [
        { key: 'amount', label: 'Amount claimed (₹)', kind: 'money' },
        { key: 'journey', label: 'Journey (from, to, dates, who travelled)', kind: 'longtext', wide: true, required: (s) => positive(s.amount) },
      ],
    },
    {
      key: 'home_loan', title: 'Home loan', intro: 'Interest on a loan for your house (section 24).',
      proofSection: 'home_loan', proofHint: 'The lender\'s interest certificate',
      fields: [
        { key: 'interest', label: 'Interest paid this year (₹)', kind: 'money', help: 'From your lender\'s interest certificate.' },
        { key: 'occupancy', label: 'Is the house self-occupied?', kind: 'select', options: [{ value: 'self', label: 'Yes, self-occupied' }, { value: 'let_out', label: 'No, let out' }], required: (s) => positive(s.interest) },
        { key: 'lender_name', label: 'Lender name', kind: 'text', required: (s) => positive(s.interest) },
        { key: 'lender_pan', label: 'Lender PAN (if a person or not a bank)', kind: 'pan' },
        { key: 'lender_address', label: 'Lender address', kind: 'longtext', wide: true, required: (s) => positive(s.interest) },
      ],
    },
    {
      key: 'deductions', title: 'Deductions (80C, 80D…)', intro: 'Investments and payments that reduce taxable income. Only what you have paid or will pay this year.',
      proofSection: 'deductions', proofHint: 'Receipts and statements',
      fields: [
        { key: 's80c_epf_ppf', label: '80C: PPF and voluntary PF (₹)', kind: 'money' },
        { key: 's80c_life_insurance', label: '80C: life insurance premium (₹)', kind: 'money' },
        { key: 's80c_elss', label: '80C: ELSS mutual funds (₹)', kind: 'money' },
        { key: 's80c_tuition', label: '80C: children\'s tuition fees (₹)', kind: 'money' },
        { key: 's80c_home_principal', label: '80C: home loan principal (₹)', kind: 'money' },
        { key: 's80c_other', label: '80C: other (NSC, tax-saver deposit, SSY) (₹)', kind: 'money' },
        { key: 's80ccd_1b', label: '80CCD(1B): NPS, your own contribution (₹)', kind: 'money' },
        { key: 's80d', label: '80D: health insurance premium (₹)', kind: 'money' },
        { key: 's80e', label: '80E: education loan interest (₹)', kind: 'money' },
        { key: 's80g', label: '80G: donations (₹)', kind: 'money' },
        { key: 'other_details', label: 'Anything else payroll should know', kind: 'longtext', wide: true },
      ],
    },
  ],
}

export const FORM_W4: DeclarationDefinition = {
  code: 'US_W4',
  title: 'Form W-4',
  subtitle: 'Tell payroll how much federal income tax to withhold from your pay.',
  currency: 'USD',
  steps: [
    {
      key: 'personal', title: 'Filing status', intro: 'Step 1. Your Social Security number is written on the printed form; it is not stored here.',
      fields: [
        { key: 'filing_status', label: 'Filing status', kind: 'select', required: true, options: [
          { value: 'single', label: 'Single or married filing separately' },
          { value: 'married_jointly', label: 'Married filing jointly (or qualifying surviving spouse)' },
          { value: 'head_of_household', label: 'Head of household' },
        ] },
        { key: 'address', label: 'Home address', kind: 'longtext', wide: true, required: true },
      ],
    },
    {
      key: 'jobs', title: 'Multiple jobs', intro: 'Step 2. Only if you hold more than one job at a time, or are married filing jointly and your spouse also works.',
      fields: [
        { key: 'two_jobs', label: 'There are only two jobs in total, and they pay about the same', kind: 'checkbox' },
      ],
    },
    {
      key: 'dependents', title: 'Dependents', intro: 'Step 3. Only if your income will be $200,000 or less ($400,000 or less if married filing jointly).',
      fields: [
        { key: 'children_under_17', label: 'Qualifying children under 17', kind: 'number', help: 'Each is $2,000.' },
        { key: 'other_dependents', label: 'Other dependents', kind: 'number', help: 'Each is $500.' },
      ],
    },
    {
      key: 'adjustments', title: 'Other adjustments', intro: 'Step 4, optional.',
      fields: [
        { key: 'other_income', label: '4(a) Other income, not from jobs, for the year ($)', kind: 'money' },
        { key: 'deductions', label: '4(b) Deductions beyond the standard deduction ($)', kind: 'money' },
        { key: 'extra_withholding', label: '4(c) Extra withholding each pay period ($)', kind: 'money' },
        { key: 'exempt', label: 'I claim exemption from withholding', kind: 'checkbox', help: 'Only if you had no tax liability last year and expect none this year.' },
      ],
    },
  ],
}

export const DECLARATIONS: Record<DeclarationCode, DeclarationDefinition> = { IN_FORM12BB: FORM_12BB, US_W4: FORM_W4 }

export type Answers = Record<string, Record<string, unknown>>

const PAN = /^[A-Z]{5}[0-9]{4}[A-Z]$/

/** Problems in one step, by field key. An empty object means the step is fine. */
export function stepProblems(step: DeclarationStep, answers: Answers): Record<string, string> {
  const values = answers[step.key] ?? {}
  const problems: Record<string, string> = {}
  for (const f of step.fields) {
    const v = values[f.key]
    const empty = v === undefined || v === null || v === '' || v === false
    const required = typeof f.required === 'function' ? f.required(values) : Boolean(f.required)
    if (required && empty && f.kind !== 'checkbox') { problems[f.key] = `${f.label.replace(/ \(.*\)$/, '')} is needed.`; continue }
    if (empty) continue
    if (f.kind === 'money' && !(Number.isFinite(num(v)) && num(v) >= 0 && num(v) <= 1e9)) problems[f.key] = 'Enter an amount of 0 or more.'
    if (f.kind === 'number' && !(Number.isInteger(num(v)) && num(v) >= 0 && num(v) <= 50)) problems[f.key] = 'Enter a whole number from 0 to 50.'
    if (f.kind === 'pan' && !PAN.test(String(v).toUpperCase())) problems[f.key] = 'A PAN is 5 letters, 4 digits and 1 letter, like ABCDE1234F.'
    if ((f.kind === 'text' || f.kind === 'longtext') && String(v).length > (f.kind === 'text' ? 120 : 600)) problems[f.key] = 'This is too long.'
  }
  return problems
}

export function allProblems(def: DeclarationDefinition, answers: Answers): Record<string, Record<string, string>> {
  const out: Record<string, Record<string, string>> = {}
  for (const s of def.steps) { const p = stepProblems(s, answers); if (Object.keys(p).length) out[s.key] = p }
  return out
}

/** True when at least one field anywhere has a value: an empty declaration cannot be submitted. */
export function hasAnyAnswer(def: DeclarationDefinition, answers: Answers): boolean {
  return def.steps.some((s) => s.fields.some((f) => { const v = answers[s.key]?.[f.key]; return v !== undefined && v !== null && v !== '' && v !== false }))
}

/** Only known steps and fields, trimmed, numbers as numbers, PAN upper-case: what is sent to the database. */
export function cleanAnswers(def: DeclarationDefinition, answers: Answers): Answers {
  const out: Answers = {}
  for (const s of def.steps) {
    const step: Record<string, unknown> = {}
    for (const f of s.fields) {
      const v = answers[s.key]?.[f.key]
      if (v === undefined || v === null || v === '') continue
      if (f.kind === 'money' || f.kind === 'number') { const n = num(v); if (Number.isFinite(n)) step[f.key] = n }
      else if (f.kind === 'checkbox') { if (v === true) step[f.key] = true }
      else if (f.kind === 'pan') step[f.key] = String(v).trim().toUpperCase()
      else step[f.key] = String(v).trim()
    }
    if (Object.keys(step).length) out[s.key] = step
  }
  return out
}

/** A W-4 Step 3 total, shown back to the person as the form does. */
export function w4DependentsTotal(answers: Answers): number {
  const d = answers.dependents ?? {}
  const kids = Number.isFinite(num(d.children_under_17)) ? num(d.children_under_17) : 0
  const others = Number.isFinite(num(d.other_dependents)) ? num(d.other_dependents) : 0
  return kids * 2000 + others * 500
}

/** The 80C items together, and how much of them counts (₹1,50,000 at most under the old regime). */
export function section80cTotal(answers: Answers): { declared: number; counted: number } {
  const d = answers.deductions ?? {}
  const declared = ['s80c_epf_ppf', 's80c_life_insurance', 's80c_elss', 's80c_tuition', 's80c_home_principal', 's80c_other']
    .reduce((sum, k) => sum + (Number.isFinite(num(d[k])) ? num(d[k]) : 0), 0)
  return { declared, counted: Math.min(declared, 150000) }
}

/** The text a field shows in a review or on the PDF. */
export function displayValue(f: DeclarationField, v: unknown, money: (n: number) => string): string {
  if (v === undefined || v === null || v === '') return '—'
  if (f.kind === 'money') return money(num(v))
  if (f.kind === 'checkbox') return v === true ? 'Yes' : 'No'
  if (f.kind === 'select') return f.options?.find((o) => o.value === v)?.label ?? String(v)
  return String(v)
}
