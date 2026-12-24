/**
 * Built-in wording corrected since 22 Dec 2026 at the clinic's request, old text first.
 * Browsers that stored the old text get the new one; text edited in the dashboard is left alone.
 */
export const REWORDED: Record<string, string> = {
  'حشو تجميلي وعلاج عصب': 'حشو كومبوزيت وعلاج عصب',
  'Aesthetic fillings & root canal treatment': 'Composite fillings & root canal treatment',
  'الحشو التجميلي': 'حشو الكومبوزيت',
  'Aesthetic fillings': 'Composite fillings',
  'أشعة في نفس المكان': 'أشعة ديجيتال في العيادة',
  'X-ray on site': 'Digital X-ray in the clinic',
  'مش هتلف على مكان تاني عشان أشعة.': 'جهاز أشعة أسنان ديجيتال متنقل (بورتابل)، فمش هتلف على مكان تاني.',
  'No trip elsewhere for an X-ray.': 'A portable digital dental X-ray, so there is no trip elsewhere.',
  'The clinic is led by Dr. Ahmed Shokry, the center’s founder.': 'The clinic is led by Dr. Ahmed Shoukry, the center’s founder.',
  'تشخيص ومتابعة الضغط والسكر والجهاز الهضمي، مع معمل وأشعة جوه نفس المركز.': 'تشخيص ومتابعة الضغط والسكر والجهاز الهضمي، مع معمل جوه نفس المركز.',
  'Diagnosis and follow-up for blood pressure, diabetes and digestive health, with lab and imaging under the same roof.': 'Diagnosis and follow-up for blood pressure, diabetes and digestive health, with a lab under the same roof.',
  'آلام المفاصل والظهر وإصابات الملاعب، بتشخيص دقيق وأشعة جوه المركز.': 'آلام المفاصل والظهر وإصابات الملاعب، بتشخيص دقيق وخطة علاج واضحة.',
  'Joint and back pain and sports injuries, with precise diagnosis and in-house imaging.': 'Joint and back pain and sports injuries, with precise diagnosis and a clear treatment plan.',
  'Dr. Ahmed Shokry': 'Dr. Ahmed Shoukry',
  'Dr. Ahmed Shokry is a dentist and the founder of Insta care Medical Center in Mokattam. The idea for the center began in his own clinic: every patient should know their plan and its cost in writing before they start, and their appointment should be respected. He takes his time to examine and explain, shows you your X-ray, and agrees priorities with you to fit your time and budget.': 'Dr. Ahmed Shoukry is a dentist and the founder of Insta care Medical Center in Mokattam. The idea for the center began in his own clinic: every patient should know their plan and its cost in writing before they start, and their appointment should be respected. He takes his time to examine and explain, shows you your X-ray, and agrees priorities with you to fit your time and budget.',
  'الحشو التجميلي وعلاج العصب': 'حشو الكومبوزيت وعلاج العصب',
  'Aesthetic fillings and root canal treatment': 'Composite fillings and root canal treatment',
  'أشعة بانوراما': 'أشعة أسنان ديجيتال',
  'Panoramic X-ray': 'Digital dental X-ray',
  // 24 Dec 2026: full address confirmed by the clinic
  'الهضبة الوسطى، المقطم، القاهرة': 'المقطم، الهضبة الوسطى، الحي الخامس، شارع 33، بجوار كلية الصيدلة، أعلى كافيه Orbit',
  'El Hadaba El Wosta, Mokattam, Cairo': 'Mokattam, El Hadaba El Wosta, 5th District, Street 33, next to the Faculty of Pharmacy, above Orbit Cafe',
  // 24 Dec 2026: working hours confirmed by the clinic
  'المواعيد هتتعلن قريب': 'يوميًا من ١٠ صباحًا إلى ١١ مساءً، والجمعة من ٢ ظهرًا إلى ١١ مساءً',
  'Opening hours announced soon': 'Daily 10 AM – 11 PM, Friday 2 PM – 11 PM',
}

/** Swaps every text in stored content that is exactly an old built-in text. */
export function reword<T>(v: T): T {
  if (typeof v === 'string') return (Object.hasOwn(REWORDED, v) ? REWORDED[v] : v) as T
  if (Array.isArray(v)) return v.map(reword) as T
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, reword(x)])) as T
  return v
}
