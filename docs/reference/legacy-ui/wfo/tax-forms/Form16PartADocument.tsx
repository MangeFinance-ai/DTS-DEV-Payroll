import { Document, Font, Page, StyleSheet, Text, View } from '@react-pdf/renderer'
import { fontsAvailable, notoBold, notoRegular } from '../payslip/payslip-fonts'
import { challanDetails, challanWarnings, type TaxStatement } from '../services/wfo-tax-forms.service'

/**
 * Generated Form 16 Part A, DRAFT: the certificate of tax deducted at source, laid out as Part A is (employer and employee details, the quarterly
 * summary with the 24Q receipt numbers, and the challans), from payroll records (fn_wfo_tax_form_statement). The OFFICIAL Part A is downloaded
 * from TRACES and carries its own certificate number; this draft says so on every page, and payroll may replace it with the TRACES file
 * (upload replaces a prepared form).
 */

if (fontsAvailable) Font.register({ family: 'NotoSans', fonts: [{ src: notoRegular!, fontWeight: 400 }, { src: notoBold!, fontWeight: 700 }] })
const FAMILY = fontsAvailable ? 'NotoSans' : 'Helvetica'
const bold = fontsAvailable ? { fontFamily: FAMILY, fontWeight: 700 as const } : { fontFamily: 'Helvetica-Bold' }

const s = StyleSheet.create({
  page: { paddingTop: 32, paddingHorizontal: 36, paddingBottom: 56, fontSize: 9, fontFamily: FAMILY, color: '#0f172a' },
  draft: { position: 'absolute', top: 14, right: 36, color: '#b45309', fontSize: 8.5, ...bold },
  title: { fontSize: 13, textAlign: 'center', ...bold },
  sub: { textAlign: 'center', color: '#475569', marginTop: 2 },
  rule: { height: 1.5, backgroundColor: '#1d4ed8', marginTop: 8, marginBottom: 10 },
  box: { flexDirection: 'row', borderWidth: 0.75, borderColor: '#94a3b8', marginBottom: 8 },
  half: { width: '50%', padding: 6 },
  halfLeft: { width: '50%', padding: 6, borderRightWidth: 0.75, borderRightColor: '#94a3b8' },
  label: { color: '#64748b', fontSize: 8 },
  h: { marginTop: 8, marginBottom: 4, fontSize: 10, ...bold },
  table: { borderWidth: 0.75, borderColor: '#94a3b8' },
  head: { flexDirection: 'row', backgroundColor: '#dbeafe' },
  row: { flexDirection: 'row', borderTopWidth: 0.5, borderTopColor: '#cbd5e1' },
  td: { flexGrow: 1, flexBasis: 0, paddingVertical: 3, paddingHorizontal: 5 },
  th: { flexGrow: 1, flexBasis: 0, paddingVertical: 4, paddingHorizontal: 5, ...bold },
  right: { textAlign: 'right' },
  total: { flexDirection: 'row', borderTopWidth: 0.75, borderTopColor: '#94a3b8', backgroundColor: '#f1f5f9' },
  warn: { marginTop: 10, padding: 6, backgroundColor: '#fffbeb', borderWidth: 0.5, borderColor: '#f59e0b' },
  foot: { position: 'absolute', bottom: 24, left: 36, right: 36, color: '#64748b', fontSize: 7.5 },
})

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const date = (iso: string) => { const d = new Date(iso); return `${String(d.getUTCDate()).padStart(2, '0')} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}` }

export function Form16PartADocument({ statement: st }: { statement: TaxStatement }) {
  const money = (n: number) => `${fontsAvailable ? '₹' : 'Rs.'} ${new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)}`
  const start = Number(st.tax_year.slice(0, 4))
  const fy = `${start}-${String((start + 1) % 100).padStart(2, '0')}`
  const ay = `${start + 1}-${String((start + 2) % 100).padStart(2, '0')}`
  const paidIn = (from: string, to: string) => st.months.filter((m) => m.month >= from.slice(0, 7) && m.month <= to.slice(0, 7)).reduce((sum, m) => sum + m.gross, 0)
  const challans = st.quarters.flatMap((q) => q.challans).map(challanDetails)
  const warnings = ['This is a draft from payroll records. The official Part A is downloaded from TRACES and carries its certificate number; upload it to replace this draft before issuing.', ...st.warnings.filter((w) => !/Tax is not computed/.test(w)), ...challanWarnings(st)]
  return (
    <Document title={`Form 16 Part A draft ${fy} ${st.employee.employee_name}`}>
      <Page size="A4" style={s.page}>
        <Text style={s.draft} fixed>DRAFT · not the TRACES certificate</Text>
        <Text style={s.title}>FORM NO. 16 · PART A</Text>
        <Text style={s.sub}>Certificate under section 203 of the Income-tax Act, 1961 for tax deducted at source on salary</Text>
        <View style={s.rule} />

        <View style={s.box}>
          <View style={s.halfLeft}>
            <Text style={s.label}>Name and address of the employer</Text>
            <Text style={bold}>{st.employer.issuer_name ?? st.employer.organization_name ?? ''}</Text>
            {st.employer.address_lines.map((l, i) => <Text key={i}>{l}</Text>)}
          </View>
          <View style={s.half}>
            <Text style={s.label}>Name and designation of the employee</Text>
            <Text style={bold}>{st.employee.employee_name}</Text>
            <Text>Employee number {st.employee.employee_number ?? '—'}</Text>
          </View>
        </View>
        <View style={s.box}>
          <View style={s.halfLeft}>
            <Text style={s.label}>{st.employer.tan_label ?? 'TAN'} of the deductor</Text><Text>{st.employer.tan ?? 'Not set up'}</Text>
          </View>
          <View style={s.half}>
            <Text style={s.label}>PAN of the employee</Text><Text>{st.employee.pan_last4 ? `•••••${st.employee.pan_last4}` : 'Not on record'}</Text>
          </View>
        </View>
        <View style={s.box}>
          <View style={s.halfLeft}><Text style={s.label}>Assessment year</Text><Text>{ay}</Text></View>
          <View style={s.half}><Text style={s.label}>Period with the employer</Text><Text>{date(st.from)} to {date(st.to)}</Text></View>
        </View>

        <Text style={s.h}>Summary of amount paid or credited and tax deducted at source</Text>
        <View style={s.table}>
          <View style={s.head}>
            <Text style={s.th}>Quarter</Text><Text style={s.th}>Receipt number of the 24Q statement</Text>
            <Text style={[s.th, s.right]}>Amount paid or credited</Text><Text style={[s.th, s.right]}>Tax deducted</Text>
          </View>
          {st.quarters.map((q) => (
            <View key={q.quarter} style={s.row} wrap={false}>
              <Text style={s.td}>{q.quarter}</Text><Text style={s.td}>{q.receipt ?? '—'}</Text>
              <Text style={[s.td, s.right]}>{money(paidIn(q.from, q.to))}</Text><Text style={[s.td, s.right]}>{money(q.tds)}</Text>
            </View>
          ))}
          <View style={s.total}><Text style={[s.td, bold]}>Total</Text><Text style={s.td}></Text><Text style={[s.td, s.right, bold]}>{money(st.totals.gross)}</Text><Text style={[s.td, s.right, bold]}>{money(st.totals.tds)}</Text></View>
        </View>

        <Text style={s.h}>Details of tax deposited to the Central Government through challans (organization total for the month)</Text>
        <View style={s.table}>
          <View style={s.head}>
            <Text style={s.th}>BSR code of the bank branch</Text><Text style={s.th}>Date on which tax deposited</Text>
            <Text style={s.th}>Challan serial number</Text><Text style={[s.th, s.right]}>Tax deposited</Text>
          </View>
          {challans.length === 0
            ? <View style={s.row}><Text style={s.td}>No challan recorded in Payroll &gt; Taxes and statutory for this year.</Text></View>
            : challans.map((c, i) => (
              <View key={`${c.serial}-${i}`} style={s.row} wrap={false}>
                <Text style={s.td}>{c.bsr ?? '—'}</Text><Text style={s.td}>{c.depositedOn ? date(c.depositedOn) : '—'}</Text>
                <Text style={s.td}>{c.serial}</Text><Text style={[s.td, s.right]}>{money(c.amount)}</Text>
              </View>
            ))}
        </View>

        <View style={s.warn}>
          <Text style={bold}>Check before issuing</Text>
          {warnings.map((w, i) => <Text key={i}>• {w}</Text>)}
        </View>
        <Text style={s.foot} fixed render={({ pageNumber, totalPages }) =>
          `Generated by Druthion One on ${date(st.generated_at)} from payroll records. Draft, not the TRACES certificate. Page ${pageNumber} of ${totalPages}.`} />
      </Page>
    </Document>
  )
}
