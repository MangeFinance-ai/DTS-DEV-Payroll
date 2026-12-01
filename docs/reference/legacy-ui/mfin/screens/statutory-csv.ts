import type { Obligation, ObligationStatus } from '../../wfo/services/wfo-payroll-statutory.service'

/** How an obligation reads in words, and as a CSV row. Shared by Taxes and statutory (payment sheet) and the Reports card "Amounts due to each authority", so both print the same thing from the same function. */
export const STATUS_LABEL: Record<ObligationStatus, string> = { paid: 'Paid', rule_missing: 'Due date not set', overdue: 'Overdue', due_soon: 'Due soon', upcoming: 'Upcoming' }

export const OBLIGATION_CSV_HEADERS = ['Authority', 'Month', 'Employee amount', 'Employer amount', 'Total owed', 'Due date', 'Status', 'Paid', 'Filed', 'Acknowledgement', 'Payments (date, amount, reference)']

export function obligationCsvRow(o: Obligation): (string | number | null)[] {
  return [o.authority_name, o.payroll_month.slice(0, 7), o.amount_owed_employee, o.amount_owed_employer, o.amount_owed_employee + o.amount_owed_employer, o.due_date, STATUS_LABEL[o.status], o.amount_paid,
    o.filing_status === 'filed' ? 'Yes' : 'No', o.acknowledgement_number, o.payments.filter((p) => p.status === 'recorded').map((p) => `${p.paid_on} ${p.amount} ${p.reference_number}`).join(' | ')]
}
