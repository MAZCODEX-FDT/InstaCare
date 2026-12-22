import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'
import type { BookingStatus, EnquiryOutcome, L10n } from '@/data/types'
import { useI18n } from '@/i18n'
import { time12 } from '@/lib/time'

export const A = {
  // admin copy
  overview: { ar: 'نظرة عامة', en: 'Overview' },
  bookings: { ar: 'الحجوزات', en: 'Bookings' },
  enquiries: { ar: 'الاستفسارات', en: 'Enquiries' },
  schedule: { ar: 'الجدول', en: 'Schedule' },
  doctors: { ar: 'الأطباء', en: 'Doctors' },
  specialties: { ar: 'التخصصات', en: 'Specialties' },
  packages: { ar: 'الباكدجات', en: 'Packages' },
  settings: { ar: 'إعدادات الموقع', en: 'Site settings' },
  view_site: { ar: 'عرض الموقع', en: 'View site' },
  logout: { ar: 'خروج', en: 'Log out' },
  search: { ar: 'بحث بالاسم أو الرقم', en: 'Search name or phone' },
  all: { ar: 'الكل', en: 'All' },
  add: { ar: 'إضافة', en: 'Add' },
  save: { ar: 'حفظ', en: 'Save' },
  cancel: { ar: 'إلغاء', en: 'Cancel' },
  delete: { ar: 'حذف', en: 'Delete' },
  edit: { ar: 'تعديل', en: 'Edit' },
  export: { ar: 'تصدير CSV', en: 'Export CSV' },
  name: { ar: 'الاسم', en: 'Name' },
  phone: { ar: 'الموبايل', en: 'Phone' },
  specialty: { ar: 'التخصص', en: 'Specialty' },
  doctor: { ar: 'الدكتور', en: 'Doctor' },
  date: { ar: 'التاريخ', en: 'Date' },
  time: { ar: 'الساعة', en: 'Time' },
  status: { ar: 'الحالة', en: 'Status' },
  source: { ar: 'المصدر', en: 'Source' },
  reminder: { ar: 'تذكير', en: 'Reminder' },
  first: { ar: 'أول مرة؟', en: 'First time?' },
  notes: { ar: 'ملاحظات', en: 'Notes' },
  conditions: { ar: 'أمراض مزمنة', en: 'Chronic conditions' },
  pregnant: { ar: 'حامل', en: 'Pregnant' },
  response: { ar: 'وقت الرد (دقايق)', en: 'Response (min)' },
  outcome: { ar: 'النتيجة', en: 'Outcome' },
  booked: { ar: 'حجز؟', en: 'Booked?' },
  attended: { ar: 'حضر؟', en: 'Attended?' },
  followup: { ar: 'متابعة 24 ساعة', en: '24h follow-up' },
  dayBefore: { ar: 'تذكير قبلها بيوم', en: 'Day-before reminder' },
  review: { ar: 'طلب تقييم', en: 'Review asked' },
  referral: { ar: 'سؤال التحويل', en: 'Referral asked' },
  pending: { ar: 'بانتظار تأكيد المركز', en: 'Awaiting center confirmation' },
  published: { ar: 'منشور', en: 'Published' },
  hidden: { ar: 'مخفي', en: 'Hidden' },
  empty: { ar: 'مفيش بيانات لسه', en: 'Nothing here yet' },
} satisfies Record<string, L10n>

export const STATUS: Record<BookingStatus, { l: L10n; c: string }> = {
  new: { l: { ar: 'جديد', en: 'New' }, c: 'bg-sky-100 text-sky-800' },
  confirmed: { l: { ar: 'مؤكد', en: 'Confirmed' }, c: 'bg-indigo-100 text-indigo-800' },
  attended: { l: { ar: 'حضر', en: 'Attended' }, c: 'bg-emerald-100 text-emerald-800' },
  no_show: { l: { ar: 'ما حضرش', en: 'No-show' }, c: 'bg-amber-100 text-amber-800' },
  cancelled: { l: { ar: 'اتلغى', en: 'Cancelled' }, c: 'bg-rose-100 text-rose-700' },
}

export const OUTCOME: Record<EnquiryOutcome, L10n> = {
  booked: { ar: 'حجز', en: 'Booked' },
  awaiting: { ar: 'مستني رد', en: 'Awaiting reply' },
  no_reply: { ar: 'مفيش رد', en: 'No reply' },
  not_interested: { ar: 'مش مهتم', en: 'Not interested' },
  price: { ar: 'السعر', en: 'Price' },
  time: { ar: 'الميعاد مش مناسب', en: 'Time unsuitable' },
  other: { ar: 'تاني', en: 'Other' },
}

export const SOURCES = ['إعلان أسنان', 'إعلان جلدية', 'إعلان تخسيس', 'Google', 'تحويل داخلي', 'ترشيح', 'بوست / Reel', 'الموقع', 'تاني']

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-3xl border border-ink/[0.07] bg-white p-6 shadow-[0_1px_0_rgba(34,40,49,.03),0_20px_40px_-30px_rgba(34,40,49,.25)] ${className}`}>{children}</div>
}

export function PageHead({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div>
        <h1 className="font-display text-3xl md:text-4xl">{title}</h1>
        {sub && <p className="mt-1 text-sm text-ink/55">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function Btn({ children, onClick, variant = 'dark', type = 'button', className = '', disabled }: { children: ReactNode; onClick?: () => void; variant?: 'dark' | 'ghost' | 'brand' | 'danger'; type?: 'button' | 'submit'; className?: string; disabled?: boolean }) {
  const v = {
    dark: 'bg-ink text-ivory hover:bg-pine',
    brand: 'bg-brand text-ink hover:bg-brand-soft',
    ghost: 'border border-ink/15 bg-white hover:border-ink/40',
    danger: 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100',
  }[variant]
  return <button type={type} onClick={onClick} disabled={disabled} className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition disabled:opacity-60 ${v} ${className}`}>{children}</button>
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-3 text-sm">
      <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className={`relative h-6 w-11 rounded-full transition ${on ? 'bg-brand' : 'bg-ink/15'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? 'start-[22px]' : 'start-0.5'}`} />
      </button>
      {label}
    </label>
  )
}

const HALF_HOURS = Array.from({ length: 33 }, (_, i) => `${String(8 + (i >> 1)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`).filter((x) => x < '24:00')

/** Time picker on a 12-hour clock, whatever clock the computer uses. */
export function TimeSelect({ value, onChange, optional }: { value: string; onChange: (v: string) => void; optional?: boolean }) {
  const { lang } = useI18n()
  const list = value && !HALF_HOURS.includes(value) ? [...HALF_HOURS, value].sort() : HALF_HOURS
  return (
    <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
      {(optional || !value) && <option value="">—</option>}
      {list.map((x) => <option key={x} value={x}>{time12(x, lang)}</option>)}
    </select>
  )
}

export function Field({ label, children, className = '' }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-semibold text-ink/55">{label}</span>
      {children}
    </label>
  )
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const on = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 backdrop-blur-sm md:items-center md:p-6" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} data-lenis-prevent className={`max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-ivory p-6 md:rounded-3xl md:p-8 ${wide ? 'max-w-3xl' : 'max-w-lg'}`}>
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-2xl">{title}</h2>
          <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full hover:bg-ink/5"><X className="h-5 w-5" /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Check({ v, onChange }: { v: boolean | null; onChange?: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange?.(!v)} className={`grid h-6 w-6 place-items-center rounded-md border text-xs transition ${v ? 'border-brand bg-brand text-ink' : 'border-ink/20 bg-white text-transparent hover:border-ink/40'}`}>✓</button>
  )
}

export function toCSV(rows: Record<string, unknown>[]) {
  if (!rows.length) return ''
  const keys = Object.keys(rows[0])
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
  return '﻿' + [keys.join(','), ...rows.map((r) => keys.map((k) => esc(r[k])).join(','))].join('\n')
}

export function download(name: string, text: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }))
  a.download = name
  a.click()
  URL.revokeObjectURL(a.href)
}
