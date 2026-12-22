import type { Lang } from '@/data/types'

/** Times are stored as "17:00" and shown on a 12-hour clock: "5:00 PM", or "5:00 م" in Arabic. */
export function time12(hhmm: string, lang: Lang) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm)
  if (!m) return hhmm
  const h = Number(m[1])
  const half = lang === 'ar' ? (h < 12 ? 'ص' : 'م') : h < 12 ? 'AM' : 'PM'
  return `${h % 12 || 12}:${m[2]} ${half}`
}
