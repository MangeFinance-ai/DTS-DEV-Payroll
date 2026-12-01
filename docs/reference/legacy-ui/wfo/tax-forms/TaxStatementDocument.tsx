import { Document, Font, Page, StyleSheet, Text, View } from '@react-pdf/renderer'
import { fontsAvailable, notoBold, notoRegular } from '../payslip/payslip-fonts'
import { FORM_12BB, displayValue } from './declaration-forms'
import type { TaxStatement } from '../services/wfo-tax-forms.service'

/**
 * Generated Form 16 Part B, DRAFT: the annual salary and TDS statement for one employee and financial year, drawn from payroll data
 * (fn_wfo_tax_form_statement). It shows salary by component, TDS by month and quarter with the 24Q receipt and challans, PF and PT, and the
 * approved Form 12BB. It computes no tax, and says so on every page; payroll checks it before issuing. Part A comes from TRACES.
 */

if (fontsAvailable) Font.register({ family: 'NotoSans', fonts: [{ src: notoRegular!, fontWeight: 400 }, { src: notoBold!, fontWeight: 700 }] })
const FAMILY = fontsAvailable ? 'NotoSans' : 'Helvetica'
const bold = fontsAvailable ? { fontFamily: FAMILY, fontWeight: 700 as const } : { fontFamily: 'Helvetica-Bold' }

const s = StyleSheet.create({
  page: { paddingTop: 32, paddingHorizontal: 36, paddingBottom: 56, fontSize: 9, fontFamily: FAMILY, color: '#0f172a' },
  draft: { position: 'absolute', top: 14, right: 36, color: '#b45309', fontSize: 8.5, ...bold },
  company: { fontSize: 13, textAlign: 'center', ...bold },
  grey: { textAlign: 'center', color: '#64748b', fontSize: 8.5 },
  title: { marginTop: 8, fontSize: 11.5, textAlign: 'center', ...bold },
  rule: { height: 1.5, backgroundColor: '#1d4ed8', marginTop: 8, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  cell: { width: '50%', marginBottom: 5 },
  label: { color: '#64748b', fontSize: 8 },
  h: { marginTop: 8, marginBottom: 4, fontSize: 10, ...bold },
  table: { borderWidth: 0.75, borderColor: '#94a3b8' },
  head: { flexDirection: 'row', backgroundColor: '#dbeafe' },
  row: { flexDirection: 'row', borderTopWidth: 0.5, borderTopColor: '#cbd5e1' },
  td: { flexGrow: 1, flexBasis: 0, paddingVertical: 3, paddingHorizontal: 6 },
  th: { flexGrow: 1, flexBasis: 0, paddingVertical: 4, paddingHorizontal: 6, ...bold },
  right: { textAlign: 'right' },
  total: { flexDirection: 'row', borderTopWidth: 0.75, borderTopColor: '#94a3b8', backgroundColor: '#f1f5f9' },
  warn: { marginTop: 10, padding: 6, backgroundColor: '#fffbeb', borderWidth: 0.5, borderColor: '#f59e0b' },
  foot: { position: 'absolute', bottom: 24, left: 36, right: 36, color: '#64748b', fontSize: 7.5 },
})

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const monthLabel = (ym: string) => `${MONTHS[Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}`
const date = (iso: string) => { const d = new Date(iso); return `${String(d.getUTCDate()).padStart(2, '0')} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}` }

export function TaxStatementDocument({ statement: st }: { statement: TaxStatement }) {
  const money = (n: number) => `${fontsAvailable ? '₹' : 'Rs.'} ${new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)}`
  const fy = `${st.tax_year.slice(0, 4)}-${st.tax_year.slice(5)}`
  const ay = `${Number(st.tax_year.slice(0, 4)) + 1}-${String((Number(st.tax_year.slice(0, 4)) + 2) % 100).padStart(2, '0')}`
  const decl = st.declaration
  return (
    <Document title={`Form 16 Part B draft ${fy} ${st.employee.employee_name}`}>
      <Page size="A4" style={s.page}>
        <Text style={s.draft} fixed>DRAFT · tax not computed</Text>
        <Text style={s.company}>{st.employer.issuer_name ?? st.employer.organization_name ?? ''}</Text>
        {st.employer.address_lines.map((l, i) => <Text key={i} style={s.grey}>{l}</Text>)}
        <Text style={s.title}>Form 16 Part B · Annual salary and TDS statement</Text>
        <Text style={s.grey}>Financial year {fy} (1 April {st.tax_year.slice(0, 4)} to 31 March {Number(st.tax_year.slice(0, 4)) + 1}) · Assessment year {ay}</Text>
        <View style={s.rule} />

        <View style={s.grid}>
          <View style={s.cell}><Text style={s.label}>Employee</Text><Text>{st.employee.employee_name}</Text></View>
          <View style={s.cell}><Text style={s.label}>Employee number</Text><Text>{st.employee.employee_number ?? '—'}</Text></View>
          <View style={s.cell}><Text style={s.label}>Employee PAN</Text><Text>{st.employee.pan_last4 ? `•••••${st.employee.pan_last4} (full PAN on Part A)` : 'Not on record'}</Text></View>
          <View style={s.cell}><Text style={s.label}>Tax regime chosen</Text><Text>{st.employee.tax_regime === 'old' ? 'Old regime' : st.employee.tax_regime === 'new' ? 'New regime (section 115BAC)' : 'Not on record'}</Text></View>
          <View style={s.cell}><Text style={s.label}>{st.employer.tan_label ?? 'TAN'} of the employer</Text><Text>{st.employer.tan ?? 'Not set up'}</Text></View>
          <View style={s.cell}><Text style={s.label}>Payslips in the year</Text><Text>{st.totals.payslips}</Text></View>
        </View>

        <Text style={s.h}>1. Salary by component</Text>
        <View style={s.table}>
          <View style={s.head}><Text style={s.th}>Component</Text><Text style={[s.th, s.right]}>Amount for the year</Text></View>
          {st.components.map((c) => <View key={c.label} style={s.row} wrap={false}><Text style={s.td}>{c.label}</Text><Text style={[s.td, s.right]}>{money(c.amount)}</Text></View>)}
          <View style={s.total}><Text style={[s.td, bold]}>Gross salary</Text><Text style={[s.td, s.right, bold]}>{money(st.totals.gross)}</Text></View>
        </View>

        <Text style={s.h}>2. Deductions from salary</Text>
        <View style={s.table}>
          <View style={s.row}><Text style={s.td}>Professional tax (section 16(iii))</Text><Text style={[s.td, s.right]}>{money(st.totals.pt)}</Text></View>
          <View style={s.row}><Text style={s.td}>Provident fund, employee share (counts under 80C, old regime)</Text><Text style={[s.td, s.right]}>{money(st.totals.pf)}</Text></View>
        </View>

        <Text style={s.h}>3. Tax deducted at source, by month</Text>
        <View style={s.table}>
          <View style={s.head}><Text style={s.th}>Month</Text><Text style={[s.th, s.right]}>Gross</Text><Text style={[s.th, s.right]}>TDS</Text></View>
          {st.months.map((m) => <View key={m.month} style={s.row} wrap={false}><Text style={s.td}>{monthLabel(m.month)}</Text><Text style={[s.td, s.right]}>{money(m.gross)}</Text><Text style={[s.td, s.right]}>{money(m.tds)}</Text></View>)}
          <View style={s.total}><Text style={[s.td, bold]}>Total</Text><Text style={[s.td, s.right, bold]}>{money(st.totals.gross)}</Text><Text style={[s.td, s.right, bold]}>{money(st.totals.tds)}</Text></View>
        </View>

        <Text style={s.h}>4. TDS by quarter (Form 24Q)</Text>
        <View style={s.table}>
          <View style={s.head}><Text style={s.th}>Quarter</Text><Text style={s.th}>Receipt number</Text><Text style={[s.th, s.right]}>TDS for this employee</Text><Text style={s.th}>Challans (organization total)</Text></View>
          {st.quarters.map((q) => (
            <View key={q.quarter} style={s.row} wrap={false}>
              <Text style={s.td}>{q.quarter} ({date(q.from)} to {date(q.to)})</Text>
              <Text style={s.td}>{q.receipt ?? '—'}</Text>
              <Text style={[s.td, s.right]}>{money(q.tds)}</Text>
              <Text style={s.td}>{q.challans.length ? q.challans.map((c) => `${c.reference} · ${date(c.paid_on)} · ${money(c.amount)}`).join('\n') : '—'}</Text>
            </View>
          ))}
        </View>

        <Text style={s.h}>5. Declared by the employee (approved Form 12BB)</Text>
        {decl ? (
          <View style={s.table}>
            {FORM_12BB.steps.flatMap((step) => step.fields.filter((f) => decl[step.key]?.[f.key] !== undefined).map((f) => (
              <View key={`${step.key}.${f.key}`} style={s.row} wrap={false}><Text style={s.td}>{step.title}: {f.label.replace(/ \((₹|\$)\)$/, '')}</Text><Text style={[s.td, s.right]}>{displayValue(f, decl[step.key]?.[f.key], money)}</Text></View>
            )))}
          </View>
        ) : <Text>No approved Form 12BB for this year.</Text>}

        <View style={s.warn}>
          <Text style={bold}>Check before issuing</Text>
          {st.warnings.map((w, i) => <Text key={i}>• {w}</Text>)}
        </View>
        <Text style={s.foot} fixed render={({ pageNumber, totalPages }) =>
          `Generated by Druthion One on ${date(st.generated_at)} from payroll records. Draft: the taxable income and tax payable are not computed here. Page ${pageNumber} of ${totalPages}.`} />
      </Page>
    </Document>
  )
}
