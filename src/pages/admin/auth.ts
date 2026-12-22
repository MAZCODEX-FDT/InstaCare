import { ApiError } from '@/lib/api'
import type { Lang } from '@/data/types'

const MIN = 10 // same rule as public/api/index.php

export function passwordProblem(next: string, again: string, lang: Lang): string | null {
  if (next.length < MIN) return lang === 'ar' ? `كلمة السر لازم ${MIN} حروف أو أكتر` : `Use at least ${MIN} characters`
  if (next !== again) return lang === 'ar' ? 'الكلمتين مش زي بعض' : 'The two passwords do not match'
  return null
}

export function loginError(e: unknown, lang: Lang): string {
  const m: Record<string, [string, string]> = {
    wrong: ['كلمة السر غلط', 'Wrong password'],
    busy: ['محاولات كتير. استنى ربع ساعة وجرّب تاني.', 'Too many attempts. Wait 15 minutes and try again.'],
    link: ['الرابط ده اتستخدم قبل كده أو انتهى.', 'This link has expired or was already used.'],
    login: ['انتهت الجلسة. ادخل تاني.', 'Your session has ended. Sign in again.'],
    setup: ['لسه ما اتعملتش كلمة سر. افتح رابط الإعداد.', 'No password has been created yet. Open the setup link.'],
  }
  const [ar, en] = m[e instanceof ApiError ? e.code : ''] ?? ['مفيش اتصال بقاعدة البيانات. جرّب تاني.', 'Could not reach the clinic database. Please try again.']
  return lang === 'ar' ? ar : en
}
