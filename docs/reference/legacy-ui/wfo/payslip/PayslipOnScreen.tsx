import type { ReactNode } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { formatMoney, formatMoneyCompact } from './money'
import type { PayslipDocumentData } from './payslip-document'
import { payslipLogoUrl, pickPayslipLogo, type OrganizationLogo } from './payslip-logo'
import { buildPayslipView, monthYear, splitDeductions } from './payslip-view'
import './payslip.css'

/**
 * The payslip on screen, read from the same view model as the PDF (buildPayslipView) so the two cannot disagree.
 * Net pay against total deductions as shares of gross, Earnings and Deductions columns with totals, and the three
 * year-to-date cards. The donut is plain SVG (no chart dependency) and reads CSS variables, so it follows the theme.
 */
function Donut({ net, taxes, other, currency }: { net: number; taxes: number; other: number; currency: string }) {
  const total = net + taxes + other
  const r = 15.9155
  const pct = (n: number) => (total > 0 ? (n / total) * 100 : 0)
  const netPct = pct(net), taxPct = pct(taxes), otherPct = pct(other)
  return (
    <div className="ps-donut">
      <div className="ps-donut-centre" role="img" aria-label={`Net pay ${formatMoney(net, currency)} of ${formatMoney(total, currency)} gross`}>
        <svg viewBox="0 0 36 36" aria-hidden="true">
          <circle className="ps-donut-track" cx="18" cy="18" r={r} fill="none" strokeWidth="4" />
          <circle className="ps-donut-net" cx="18" cy="18" r={r} fill="none" strokeWidth="4" strokeDasharray={`${netPct} ${100 - netPct}`} />
          <circle className="ps-donut-tax" cx="18" cy="18" r={r} fill="none" strokeWidth="4" strokeDasharray={`${taxPct} ${100 - taxPct}`} strokeDashoffset={-netPct} />
          <circle className="ps-donut-ded" cx="18" cy="18" r={r} fill="none" strokeWidth="4" strokeDasharray={`${otherPct} ${100 - otherPct}`} strokeDashoffset={-(netPct + taxPct)} />
        </svg>
        <div><span>Net pay</span><strong>{formatMoneyCompact(net, currency)}</strong></div>
      </div>
      <div className="ps-legend">
        <div><span><i className="ps-dot" style={{ background: 'var(--ps-accent)' }} />Net pay</span><strong>{formatMoney(net, currency)}</strong></div>
        <div><span><i className="ps-dot" style={{ background: 'var(--ps-tax)' }} />Taxes and statutory</span><strong>{formatMoney(taxes, currency)}</strong></div>
        <div><span><i className="ps-dot" style={{ background: 'var(--ps-muted)' }} />Other deductions</span><strong>{formatMoney(other, currency)}</strong></div>
      </div>
    </div>
  )
}

export function PayslipOnScreen({ doc, actions, orgLogo }: { doc: PayslipDocumentData; actions?: ReactNode; orgLogo?: OrganizationLogo | null }) {
  const view = buildPayslipView(doc)
  const logoUrl = payslipLogoUrl(pickPayslipLogo(doc.template?.logo_path ?? null, orgLogo ?? null))
  const { snapshot: s, ytd } = doc
  const earnings = view.pairs.flatMap((p) => (p.earning ? [p.earning] : []))
  const deductions = view.pairs.flatMap((p) => (p.deduction ? [p.deduction] : []))
  const c = s.currency
  const split = splitDeductions(s.deductions, s.totals.total_deductions)
  return (
    <article className="ps-root" aria-label={`Payslip for ${monthYear(s.period.start)}`}>
      <header className="ps-head">
        <div>
          {logoUrl && <img className="ps-logo" src={logoUrl} alt={`${view.header.name} logo`} onError={(e) => { e.currentTarget.style.display = 'none' }} />}
          <h2>{monthYear(s.period.start)}</h2>
          <p>{s.employee.name} · {s.employee.number}</p>
          <p>Pay period {s.period.start} – {s.period.end}</p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="ps-chip"><CheckCircle2 size={14} aria-hidden="true" /> Published</span>
          {actions}
        </div>
      </header>

      <div className="ps-top">
        <div className="ps-card"><Donut net={s.totals.net} taxes={split.taxes} other={split.other} currency={c} /></div>
        <div className="ps-card">
          <h3>Net pay</h3>
          <strong style={{ fontSize: '1.6rem' }}>{view.net.net}</strong>
          {view.words && <p style={{ margin: '6px 0 0', fontSize: '0.85rem' }}>{view.words}</p>}
          <p style={{ margin: '6px 0 0', fontSize: '0.8rem', color: 'var(--ps-muted)' }}>{view.footnote}</p>
        </div>
      </div>

      <div className="ps-cols">
        <section className="ps-card" aria-label="Earnings">
          <h3>Earnings</h3>
          <ul className="ps-lines">{earnings.map((l, i) => <li key={`${l.label}-${i}`}><span>{l.label}</span><span>{l.amount}</span></li>)}</ul>
          <div className="ps-total"><span>Gross earnings</span><span>{view.grossRow.earnings}</span></div>
        </section>
        <section className="ps-card" aria-label="Deductions">
          <h3>Deductions</h3>
          <ul className="ps-lines">{deductions.map((l, i) => <li key={`${l.label}-${i}`}><span>{l.label}</span><span>{l.amount}</span></li>)}</ul>
          <div className="ps-total"><span>Total deductions</span><span>{view.grossRow.deductions}</span></div>
        </section>
      </div>

      <section className="ps-ytd" aria-label={`Year to date, ${ytd.label}`}>
        <div className="ps-card"><span>Gross · {ytd.label}</span><strong>{formatMoneyCompact(ytd.gross, c)}</strong><small>{ytd.payslip_count} payslip{ytd.payslip_count === 1 ? '' : 's'}</small></div>
        <div className="ps-card"><span>Deductions · {ytd.label}</span><strong>{formatMoneyCompact(ytd.deductions, c)}</strong><small>{view.variant === 'IN' ? `TDS ${formatMoneyCompact(ytd.tds, c)}` : ''}</small></div>
        <div className="ps-card"><span>Net · {ytd.label}</span><strong>{formatMoneyCompact(ytd.net, c)}</strong><small>Up to {ytd.to}</small></div>
      </section>
    </article>
  )
}
