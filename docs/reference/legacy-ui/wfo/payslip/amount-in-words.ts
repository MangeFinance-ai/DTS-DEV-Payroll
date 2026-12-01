/**
 * Amount in words, Indian numbering (Crore, Lakh, Thousand, Hundred), ending 'Only'.
 * 14760 -> 'Fourteen Thousand Seven Hundred Sixty Only'; 100000 -> 'One Lakh Only'; paise: 'and Fifty Paise'.
 * The US variant of the payslip prints no words row, so this is only called for INR.
 */

const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen',
  'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen']
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']

function underThousand(n: number): string {
  const parts: string[] = []
  if (n >= 100) { parts.push(`${ONES[Math.floor(n / 100)]} Hundred`); n %= 100 }
  if (n >= 20) { parts.push(n % 10 ? `${TENS[Math.floor(n / 10)]} ${ONES[n % 10]}` : TENS[Math.floor(n / 10)]) }
  else if (n > 0) parts.push(ONES[n])
  return parts.join(' ')
}

function wholeNumberWords(n: number): string {
  if (n === 0) return 'Zero'
  const units: [number, string][] = [[10_000_000, 'Crore'], [100_000, 'Lakh'], [1_000, 'Thousand']]
  const parts: string[] = []
  for (const [size, name] of units) {
    if (n >= size) { parts.push(`${wholeNumberWords(Math.floor(n / size))} ${name}`); n %= size }
  }
  if (n > 0) parts.push(underThousand(n))
  return parts.join(' ')
}

export function amountInWords(amount: number): string {
  const cents = Math.round(Math.abs(amount) * 100)
  const whole = Math.floor(cents / 100)
  const paise = cents % 100
  const base = wholeNumberWords(whole)
  return paise ? `${base} and ${wholeNumberWords(paise)} Paise Only` : `${base} Only`
}
