/**
 * Money for payroll. INR prints in Indian grouping (1,23,456.00) with the rupee sign; every other currency uses
 * thousands grouping. Formatting only, no arithmetic: amounts arrive already computed by the database.
 */

function localeFor(currency: string): string {
  return currency === 'INR' ? 'en-IN' : 'en-US'
}

export function formatMoney(amount: number | null | undefined, currency: string): string {
  if (amount == null || !Number.isFinite(Number(amount))) return '—'
  return new Intl.NumberFormat(localeFor(currency), { style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(amount))
}

/** From one lakh (INR) or one thousand (other currencies) up, an abbreviated form for cards and a donut centre: ₹1.23L, $1.2K. Below that, the full figure. */
export function formatMoneyCompact(amount: number | null | undefined, currency: string): string {
  if (amount == null || !Number.isFinite(Number(amount))) return '—'
  const value = Number(amount)
  const abs = Math.abs(value)
  const symbol = new Intl.NumberFormat(localeFor(currency), { style: 'currency', currency, maximumFractionDigits: 0 }).formatToParts(0).find((p) => p.type === 'currency')?.value ?? ''
  const trim = (n: number) => String(Number(n.toFixed(2)))
  const sign = value < 0 ? '-' : ''
  if (currency === 'INR') {
    if (abs >= 10_000_000) return `${sign}${symbol}${trim(abs / 10_000_000)}Cr`
    if (abs >= 100_000) return `${sign}${symbol}${trim(abs / 100_000)}L`
    return formatMoney(value, currency)
  }
  if (abs >= 1_000_000_000) return `${sign}${symbol}${trim(abs / 1_000_000_000)}B`
  if (abs >= 1_000_000) return `${sign}${symbol}${trim(abs / 1_000_000)}M`
  if (abs >= 1_000) return `${sign}${symbol}${trim(abs / 1_000)}K`
  return formatMoney(value, currency)
}
