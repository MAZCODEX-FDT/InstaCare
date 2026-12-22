import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { L10n, Lang } from './data/types'

const dict = {
  nav_home: { ar: 'الرئيسية', en: 'Home' },
  nav_specialties: { ar: 'التخصصات', en: 'Specialties' },
  nav_doctors: { ar: 'الأطباء', en: 'Doctors' },
  nav_center: { ar: 'المركز', en: 'The Center' },
  nav_contact: { ar: 'تواصل معنا', en: 'Contact' },
  nav_packages: { ar: 'الباكدجات', en: 'Packages' },
  book: { ar: 'احجز ميعادك', en: 'Book a visit' },
  book_now: { ar: 'احجز ميعادك', en: 'Book now' },
  book_short: { ar: 'احجز', en: 'Book' },
  whatsapp: { ar: 'كلمنا واتساب', en: 'WhatsApp us' },
  call_us: { ar: 'اتصل بنا', en: 'Call us' },
  hero_eyebrow: { ar: 'الهضبة الوسطى · المقطم', en: 'El Hadaba El Wosta · Mokattam' },
  hero_title_1: { ar: 'كل دكاترتك تحت سقف واحد', en: 'Your doctors, under one roof' },
  hero_title_2: { ar: 'ميعادك محدد، وسعرك معروف قبل ما تبدأ', en: 'A set appointment, and a known cost before you begin' },
  hero_rotate_pre: { ar: 'رعاية متخصصة في', en: 'Specialist care in' },
  hero_sub: {
    ar: 'مركز طبي متعدد التخصصات، فيه معمل وأشعة أسنان، ومواعيد مظبوطة بدل «تعالى واستنى دورك».',
    en: 'A multi-specialty medical center with its own lab and dental X-ray, and appointments that run on time instead of “come and wait your turn”.',
  },
  explore: { ar: 'اكتشف التخصصات', en: 'Explore specialties' },
  scroll: { ar: 'انزل', en: 'Scroll' },
  promise_eyebrow: { ar: 'وعدنا ليك', en: 'Our promise' },
  promise_title: { ar: 'تلات حاجات بنلتزم بيها في كل زيارة', en: 'Three things we commit to on every visit' },
  p1_t: { ar: 'ميعاد محدد', en: 'A set appointment' },
  p1_d: { ar: 'بنأكد حجزك ونفكّرك قبلها بيوم، فتدخل في ميعادك.', en: 'We confirm your booking and remind you the day before, so you are seen on time.' },
  p2_t: { ar: 'سعر معروف', en: 'A known cost' },
  p2_d: { ar: 'بعد كل كشف بتاخد خطة علاج مكتوبة بسعرها، قبل ما نبدأ أي حاجة.', en: 'After every consultation you get a written, priced treatment plan before anything starts.' },
  p3_t: { ar: 'مكان واحد', en: 'One place' },
  p3_d: { ar: 'عيادات ومعمل وأشعة أسنان في نفس المكان، وتقدر تشوف أكتر من تخصص في نفس اليوم.', en: 'Clinics, lab and dental X-ray in one building, and you can see more than one specialty on the same day.' },
  center_eyebrow: { ar: 'المركز', en: 'The center' },
  center_title: { ar: 'مساحة هادية، مصممة على راحتك', en: 'A calm space, designed around you' },
  center_body: {
    ar: 'من لحظة دخولك لحد ما تخرج بخطتك: استقبال هادي، انتظار قصير، ودكتور بياخد وقته معاك.',
    en: 'From the moment you arrive until you leave with your plan: a quiet welcome, a short wait, and a doctor who takes their time with you.',
  },
  spec_eyebrow: { ar: 'التخصصات', en: 'Specialties' },
  spec_title: { ar: 'اختار التخصص اللي محتاجه', en: 'Find the care you need' },
  spec_hint: { ar: 'اختار تخصص عشان تعرف أكتر', en: 'Choose a specialty to learn more' },
  view: { ar: 'اعرف أكتر', en: 'Discover' },
  doctors_eyebrow: { ar: 'الأطباء', en: 'Our doctors' },
  doctors_title: { ar: 'وجه تعرفه لكل تخصص', en: 'A familiar face for every specialty' },
  doctor_photo_soon: { ar: 'الصورة قريبًا', en: 'Photo coming soon' },
  journey_eyebrow: { ar: 'رحلتك معانا', en: 'Your visit' },
  journey_title: { ar: 'من أول رسالة لحد المتابعة', en: 'From first message to follow-up' },
  j1_t: { ar: 'احجز', en: 'Book' }, j1_d: { ar: 'من الموقع أو واتساب، وبتوصلك رسالة تأكيد.', en: 'Online or on WhatsApp, with a confirmation message.' },
  j2_t: { ar: 'تذكير', en: 'Reminder' }, j2_d: { ar: 'رسالة قبل ميعادك بيوم عشان متنساش.', en: 'A message the day before, so you don’t forget.' },
  j3_t: { ar: 'الكشف', en: 'Consultation' }, j3_d: { ar: 'دكتور بياخد وقته معاك، ومعمل وأشعة أسنان لو احتجت.', en: 'A doctor who takes their time, with a lab and dental X-ray if you need them.' },
  j4_t: { ar: 'خطة مكتوبة', en: 'Written plan' }, j4_d: { ar: 'خطوات العلاج وسعرها قبل ما تبدأ أي حاجة.', en: 'Treatment steps and their cost before anything begins.' },
  j5_t: { ar: 'متابعة', en: 'Follow-up' }, j5_d: { ar: 'بنتابع معاك بعد الزيارة، ولو محتاج تخصص تاني موجود.', en: 'We check in after your visit, and any other specialty is right here.' },
  stats_1: { ar: 'تخصصات', en: 'Specialties' },
  stats_2: { ar: 'معمل وأشعة أسنان جوه المركز', en: 'Lab & dental X-ray on site' },
  stats_3: { ar: 'من الكشوفات بخطة مكتوبة', en: 'Of visits end with a written plan' },
  stats_4: { ar: 'تذكير قبل ميعادك', en: 'Reminder before your visit' },
  faq_title: { ar: 'أسئلة بتتسأل كتير', en: 'Common questions' },
  cta_title: { ar: 'ميعادك مستنيك', en: 'Your appointment is waiting' },
  cta_body: { ar: 'احجز في دقيقة، وهنأكدلك الميعاد على واتساب.', en: 'Book in a minute, and we’ll confirm your time on WhatsApp.' },
  footer_rights: { ar: 'كل الحقوق محفوظة', en: 'All rights reserved' },
  footer_disclaimer: { ar: 'المعلومات على الموقع للتوعية، والتشخيص بيكون بعد الكشف.', en: 'Information on this site is for awareness; diagnosis follows a consultation.' },
  services: { ar: 'الخدمات', en: 'Services' },
  doctors_in: { ar: 'أطباء التخصص', en: 'Your doctors' },
  doctor_soon: { ar: 'الحجز متاح من دلوقتي. احجز ميعادك، وهنأكد معاك اسم الدكتور.', en: 'Booking is open now. Choose your time and we will confirm your doctor with you.' },
  doctor_confirm: { ar: 'هنأكد معاك اسم الدكتور مع الميعاد.', en: 'We will confirm your doctor along with your appointment.' },
  consult_fee: { ar: 'سعر الكشف', en: 'Consultation fee' },
  egp: { ar: 'جنيه', en: 'EGP' },
  fee_in_reply: { ar: 'سعر الكشف بيوصلك في رسالة التأكيد', en: 'The consultation fee is shared in your confirmation message' },
  other_specs: { ar: 'تخصصات تانية', en: 'Other specialties' },
  // booking
  b_title: { ar: 'احجز ميعادك', en: 'Book your visit' },
  b_sub: { ar: 'اختار التخصص والميعاد المناسب، وهنأكد معاك على واتساب.', en: 'Choose a specialty and a time, and we will confirm with you on WhatsApp.' },
  b_step1: { ar: 'التخصص', en: 'Specialty' },
  b_step2: { ar: 'الميعاد', en: 'Time' },
  b_step3: { ar: 'بياناتك', en: 'Your details' },
  b_name: { ar: 'الاسم', en: 'Full name' },
  b_phone: { ar: 'رقم الموبايل', en: 'Mobile number' },
  b_first: { ar: 'أول زيارة للمركز', en: 'First visit to the center' },
  b_conditions: { ar: 'هل لديك أمراض مزمنة؟', en: 'Do you have any chronic conditions?' },
  b_conditions_hint: { ar: 'اختياري، ويمكنك اختيار أكثر من مرض. يطّلع عليها فريق المركز فقط.', en: 'Optional. Choose as many as apply. Only the clinic team sees this.' },
  b_pregnant: { ar: 'أنا حامل', en: 'I am pregnant' },
  b_notes: { ar: 'ملاحظات إضافية (اختياري)', en: 'Extra notes (optional)' },
  b_notes_ph: { ar: 'مثل: أدوية تتناولها، حساسية، أو مرض غير موجود في القائمة', en: 'For example: medicines you take, allergies, or a condition not listed' },
  b_date: { ar: 'اليوم', en: 'Date' },
  b_slot: { ar: 'الساعة', en: 'Time' },
  b_any_doctor: { ar: 'أي دكتور متاح', en: 'Any available doctor' },
  next: { ar: 'التالي', en: 'Continue' },
  back: { ar: 'رجوع', en: 'Back' },
  confirm: { ar: 'تأكيد الحجز', en: 'Confirm booking' },
  b_done_t: { ar: 'استلمنا طلبك', en: 'Request received' },
  b_done_d: { ar: 'هنبعتلك على واتساب نأكد الميعاد. شكرًا لثقتك.', en: 'We’ll message you on WhatsApp to confirm your time. Thank you for your trust.' },
  b_err_phone: { ar: 'اكتب رقم موبايل مصري صحيح (11 رقم)', en: 'Enter a valid Egyptian mobile number (11 digits)' },
  b_err_name: { ar: 'اكتب الاسم', en: 'Please enter your name' },
  contact_title: { ar: 'هنستقبلك في المقطم', en: 'We look forward to welcoming you' },
  address: { ar: 'العنوان', en: 'Address' },
  hours: { ar: 'المواعيد', en: 'Hours' },
  phone: { ar: 'التليفون', en: 'Phone' },
  soon: { ar: 'قريبًا', en: 'Coming soon' },
  open_map: { ar: 'افتح الخريطة', en: 'Open in Maps' },
  all_specs: { ar: 'كل التخصصات', en: 'All specialties' },
  opening_in: { ar: 'باقي على الافتتاح', en: 'Opening in' },
  days: { ar: 'يوم', en: 'days' },
} satisfies Record<string, L10n>

export type Key = keyof typeof dict

interface I18n {
  lang: Lang
  dir: 'rtl' | 'ltr'
  setLang: (l: Lang) => void
  t: (k: Key) => string
  l: (v: L10n | undefined) => string
}

const Ctx = createContext<I18n | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    try { return (localStorage.getItem('instacare:lang') as Lang) || 'ar' } catch { return 'ar' }
  })
  const dir = lang === 'ar' ? 'rtl' : 'ltr'
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = dir
    try { localStorage.setItem('instacare:lang', lang) } catch { /* ignore */ }
  }, [lang, dir])
  const value: I18n = {
    lang, dir, setLang: setLangState,
    t: (k) => dict[k][lang],
    l: (v) => (v ? v[lang] || v.ar || v.en : ''),
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useI18n() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useI18n outside provider')
  return c
}
