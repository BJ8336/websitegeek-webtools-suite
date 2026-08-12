// BigInt (not Number) throughout, so this handles arbitrarily large
// integers without losing precision past 2^53 the way Number-based
// base-conversion tools typically do.
const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz'

export const BASES = [
  { key: 2, label: 'Binary' },
  { key: 8, label: 'Octal' },
  { key: 10, label: 'Decimal' },
  { key: 16, label: 'Hexadecimal' },
]

export function parseInBase(str, base) {
  const trimmed = str.trim()
  if (!trimmed) throw new Error('Enter a number')
  const negative = trimmed.startsWith('-')
  const body = (negative ? trimmed.slice(1) : trimmed).toLowerCase()
  if (!body) throw new Error('Enter a number')

  let value = 0n
  const bigBase = BigInt(base)
  for (const ch of body) {
    const digit = DIGITS.indexOf(ch)
    if (digit === -1 || digit >= base) {
      throw new Error(`"${ch}" is not a valid digit in base ${base}`)
    }
    value = value * bigBase + BigInt(digit)
  }
  return negative ? -value : value
}

export function formatInBase(value, base) {
  const negative = value < 0n
  const abs = negative ? -value : value
  const str = abs.toString(base)
  return negative ? `-${str}` : str
}
