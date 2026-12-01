import { Document, Font, Image, Page, Polygon, StyleSheet, Svg, Text, View } from '@react-pdf/renderer'
import { fontsAvailable, notoBold, notoRegular } from './payslip-fonts'
import type { PayslipView } from './payslip-view'

/**
 * THE payslip PDF: A4 portrait, from the owner's sample payslip. Layout only; what it says is decided in buildPayslipView.
 * Rows never split across pages. Colours are literal here because a PDF has no CSS variables.
 * Fonts: Noto Sans Regular and Bold from ./assets (registered locally, no remote URL) so the rupee sign prints; if the
 * files are absent the document uses Helvetica and the view builder is asked for 'Rs.'.
 */

if (fontsAvailable) Font.register({ family: 'NotoSans', fonts: [{ src: notoRegular!, fontWeight: 400 }, { src: notoBold!, fontWeight: 700 }] })
const FAMILY = fontsAvailable ? 'NotoSans' : 'Helvetica'
const BOLD = fontsAvailable ? 'NotoSans' : 'Helvetica-Bold'
const boldStyle = fontsAvailable ? { fontFamily: FAMILY, fontWeight: 700 as const } : { fontFamily: BOLD }

Font.registerHyphenationCallback((word) => (word.length > 24 ? word.match(/.{1,24}/g) ?? [word] : [word]))

const BLUE = '#1d4ed8'
const DARK = '#1e3a8a'
const LIGHT = '#dbeafe'
const GREY = '#64748b'
const LINE = '#94a3b8'

const s = StyleSheet.create({
  page: { paddingTop: 36, paddingHorizontal: 40, paddingBottom: 84, fontSize: 9.5, fontFamily: FAMILY, color: '#0f172a' },
  corner: { position: 'absolute', top: 0, right: 0, width: 90, height: 90 },
  company: { textAlign: 'center', fontSize: 14, letterSpacing: 0.5, marginBottom: 4, ...boldStyle },
  grey: { textAlign: 'center', color: GREY, fontSize: 8.5 },
  rule: { height: 1.5, backgroundColor: BLUE, marginTop: 8, marginBottom: 14 },
  table: { borderWidth: 1, borderColor: LINE },
  titleRow: { backgroundColor: LIGHT, paddingVertical: 6, paddingHorizontal: 8, borderBottomWidth: 1, borderBottomColor: LINE },
  titleText: { textAlign: 'center', ...boldStyle },
  row: { flexDirection: 'row', borderBottomWidth: 0.5, borderBottomColor: LINE },
  cell: { paddingVertical: 4, paddingHorizontal: 8, flexGrow: 1, flexShrink: 1, flexBasis: 0 },
  label: { color: GREY },
  head: { flexDirection: 'row', backgroundColor: DARK },
  headCell: { paddingVertical: 5, paddingHorizontal: 8, flexGrow: 1, flexShrink: 1, flexBasis: 0, color: '#fff', ...boldStyle },
  right: { textAlign: 'right' },
  band: { flexDirection: 'row', backgroundColor: LIGHT, borderBottomWidth: 0.5, borderBottomColor: LINE },
  netTitle: { backgroundColor: LIGHT, paddingVertical: 4, paddingHorizontal: 8, borderBottomWidth: 0.5, borderBottomColor: LINE, ...boldStyle },
  payable: { backgroundColor: LIGHT, paddingVertical: 8, paddingHorizontal: 8, borderBottomWidth: 0.5, borderBottomColor: LINE, flexDirection: 'row', justifyContent: 'space-between' },
  payableLine: { textAlign: 'center', paddingVertical: 6, paddingHorizontal: 8, ...boldStyle },
  foot: { color: GREY, fontSize: 8, marginTop: 6 },
  remarks: { marginTop: 8 },
  footer: { marginTop: 14, textAlign: 'center', color: GREY, fontSize: 8.5 },
  bottom: { position: 'absolute', bottom: 24, left: 40, right: 40 },
  bottomRule: { height: 1.5, backgroundColor: BLUE, marginTop: 6 },
  // 40 mm wide at most (113 pt) and 16 mm high (45 pt): a wide wordmark fills the width, a square mark is 16 mm. Never stretched.
  logo: { width: 113, height: 45, objectFit: 'contain', objectPosition: 'left' },
})

function Chevrons() {
  // Three blue chevrons drawn in SVG, used when the template has no readable logo.
  return (
    <Svg width={36} height={26} viewBox="0 0 36 26">
      <Polygon points="0,0 8,0 18,13 8,26 0,26 10,13" fill={BLUE} />
      <Polygon points="10,0 18,0 28,13 18,26 10,26 20,13" fill="#3b82f6" />
      <Polygon points="20,0 28,0 36,13 28,26 20,26 30,13" fill="#93c5fd" />
    </Svg>
  )
}

export function PayslipDocument({ view, logo }: { view: PayslipView; logo: string | null }) {
  const v = view
  const registrationAndAddress = [...v.header.address, ...(v.header.registration ? [v.header.registration] : [])]
  return (
    <Document title={v.title} author={v.header.name}>
      <Page size="A4" style={s.page}>
        <Svg style={s.corner} viewBox="0 0 90 90"><Polygon points="0,0 90,0 90,90" fill={BLUE} /></Svg>
        <Text style={s.company}>{v.header.name.toUpperCase()}</Text>
        {registrationAndAddress.map((line, i) => <Text key={i} style={s.grey}>{line}</Text>)}
        <View style={s.rule} />

        <View style={s.table}>
          <View style={s.titleRow}><Text style={s.titleText}>{v.title}</Text></View>
          <View style={s.row}><Text style={[s.cell, boldStyle]}>Employee Pay Summary</Text></View>
          <View style={s.row} wrap={false}>
            <View style={s.cell}><Text><Text style={s.label}>Employee Name: </Text>{v.summary.employeeName}</Text></View>
            <View style={s.cell}>
              {v.summary.paidDays != null ? <Text><Text style={s.label}>Paid Days: </Text>{v.summary.paidDays}</Text>
                : v.summary.currency != null ? <Text><Text style={s.label}>Currency: </Text>{v.summary.currency}</Text> : null}
            </View>
          </View>
          <View style={s.row} wrap={false}>
            <View style={s.cell}><Text><Text style={s.label}>Employee ID: </Text>{v.summary.employeeNumber}</Text></View>
            <View style={s.cell}>{v.summary.lopDays != null && <Text><Text style={s.label}>LOP Days: </Text>{v.summary.lopDays}</Text>}</View>
          </View>

          <View style={s.head} wrap={false}>
            <Text style={s.headCell}>EARNINGS</Text><Text style={[s.headCell, s.right]}>AMOUNT</Text>
            <Text style={s.headCell}>DEDUCTIONS</Text><Text style={[s.headCell, s.right]}>AMOUNT</Text>
          </View>
          {v.pairs.map((pair, i) => (
            <View key={i} style={s.row} wrap={false}>
              <Text style={s.cell}>{pair.earning?.label ?? ''}</Text><Text style={[s.cell, s.right]}>{pair.earning?.amount ?? ''}</Text>
              <Text style={s.cell}>{pair.deduction?.label ?? ''}</Text><Text style={[s.cell, s.right]}>{pair.deduction?.amount ?? ''}</Text>
            </View>
          ))}
          <View style={s.band} wrap={false}>
            <Text style={[s.cell, boldStyle]}>Gross Earnings</Text><Text style={[s.cell, s.right, boldStyle]}>{v.grossRow.earnings}</Text>
            <Text style={[s.cell, boldStyle]}>Total Deductions</Text><Text style={[s.cell, s.right, boldStyle]}>{v.grossRow.deductions}</Text>
          </View>

          <View wrap={false}>
            <Text style={s.netTitle}>NETPAY</Text>
            <View style={s.row}><Text style={s.cell}>Gross Earnings</Text><Text style={[s.cell, s.right]}>{v.net.gross}</Text></View>
            <View style={s.row}><Text style={s.cell}>Total Deductions</Text><Text style={[s.cell, s.right]}>{v.net.deductions}</Text></View>
            <View style={s.row}><Text style={[s.cell, boldStyle]}>Net Pay</Text><Text style={[s.cell, s.right, boldStyle]}>{v.net.net}</Text></View>
            <View style={s.payable}><Text style={[boldStyle, { fontSize: 11 }]}>Total Net Payable</Text><Text style={[boldStyle, { fontSize: 11 }]}>{v.net.net}</Text></View>
            <Text style={s.payableLine}>{v.netPayableLine}</Text>
          </View>
        </View>
        <Text style={s.foot}>{v.footnote}</Text>
        {v.remarks && <View style={s.remarks} wrap={false}><Text><Text style={s.label}>Remarks: </Text>{v.remarks}</Text></View>}
        {v.footer && <Text style={s.footer}>{v.footer}</Text>}

        <View style={s.bottom} fixed>
          {logo ? <Image src={logo} style={s.logo} /> : <Chevrons />}
          <View style={s.bottomRule} />
        </View>
      </Page>
    </Document>
  )
}
