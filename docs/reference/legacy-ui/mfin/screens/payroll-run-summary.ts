import type { PayslipDeductionLine } from '../../wfo/services/wfo-payroll.service'

/**
 * What a draft run adds up to, from the REAL deduction lines of its payslips (fn_wfo_payslip_detail), not from rates the screen knows.
 * Amounts owed to authorities are the statutory lines the employee bears (tax, professional tax, provident fund); employer-borne lines are the employer cost;
 * anything else the employee pays (advance, loan, other) is "other deductions payable". Nothing is invented: a run with no such lines shows dashes.
 */
const STATUTORY_TYPES = new Set(['tds', 'pt', 'pf_employee', 'pf_employer'])

const LABELS: Record<string, string> = {
  tds: 'Income tax on salary (TDS)',
  pt: 'Professional tax',
  pf_employee: 'Provident fund',
  pf_employer: 'Provident fund',
}

export interface OwedRow { key: string; label: string; employee: number; employer: number }
export interface RunSummary {
  owed: OwedRow[]
  statutoryEmployee: number
  employerCost: number
  otherDeductions: number
}

export function summariseDeductionLines(lines: readonly Pick<PayslipDeductionLine, 'type' | 'label' | 'amount' | 'borne_by' | 'is_statutory'>[]): RunSummary {
  const rows = new Map<string, OwedRow>()
  let statutoryEmployee = 0
  let employerCost = 0
  let otherDeductions = 0
  for (const l of lines) {
    const amount = Number(l.amount) || 0
    const employer = l.borne_by === 'employer'
    const statutory = l.is_statutory || STATUTORY_TYPES.has(l.type)
    if (employer) employerCost += amount
    if (!statutory) { if (!employer) otherDeductions += amount; continue }
    const key = l.type === 'pf_employee' || l.type === 'pf_employer' ? 'pf' : l.type
    const row = rows.get(key) ?? { key, label: LABELS[l.type] ?? l.label, employee: 0, employer: 0 }
    if (employer) row.employer += amount; else { row.employee += amount; statutoryEmployee += amount }
    rows.set(key, row)
  }
  return { owed: [...rows.values()], statutoryEmployee, employerCost, otherDeductions }
}
