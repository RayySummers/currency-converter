export function formatCurrency(value: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value)
}

// Rates run from fractions of a cent to thousands, so keep significant
// digits instead of fixed decimals.
export function formatRate(value: number): string {
  return new Intl.NumberFormat('en-US', {
    maximumSignificantDigits: 6,
  }).format(value)
}

export function formatChangePercent(percent: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'percent',
    signDisplay: 'exceptZero',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(percent / 100)
}

const AMOUNT_SEPARATOR = ','
// Display-only suffix on the amount inputs: the negative letter-spacing makes
// the last glyph overhang its advance, and the input clips at the content
// edge. A trailing thin space (U+2009) gives the ink room again.
export const AMOUNT_TRAILING_SPACE = '\u2009'
const RAW_AMOUNT = /^(\d+)(\.\d*)?$/

// Groups thousands in an amount while it is typed. Decimals stay exactly as
// entered, so "1234." shows as "1,234." instead of being rounded away.
export function formatAmountInput(raw: string): string {
  const match = RAW_AMOUNT.exec(raw)
  if (!match) return raw

  const [, whole, decimals = ''] = match
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, AMOUNT_SEPARATOR)}${decimals}`
}

export function toRawAmount(formatted: string): string {
  return formatted
    .split(AMOUNT_SEPARATOR)
    .join('')
    .split(AMOUNT_TRAILING_SPACE)
    .join('')
}

// Maps a caret in the formatted amount to the same spot in the raw amount.
export function toRawAmountCaret(formatted: string, caret: number): number {
  return toRawAmount(formatted.slice(0, caret)).length
}

// Maps a caret in the raw amount to the spot right after the same character
// in the formatted amount.
export function toFormattedAmountCaret(
  formatted: string,
  rawCaret: number,
): number {
  let seen = 0
  for (let index = 0; index < formatted.length; index++) {
    if (seen === rawCaret) return index
    if (formatted[index] !== AMOUNT_SEPARATOR) seen++
  }
  return formatted.length
}
