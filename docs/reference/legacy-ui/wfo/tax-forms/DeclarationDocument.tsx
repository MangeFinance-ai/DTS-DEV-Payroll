import { Document, Font, Page, StyleSheet, Text, View } from '@react-pdf/renderer'
import { fontsAvailable, notoBold, notoRegular } from '../payslip/payslip-fonts'
import { displayValue, type Answers, type DeclarationDefinition } from './declaration-forms'

/**
 * A declaration (Form 12BB or W-4) as the employee filled it in, A4 portrait: who, which year, its status, every step's answers and the
 * proofs attached. It is a record of what was declared, not the government form itself, and it says so at the foot.
 * Fonts: Noto Sans from ../payslip/assets when present so the rupee sign prints; otherwise Helvetica and 'Rs.'.
 */

if (fontsAvailable) Font.register({ family: 'NotoSans', fonts: [{ src: notoRegular!, fontWeight: 400 }, { src: notoBold!, fontWeight: 700 }] })
const FAMILY = fontsAvailable ? 'NotoSans' : 'Helvetica'
const bold = fontsAvailable ? { fontFamily: FAMILY, fontWeight: 700 as const } : { fontFamily: 'Helvetica-Bold' }

const s = StyleSheet.create({
  page: { paddingTop: 36, paddingHorizontal: 40, paddingBottom: 60, fontSize: 9.5, fontFamily: FAMILY, color: '#0f172a' },
  title: { fontSize: 15, marginBottom: 2, ...bold },
  sub: { color: '#64748b', marginBottom: 12 },
  rule: { height: 1.5, backgroundColor: '#1d4ed8', marginBottom: 12 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 14 },
  metaCell: { width: '50%', marginBottom: 6 },
  label: { color: '#64748b', fontSize: 8.5 },
  step: { borderWidth: 1, borderColor: '#cbd5e1', marginBottom: 10 },
  stepHead: { backgroundColor: '#dbeafe', paddingVertical: 5, paddingHorizontal: 8, ...bold },
  row: { flexDirection: 'row', borderTopWidth: 0.5, borderTopColor: '#cbd5e1' },
  q: { width: '55%', paddingVertical: 4, paddingHorizontal: 8, color: '#334155' },
  a: { width: '45%', paddingVertical: 4, paddingHorizontal: 8 },
  foot: { position: 'absolute', bottom: 28, left: 40, right: 40, color: '#64748b', fontSize: 8 },
  sign: { marginTop: 18, flexDirection: 'row', justifyContent: 'space-between' },
})

export interface DeclarationPdfInput {
  def: DeclarationDefinition
  answers: Answers
  employeeName: string
  employeeNumber: string | null
  panLast4: string | null
  yearLabel: string
  statusLabel: string
  version: number
  proofs: { section: string; file_name: string }[]
  printedAt: string
}

export function DeclarationDocument(input: DeclarationPdfInput) {
  const { def, answers } = input
  const money = (n: number) => {
    const text = new Intl.NumberFormat(def.currency === 'INR' ? 'en-IN' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)
    return def.currency === 'INR' ? `${fontsAvailable ? '₹' : 'Rs.'} ${text}` : `$${text}`
  }
  return (
    <Document title={`${def.title} ${input.yearLabel} ${input.employeeName}`}>
      <Page size="A4" style={s.page}>
        <Text style={s.title}>{def.title}</Text>
        <Text style={s.sub}>{input.yearLabel}</Text>
        <View style={s.rule} />
        <View style={s.meta}>
          <View style={s.metaCell}><Text style={s.label}>Employee</Text><Text>{input.employeeName}</Text></View>
          <View style={s.metaCell}><Text style={s.label}>Employee number</Text><Text>{input.employeeNumber ?? '—'}</Text></View>
          {def.currency === 'INR' && <View style={s.metaCell}><Text style={s.label}>PAN</Text><Text>{input.panLast4 ? `•••••${input.panLast4}` : 'Not on record'}</Text></View>}
          <View style={s.metaCell}><Text style={s.label}>Status</Text><Text>{input.statusLabel} · version {input.version}</Text></View>
        </View>
        {def.steps.map((step) => (
          <View key={step.key} style={s.step} wrap={false}>
            <Text style={s.stepHead}>{step.title}</Text>
            {step.fields.map((f) => (
              <View key={f.key} style={s.row}>
                <Text style={s.q}>{f.label.replace(/ \((₹|\$)\)$/, '')}</Text>
                <Text style={s.a}>{displayValue(f, answers[step.key]?.[f.key], money)}</Text>
              </View>
            ))}
            {step.proofSection && (
              <View style={s.row}>
                <Text style={s.q}>Proofs attached</Text>
                <Text style={s.a}>{input.proofs.filter((p) => p.section === step.proofSection).map((p) => p.file_name).join(', ') || 'None'}</Text>
              </View>
            )}
          </View>
        ))}
        <View style={s.sign}>
          <Text>I declare that what is stated above is correct and complete.</Text>
          <Text>Signature: ____________________</Text>
        </View>
        <Text style={s.foot} fixed>
          A record of the declaration given to payroll in Druthion One, printed {input.printedAt}. It is not the government form itself.
        </Text>
      </Page>
    </Document>
  )
}
