import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Booking, Doctor, Enquiry, Package, Review, Settings, Specialty } from './types'
import { demoBookings, demoEnquiries, seedDoctors, seedPackages, seedReviews, seedSettings, seedSpecialties } from './seed'

/**
 * Local data layer. Everything is kept in localStorage so the site and the
 * dashboard work end-to-end with no server. To go live, replace the `persist`
 * and `load` helpers with calls to Supabase/Firebase (same shapes).
 */
const KEY = 'instacare:v1'
/** Bump when seed content changes in a way stored copies must pick up. */
const VERSION = 7

interface DB {
  specialties: Specialty[]
  doctors: Doctor[]
  bookings: Booking[]
  enquiries: Enquiry[]
  reviews: Review[]
  packages: Package[]
  settings: Settings
  v?: number
}

const fresh = (): DB => ({
  v: VERSION,
  specialties: seedSpecialties,
  doctors: seedDoctors,
  bookings: demoBookings(),
  enquiries: demoEnquiries(),
  reviews: seedReviews,
  packages: seedPackages,
  settings: seedSettings,
})

function load(): DB {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const db: DB = { ...fresh(), ...JSON.parse(raw) }
      // v2: only specialties with a doctor are switched on, and specialty pages carry more content.
      if ((db.v ?? 1) < 3) {
        const stored = new Map(db.specialties.map((x) => [x.id, x]))
        db.specialties = [
          ...seedSpecialties.map((seed) => ({ ...seed, image: stored.get(seed.id)?.image || seed.image, consultFee: stored.get(seed.id)?.consultFee ?? seed.consultFee, showPrice: stored.get(seed.id)?.showPrice ?? seed.showPrice, published: (db.v ?? 1) >= 2 ? stored.get(seed.id)?.published ?? seed.published : seed.published })),
          ...db.specialties.filter((x) => !seedSpecialties.some((seed) => seed.id === x.id)),
        ]
        // v3: doctors gain profile content; keep any dashboard edits on top
        db.doctors = db.doctors.map((d) => { const seed = seedDoctors.find((x) => x.id === d.id); return seed ? { ...seed, ...d, about: d.about ?? seed.about, focus: d.focus ?? seed.focus } : d })
      }
      // v4 adds packages; stored copies without them get the seed list from fresh()
      // v5: on-brand local images replace the old stock photos, and revised copy
      if ((db.v ?? 1) < 5) {
        db.specialties = db.specialties.map((x) => {
          const seed = seedSpecialties.find((s) => s.id === x.id)
          if (!seed) return x
          const stock = !x.image || x.image.startsWith('https://images.unsplash.com')
          return { ...x, image: stock ? seed.image : x.image, why: seed.why }
        })
      }
      // v6: the clinic's number is known; fill it in only where the dashboard left it empty
      if ((db.v ?? 1) < 6) {
        db.settings = { ...db.settings, phone: db.settings.phone || seedSettings.phone, whatsapp: db.settings.whatsapp || seedSettings.whatsapp }
      }
      // v7: every specialty is switched on, with local images and "who it is for" content
      if ((db.v ?? 1) < 7) {
        db.specialties = db.specialties.map((x) => {
          const seed = seedSpecialties.find((s) => s.id === x.id)
          if (!seed || x.forWhom?.length) return x
          const stock = !x.image || x.image.startsWith('https://images.unsplash.com')
          return { ...x, published: true, image: stock ? seed.image : x.image, intro: seed.intro, forWhom: seed.forWhom }
        })
      }
      db.v = VERSION
      return db
    }
  } catch { /* ignore */ }
  return fresh()
}

type Coll = 'specialties' | 'doctors' | 'bookings' | 'enquiries' | 'reviews' | 'packages'
type Item<C extends Coll> = DB[C][number]

interface Store extends DB {
  upsert: <C extends Coll>(c: C, item: Item<C>) => void
  remove: (c: Coll, id: string) => void
  setSettings: (s: Settings) => void
  resetDemo: (empty?: boolean) => void
  uid: () => string
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB>(load)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(db)) } catch { /* ignore */ }
  }, [db])

  // keep tabs in sync (site tab + dashboard tab)
  useEffect(() => {
    const on = (e: StorageEvent) => { if (e.key === KEY && e.newValue) setDb(JSON.parse(e.newValue)) }
    window.addEventListener('storage', on)
    return () => window.removeEventListener('storage', on)
  }, [])

  const upsert = useCallback(<C extends Coll>(c: C, item: Item<C>) => {
    setDb((d) => {
      const list = d[c] as Item<C>[]
      const i = list.findIndex((x) => x.id === item.id)
      const next = i === -1 ? [item, ...list] : list.map((x) => (x.id === item.id ? item : x))
      return { ...d, [c]: next }
    })
  }, [])

  const remove = useCallback((c: Coll, id: string) => {
    setDb((d) => ({ ...d, [c]: (d[c] as { id: string }[]).filter((x) => x.id !== id) }))
  }, [])

  const value = useMemo<Store>(() => ({
    ...db,
    upsert,
    remove,
    setSettings: (settings) => setDb((d) => ({ ...d, settings })),
    resetDemo: (empty) => setDb(() => (empty ? { ...fresh(), bookings: [], enquiries: [] } : fresh())),
    uid: () => Math.random().toString(36).slice(2, 10),
  }), [db, upsert, remove])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore outside provider')
  return s
}
