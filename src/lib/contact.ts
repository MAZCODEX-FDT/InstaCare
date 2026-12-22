/** Egyptian number as typed in the dashboard (0151 510 1797, 02 2724 5647, +20…) → international digits, or '' if empty. */
export function intlNumber(raw: string) {
  const digits = raw.replace(/\D/g, '').replace(/^00/, '')
  if (!digits) return ''
  return digits.startsWith('0') ? `2${digits}` : digits
}

export const waLink = (raw: string) => { const n = intlNumber(raw); return n && `https://wa.me/${n}` }
export const telLink = (raw: string) => { const n = intlNumber(raw); return n && `tel:+${n}` }
