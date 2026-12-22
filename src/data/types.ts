export type Lang = 'ar' | 'en'
export type L10n = { ar: string; en: string }

export interface Specialty {
  id: string
  slug: string
  order: number
  name: L10n
  tagline: L10n
  intro: L10n
  services: L10n[]
  faqs: { q: L10n; a: L10n }[]
  /** Optional long-form content for the specialty page. */
  forWhom?: L10n[]
  visit?: { t: L10n; d: L10n }[]
  prep?: L10n[]
  /** Each treatment explained in a sentence or two. */
  treatments?: { t: L10n; d: L10n }[]
  why?: { t: L10n; d: L10n }[]
  aftercare?: L10n[]
  image: string
  doctorIds: string[]
  /** Consultation fee in EGP. Shown on the site only when showPrice is true (center must approve). */
  consultFee: number | null
  showPrice: boolean
  featured: boolean
  published: boolean
  /** True until the center confirms this specialty name (requests doc, item 5). */
  pendingConfirmation: boolean
}

export interface Doctor {
  id: string
  name: L10n
  title: L10n
  bio: L10n
  specialtyId: string
  photo: string
  onCamera: boolean
  published: boolean
  pendingConfirmation: boolean
  days: number[] // 0 = Sunday
  /** Optional profile-page content, editable in the dashboard. */
  about?: L10n
  focus?: L10n[]
  credentials?: L10n[]
  languages?: L10n
  hours?: { from: string; to: string } // "HH:mm", same every working day
}

export type BookingStatus = 'new' | 'confirmed' | 'attended' | 'no_show' | 'cancelled'

export interface Booking {
  id: string
  createdAt: string
  name: string
  phone: string
  specialtyId: string
  doctorId?: string
  date: string // yyyy-mm-dd
  slot: string // HH:mm
  firstVisit: boolean
  notes?: string
  source: string
  status: BookingStatus
  reminderSent: boolean
  /** Same value on every booking made together (several clinics, one day). */
  groupId?: string
  packageId?: string
  /** Ids from data/health.ts, as ticked by the patient; missing when not answered. */
  conditions?: string[]
  pregnant?: boolean
}

/** A bundle of services from one clinic or several. */
export interface Package {
  id: string
  order: number
  name: L10n
  tagline: L10n
  specialtyIds: string[]
  items: L10n[]
  /** Package price in EGP. Shown only when showPrice is on (center must approve). */
  price: number | null
  showPrice: boolean
  featured: boolean
  published: boolean
  pendingConfirmation: boolean
}

/** Mirrors the columns of "03 - شيت تتبع الاستفسارات.xlsx" */
export type EnquiryOutcome = 'booked' | 'awaiting' | 'no_reply' | 'not_interested' | 'price' | 'time' | 'other'
export interface Enquiry {
  id: string
  createdAt: string
  name: string
  phone: string
  specialtyId: string
  source: string
  firstTime: boolean
  responseMinutes: number | null
  outcome: EnquiryOutcome
  booked: boolean
  appointment?: string
  attended: boolean | null
  followUp24h: boolean
  reminderDayBefore: boolean
  reviewRequested: boolean
  referralAsked: boolean
  notes?: string
}

export interface Settings {
  brandName: L10n
  phone: string
  whatsapp: string
  address: L10n
  mapUrl: string
  hours: L10n
  openingDate: string
  announcement: L10n
  showAnnouncement: boolean
  instagram: string
  facebook: string
  tiktok: string
}

export interface Review {
  id: string
  name: string
  specialtyId: string
  text: L10n
  rating: number
  consent: boolean
  published: boolean
}
