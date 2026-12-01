import { dbRpc } from '../../../lib/db'
import { supabase } from '../../../lib/supabase'
import { logSupabaseError, safeServerMessage } from '../../../lib/supabase-error'

/**
 * Tax forms: Form 16 (Parts A and B), Form 12BA and W-2 that payroll issues, and Form 12BB and W-4 that an employee fills in.
 *
 * Every read and write is a SECURITY DEFINER function (supabase/ats-adoption/20261111093000_tax_forms_store_PROPOSED.sql) that rechecks the
 * session, the active organization and the privilege: MFIN_TAX_FORMS for payroll, WFO_MY_TAX_FORMS for the employee. Files sit in the private
 * bucket `wfo-tax-forms`; its policies ask the same functions, so the browser can store or sign a link only where the database allows it.
 * The screens hide controls by privilege as a courtesy only.
 */

export const TAX_FORMS_BUCKET = 'wfo-tax-forms'
export const TAX_FORM_LINK_SECONDS = 60
export const TAX_FORM_MAX_BYTES = 10 * 1024 * 1024

export type TaxCountry = 'IN' | 'US'
export type TaxFormCode = 'IN_FORM16_A' | 'IN_FORM16_B' | 'IN_FORM12BA' | 'IN_FORM12BB' | 'US_W2' | 'US_W4'
export type TaxFormStatus = 'draft' | 'submitted' | 'returned' | 'approved' | 'prepared' | 'issued' | 'withdrawn'
export type DeclarationCode = 'IN_FORM12BB' | 'US_W4'
export type EmployerFormCode = 'IN_FORM16_A' | 'IN_FORM16_B' | 'IN_FORM12BA' | 'US_W2'

export const EMPLOYER_FORMS: Record<TaxCountry, EmployerFormCode[]> = { IN: ['IN_FORM16_A', 'IN_FORM16_B', 'IN_FORM12BA'], US: ['US_W2'] }
export const DECLARATION_FOR: Record<TaxCountry, DeclarationCode> = { IN: 'IN_FORM12BB', US: 'US_W4' }

export const FORM_LABEL: Record<TaxFormCode, string> = {
  IN_FORM16_A: 'Form 16 Part A',
  IN_FORM16_B: 'Form 16 Part B',
  IN_FORM12BA: 'Form 12BA',
  IN_FORM12BB: 'Form 12BB',
  US_W2: 'W-2',
  US_W4: 'W-4',
}

export const FORM_DESCRIPTION: Record<TaxFormCode, string> = {
  IN_FORM16_A: 'Tax deducted and deposited',
  IN_FORM16_B: 'Salary and tax computation',
  IN_FORM12BA: 'Perquisites',
  IN_FORM12BB: 'Investment and rent declaration',
  US_W2: 'Wage and tax statement',
  US_W4: 'Withholding certificate',
}

export const STATUS_LABEL: Record<TaxFormStatus, string> = {
  draft: 'Draft', submitted: 'Submitted', returned: 'Returned', approved: 'Approved', prepared: 'Uploaded', issued: 'Issued', withdrawn: 'Withdrawn',
}

export const isDeclaration = (code: string): code is DeclarationCode => code === 'IN_FORM12BB' || code === 'US_W4'

export interface TaxFormRow {
  tax_form_id: string
  employee_id: string
  form_code: TaxFormCode
  tax_year: string
  origin: 'uploaded' | 'generated' | 'employee'
  status: TaxFormStatus
  version: number
  supersedes_id: string | null
  file_name: string | null
  file_size: number | null
  has_file: boolean
  return_reason: string | null
  withdraw_reason: string | null
  submitted_at: string | null
  decided_at: string | null
  issued_at: string | null
  withdrawn_at: string | null
  created_at: string
  updated_at: string
  download_count: number
  proof_count: number
  answers?: Record<string, unknown> | null
}

export interface TaxFormEmployee {
  employee_id: string
  employee_number: string | null
  employee_name: string
  employment_status?: string | null
  pan_last4: string | null
}

export interface TaxFormsPage { country: TaxCountry | null; employees: TaxFormEmployee[]; forms: TaxFormRow[] }
export interface MyTaxForms { country: TaxCountry | null; employee: TaxFormEmployee | null; forms: TaxFormRow[] }
export interface TaxFormProof { attachment_id: string; section: string; file_name: string; file_size: number | null; created_at: string }
export interface TaxFormHistoryItem { action: string; reason: string | null; at: string; actor_auth_user_id?: string | null }
export interface TaxFormDetail extends TaxFormRow { employee: TaxFormEmployee | null; proofs: TaxFormProof[]; history: TaxFormHistoryItem[] }

export function taxFormMessage(error: unknown, fallback: string): string {
  return safeServerMessage(error, fallback)
}

async function call<T>(operation: string, fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = args ? await dbRpc(fn, args) : await dbRpc(fn)
  if (error) { logSupabaseError(operation, error); throw error }
  return data as T
}

const country = (raw: unknown): TaxCountry | null => (raw === 'IN' || raw === 'US' ? raw : null)

// ── tax years ──────────────────────────────────────────────────────────────────────────────────────────

/** India runs April to March ("2025-26"); the US runs the calendar year ("2025"). */
export function taxYearLabel(c: TaxCountry, year: string): string {
  if (c === 'IN') { const start = Number(year.slice(0, 4)); return `FY ${year.slice(0, 4)}–${year.slice(5)} (Apr ${start} – Mar ${start + 1})` }
  return `${year} (Jan – Dec)`
}

/** The current tax year and the four before it, newest first. */
export function recentTaxYears(c: TaxCountry, today = new Date()): string[] {
  const y = today.getFullYear()
  const current = c === 'IN' ? (today.getMonth() >= 3 ? y : y - 1) : y
  return Array.from({ length: 5 }, (_, i) => {
    const start = current - i
    return c === 'IN' ? `${start}-${String((start + 1) % 100).padStart(2, '0')}` : String(start)
  })
}

// ── payroll (MFIN_TAX_FORMS) ───────────────────────────────────────────────────────────────────────────

export async function listTaxForms(taxYear: string): Promise<TaxFormsPage> {
  const raw = await call<Partial<TaxFormsPage> | null>('Loading tax forms', 'fn_wfo_tax_forms', { p_tax_year: taxYear })
  return { country: country(raw?.country), employees: raw?.employees ?? [], forms: raw?.forms ?? [] }
}

export const issueTaxForms = (ids: string[]) => call<{ changed: number }>('Issuing tax forms', 'fn_wfo_issue_tax_forms', { p_ids: ids })
export const withdrawTaxForms = (ids: string[], reason: string) => call<{ changed: number }>('Withdrawing tax forms', 'fn_wfo_withdraw_tax_forms', { p_ids: ids, p_reason: reason })
export const decideTaxDeclarations = (ids: string[], decision: 'approve' | 'return', reason: string | null) =>
  call<{ changed: number }>('Deciding declarations', 'fn_wfo_decide_tax_declarations', { p_ids: ids, p_decision: decision, p_reason: reason })

export async function getTaxFormDetail(id: string): Promise<TaxFormDetail> {
  const raw = await call<TaxFormDetail | null>('Loading a tax form', 'fn_wfo_tax_form_detail', { p_tax_form_id: id })
  if (!raw) throw new Error('The form was not returned.')
  return { ...raw, proofs: raw.proofs ?? [], history: raw.history ?? [] }
}

/** A storage-safe file name: the last segment only, ASCII letters, digits, dot, dash and underscore. */
export function safeTaxFileName(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? 'file'
  const cleaned = base.normalize('NFKD').replace(/[^\w.-]+/g, '_').replace(/_+/g, '_').replace(/^[._]+/, '')
  return (cleaned || 'file').slice(-120)
}

export function validateTaxFile(file: { name: string; size: number; type: string }, pdfOnly: boolean): string | null {
  const allowed = pdfOnly ? ['application/pdf'] : ['application/pdf', 'image/png', 'image/jpeg']
  if (!allowed.includes(file.type)) return pdfOnly ? `${file.name} is not a PDF.` : `${file.name} must be a PDF, PNG or JPEG.`
  if (file.size === 0) return `${file.name} is empty.`
  if (file.size > TAX_FORM_MAX_BYTES) return `${file.name} is larger than 10 MB.`
  return null
}

async function store(path: string, file: File): Promise<void> {
  const { error } = await supabase.storage.from(TAX_FORMS_BUCKET).upload(path, file, { contentType: file.type, upsert: false })
  if (error) { logSupabaseError('Storing a tax form file', error); throw new Error(`The file could not be stored: ${error.message}`) }
}

/**
 * Stores the PDF in the employee's forms folder, then records it. A prepared form for the same employee, form and year is replaced;
 * an issued one is refused by the database (withdraw first).
 */
export async function uploadTaxForm(input: { organizationId: number; employeeId: string; formCode: EmployerFormCode; taxYear: string; file: File }): Promise<TaxFormRow> {
  const problem = validateTaxFile(input.file, true)
  if (problem) throw new Error(problem)
  const path = `${input.organizationId}/${input.employeeId}/forms/${crypto.randomUUID()}-${safeTaxFileName(input.file.name)}`
  await store(path, input.file)
  return call<TaxFormRow>('Recording a tax form', 'fn_wfo_register_tax_form_upload', {
    p_payload: { employeeId: input.employeeId, formCode: input.formCode, taxYear: input.taxYear, objectPath: path, fileName: input.file.name },
  })
}

/**
 * Which employee a bulk-chosen PDF belongs to. TRACES names Part A files by PAN, and people often add the employee number, so a file
 * matches an employee when its name holds that employee's number, or a 10-character PAN whose last four characters belong to exactly
 * one employee. Anything else is left for the person to choose.
 */
export function matchEmployeeForFile(fileName: string, employees: TaxFormEmployee[]): { employeeId: string | null; by: 'number' | 'pan' | null } {
  const upper = fileName.toUpperCase()
  const byNumber = employees.filter((e) => e.employee_number && upper.includes(e.employee_number.toUpperCase()))
  if (byNumber.length === 1) return { employeeId: byNumber[0].employee_id, by: 'number' }
  const pans = upper.match(/[A-Z]{5}[0-9]{4}[A-Z]/g) ?? []
  for (const pan of pans) {
    const last4 = pan.slice(-4)
    const hits = employees.filter((e) => e.pan_last4?.toUpperCase() === last4)
    if (hits.length === 1) return { employeeId: hits[0].employee_id, by: 'pan' }
  }
  return { employeeId: null, by: null }
}

// ── the employee (WFO_MY_TAX_FORMS) ────────────────────────────────────────────────────────────────────

export async function getMyTaxForms(): Promise<MyTaxForms> {
  const raw = await call<Partial<MyTaxForms> | null>('Loading my tax forms', 'fn_wfo_my_tax_forms')
  return { country: country(raw?.country), employee: raw?.employee ?? null, forms: raw?.forms ?? [] }
}

export const saveMyDeclaration = (formCode: DeclarationCode, taxYear: string, answers: Record<string, unknown>) =>
  call<TaxFormRow>('Saving my declaration', 'fn_wfo_save_my_tax_declaration', { p_payload: { formCode, taxYear, answers } })

export const submitMyDeclaration = (taxFormId: string) =>
  call<TaxFormRow>('Submitting my declaration', 'fn_wfo_submit_my_tax_declaration', { p_tax_form_id: taxFormId })

export async function addMyProof(input: { organizationId: number; employeeId: string; taxFormId: string; section: string; file: File }): Promise<TaxFormProof> {
  const problem = validateTaxFile(input.file, false)
  if (problem) throw new Error(problem)
  const path = `${input.organizationId}/${input.employeeId}/proofs/${crypto.randomUUID()}-${safeTaxFileName(input.file.name)}`
  await store(path, input.file)
  return call<TaxFormProof>('Recording a proof', 'fn_wfo_register_tax_form_proof', {
    p_payload: { taxFormId: input.taxFormId, section: input.section, objectPath: path, fileName: input.file.name },
  })
}

export const removeMyProof = (attachmentId: string) => call<{ removed: number }>('Removing a proof', 'fn_wfo_remove_tax_form_proof', { p_attachment_id: attachmentId })

// ── both ───────────────────────────────────────────────────────────────────────────────────────────────

/** Checks access and writes the download log on the server, then opens a short signed link. */
export async function openTaxFormFile(kind: 'form' | 'proof', id: string): Promise<void> {
  const target = await call<{ object_path: string; file_name: string | null }>('Opening a tax form file', 'fn_wfo_tax_form_file', { p_kind: kind, p_id: id })
  const { data, error } = await supabase.storage.from(TAX_FORMS_BUCKET).createSignedUrl(target.object_path, TAX_FORM_LINK_SECONDS, { download: target.file_name ?? true })
  if (error || !data?.signedUrl) {
    logSupabaseError('Signing a tax form link', error)
    throw new Error(`The file could not be opened: ${error?.message ?? 'no link was returned'}`)
  }
  window.open(data.signedUrl, '_blank', 'noopener')
}

// ── Generate (supabase/ats-adoption/20261111095000_tax_forms_statement_PROPOSED.sql) ───────────────────

export interface TaxStatement {
  tax_year: string
  from: string
  to: string
  currency: string
  employer: { organization_name: string | null; issuer_name: string | null; address_lines: string[]; tan: string | null; tan_label: string | null }
  employee: { employee_id: string; employee_number: string | null; employee_name: string; pan_last4: string | null; tax_regime: 'old' | 'new' | null }
  months: { month: string; gross: number; tds: number; pf: number; pt: number }[]
  components: { label: string; type: string | null; amount: number }[]
  totals: { gross: number; tds: number; pf: number; pt: number; payslips: number }
  quarters: { quarter: string; from: string; to: string; tds: number; receipt: string | null; challans: { paid_on: string; amount: number; reference: string }[] }[]
  declaration: Record<string, Record<string, unknown>> | null
  warnings: string[]
  generated_at: string
}

/** Everything the annual statement shows, read from payroll. Computes no tax. Needs CREATE on MFIN_TAX_FORMS. */
export async function getTaxStatement(employeeId: string, taxYear: string): Promise<TaxStatement> {
  const raw = await call<TaxStatement | null>('Reading the annual statement', 'fn_wfo_tax_form_statement', { p_employee_id: employeeId, p_tax_year: taxYear })
  if (!raw) throw new Error('The statement was not returned.')
  const n = (v: unknown) => Number(v ?? 0)
  return {
    ...raw,
    months: (raw.months ?? []).map((m) => ({ ...m, gross: n(m.gross), tds: n(m.tds), pf: n(m.pf), pt: n(m.pt) })),
    components: (raw.components ?? []).map((c) => ({ ...c, amount: n(c.amount) })),
    totals: { gross: n(raw.totals?.gross), tds: n(raw.totals?.tds), pf: n(raw.totals?.pf), pt: n(raw.totals?.pt), payslips: n(raw.totals?.payslips) },
    quarters: (raw.quarters ?? []).map((q) => ({ ...q, tds: n(q.tds), challans: (q.challans ?? []).map((c) => ({ ...c, amount: n(c.amount) })) })),
    warnings: raw.warnings ?? [],
  }
}

export interface ChallanDetails {
  /** BSR code of the bank branch (7 digits), from the CIN; null when the reference is not a CIN. */
  bsr: string | null
  /** Challan serial number (5 digits) from the CIN, or the reference as recorded when it is not a CIN. */
  serial: string
  depositedOn: string
  amount: number
  fromCin: boolean
  /** The CIN's date differs from the date paid recorded in Payroll. */
  dateMismatch: boolean
}

/**
 * Form 16 Part A lists each challan by BSR code, date deposited and challan serial number. A TDS challan's CIN (Challan Identification Number,
 * on the counterfoil and in OLTAS) is exactly those three: BSR code (7 digits), deposit date as DDMMYYYY (8) and serial (5). Payroll records the
 * challan's reference in Taxes and statutory; when that is the CIN (spaces, hyphens and slashes ignored) the three are read from it.
 */
export function challanDetails(c: { paid_on: string; amount: number; reference: string }): ChallanDetails {
  const digits = (c.reference ?? '').replace(/[\s\-/]/g, '')
  const paid = (c.paid_on ?? '').slice(0, 10)
  const m = /^(\d{7})(\d{2})(\d{2})(\d{4})(\d{5})$/.exec(digits)
  if (m) {
    const [, bsr, dd, mm, yyyy, serial] = m
    const iso = `${yyyy}-${mm}-${dd}`
    const d = new Date(`${iso}T00:00:00Z`)
    if (!Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso) {
      return { bsr, serial, depositedOn: paid || iso, amount: c.amount, fromCin: true, dateMismatch: Boolean(paid) && paid !== iso }
    }
  }
  return { bsr: null, serial: (c.reference ?? '').trim(), depositedOn: paid, amount: c.amount, fromCin: false, dateMismatch: false }
}

/** What Part A cannot show properly about the year's challans, worded for the person checking it. */
export function challanWarnings(statement: Pick<TaxStatement, 'quarters'>): string[] {
  const all = statement.quarters.flatMap((q) => q.challans).map(challanDetails)
  const out: string[] = []
  const notCin = all.filter((c) => !c.fromCin)
  if (notCin.length) {
    out.push(`${notCin.length === 1 ? '1 challan was' : `${notCin.length} challans were`} not recorded with the 20-digit CIN (${notCin.map((c) => c.serial).join(', ')}), so Part A has no BSR code for ${notCin.length === 1 ? 'it' : 'them'}. Record the CIN in Payroll > Taxes and statutory, then generate again.`)
  }
  for (const c of all.filter((x) => x.dateMismatch)) {
    out.push(`Challan ${c.bsr}${c.serial}: the date in its CIN differs from the date paid recorded (${c.depositedOn}). Check which is right.`)
  }
  return out
}

export type GeneratableForm = 'IN_FORM16_A' | 'IN_FORM16_B'
export interface GeneratedPart { formCode: GeneratableForm; form: TaxFormRow | null; error: string | null }

/**
 * Generate: read the statement once, then for each chosen part draw its PDF in the browser, store it and record it as a generated form
 * (prepared, not issued). A part that fails does not stop the other; each comes back with its own result.
 */
export async function generateForm16(input: { organizationId: number; employeeId: string; taxYear: string; parts: GeneratableForm[] }): Promise<{ parts: GeneratedPart[]; warnings: string[] }> {
  const statement = await getTaxStatement(input.employeeId, input.taxYear)
  const { renderTaxStatementPdf } = await import('../tax-forms/render-tax-statement-pdf')
  const who = safeTaxFileName(statement.employee.employee_number ?? statement.employee.employee_name)
  const parts: GeneratedPart[] = []
  for (const formCode of input.parts) {
    try {
      const letter = formCode === 'IN_FORM16_A' ? 'A' : 'B'
      const blob = await renderTaxStatementPdf(statement, letter)
      const name = `Form16-Part${letter}-${input.taxYear}-${who}.pdf`
      const file = new File([blob], name, { type: 'application/pdf' })
      const path = `${input.organizationId}/${input.employeeId}/forms/${crypto.randomUUID()}-${name}`
      await store(path, file)
      const form = await call<TaxFormRow>('Recording a generated form', 'fn_wfo_register_generated_tax_form', {
        p_payload: { employeeId: input.employeeId, formCode, taxYear: input.taxYear, objectPath: path, fileName: name },
      })
      parts.push({ formCode, form, error: null })
    } catch (err) {
      parts.push({ formCode, form: null, error: taxFormMessage(err, err instanceof Error ? err.message : 'Could not generate.') })
    }
  }
  return { parts, warnings: input.parts.includes('IN_FORM16_A') ? [...statement.warnings, ...challanWarnings(statement)] : statement.warnings }
}
