import { formatMoney } from '../../wfo/payslip/money'

/**
 * Two small charts for Payroll home, as plain SVG and CSS: every colour is a --dt-* token, so they re-theme with the MFIN skin and need no chart library.
 * Each carries a real text table for screen readers (the figures, not a description of a picture).
 */

export interface DonutSegment { label: string; value: number; color: string }

export function PayDonut({ segments, centerLabel, centerValue, currency }: { segments: DonutSegment[]; centerLabel: string; centerValue: string; currency: string }) {
  const total = segments.reduce((s, x) => s + x.value, 0)
  const r = 15.9155
  let offset = 0
  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="relative h-44 w-44 shrink-0">
        <svg viewBox="0 0 36 36" className="h-44 w-44" aria-hidden="true">
          <circle cx="18" cy="18" r={r} fill="none" stroke="var(--dt-surface-3)" strokeWidth="3.4" />
          {total > 0 && segments.map((s) => {
            const pct = (s.value / total) * 100
            const dash = Math.max(pct - 0.8, 0)
            const el = <circle key={s.label} cx="18" cy="18" r={r} fill="none" stroke={s.color} strokeWidth="3.4" strokeDasharray={`${dash} ${100 - dash}`} strokeDashoffset={-offset} transform="rotate(-90 18 18)" />
            offset += pct
            return el
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xs text-[var(--dt-text-muted)]">{centerLabel}</span>
          <strong className="mfin-figure text-lg text-[var(--dt-text)]">{centerValue}</strong>
        </div>
      </div>
      <ul className="flex flex-col gap-2 text-sm" aria-label="Pay by component">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm" style={{ background: s.color }} aria-hidden="true" />
            <span className="text-[var(--dt-text)]">{s.label}</span>
            <span className="ml-auto pl-4 text-[var(--dt-text-muted)]">{formatMoney(s.value, currency)}{total > 0 ? ` · ${Math.round((s.value / total) * 100)}%` : ''}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export interface BarPoint { key: string; label: string; value: number }

/** Bars of one number per month, newest on the right. The tallest bar is 100%; a zero month still draws a hairline so it is not mistaken for a missing month. */
export function TrendBars({ points, currency, caption }: { points: BarPoint[]; currency: string; caption: string }) {
  const max = Math.max(...points.map((p) => p.value), 0)
  return (
    <div>
      <div className="flex h-40 items-end gap-2" aria-hidden="true">
        {points.map((p) => (
          <div key={p.key} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
            <div className="w-full max-w-10 rounded-t bg-[var(--dt-accent)]" style={{ height: `${max > 0 ? Math.max((p.value / max) * 100, 1) : 1}%` }} title={`${p.label}: ${formatMoney(p.value, currency)}`} />
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-2 text-[11px] text-[var(--dt-text-muted)]" aria-hidden="true">
        {points.map((p) => <span key={p.key} className="min-w-0 flex-1 truncate text-center">{p.label}</span>)}
      </div>
      <table className="sr-only">
        <caption>{caption}</caption>
        <thead><tr><th scope="col">Month</th><th scope="col">Net pay</th></tr></thead>
        <tbody>{points.map((p) => <tr key={p.key}><th scope="row">{p.label}</th><td>{formatMoney(p.value, currency)}</td></tr>)}</tbody>
      </table>
    </div>
  )
}
