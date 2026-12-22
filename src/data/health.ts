import type { L10n } from './types'

/**
 * Chronic conditions a patient can tick when booking. The ids are saved in the
 * database: keep them in step with CONDITIONS in public/api/index.php.
 */
export const NO_CONDITION = 'none'
export const CONDITIONS: { id: string; name: L10n }[] = [
  { id: NO_CONDITION, name: { ar: 'لا يوجد', en: 'None' } },
  { id: 'diabetes', name: { ar: 'السكري', en: 'Diabetes' } },
  { id: 'hypertension', name: { ar: 'ضغط الدم المرتفع', en: 'High blood pressure' } },
  { id: 'heart', name: { ar: 'أمراض القلب', en: 'Heart disease' } },
  { id: 'asthma', name: { ar: 'الربو أو أمراض الصدر', en: 'Asthma or chest disease' } },
  { id: 'thyroid', name: { ar: 'الغدة الدرقية', en: 'Thyroid disease' } },
  { id: 'kidney', name: { ar: 'أمراض الكلى', en: 'Kidney disease' } },
  { id: 'liver', name: { ar: 'أمراض الكبد', en: 'Liver disease' } },
  { id: 'blood', name: { ar: 'سيولة أو أمراض الدم', en: 'Bleeding or blood disorder' } },
  { id: 'epilepsy', name: { ar: 'الصرع', en: 'Epilepsy' } },
  { id: 'other', name: { ar: 'مرض آخر', en: 'Other' } },
]

/** Ticks or unticks one condition. "None" and real conditions exclude each other. */
export function toggleCondition(list: string[], id: string): string[] {
  if (list.includes(id)) return list.filter((x) => x !== id)
  return id === NO_CONDITION ? [id] : [...list.filter((x) => x !== NO_CONDITION), id]
}
