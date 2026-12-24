import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { reword } from './reworded'
import { api, ApiError, type OpsTable } from '@/lib/api'
import type { Booking, Doctor, Enquiry, Package, Review, Settings, Specialty } from './types'
import { seedDoctors, seedPackages, seedReviews, seedSettings, seedSpecialties } from './seed'

/**
 * Two kinds of data:
 * - Site content (specialties, doctors, packages, settings) comes from seed.ts, and
 *   dashboard edits to it are kept in this browser's localStorage only.
 * - Bookings and enquiries are patient data. They live in the server database
 *   (public/api) and are held in memory here, only while a staff member is signed in.
 */
const KEY = 'instacare:v1'
/** Bump when seed content changes in a way stored copies must pick up. */
const VERSION = 13

interface DB {
  specialties: Specialty[]
  doctors: Doctor[]
  reviews: Review[]
  packages: Package[]
  settings: Settings
  v?: number
}

const fresh = (): DB => ({
  v: VERSION,
  specialties: seedSpecialties,
  doctors: seedDoctors,
  reviews: seedReviews,
  packages: seedPackages,
  settings: seedSettings,
})

/** Reads stored content and brings copies written by older versions of the site up to date. */
function load(raw = localStorage.getItem(KEY)): DB {
  try {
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
      // v8: bookings and enquiries moved to the server; drop the examples kept in this browser
      delete (db as Partial<Ops>).bookings
      delete (db as Partial<Ops>).enquiries
      // v9: all ten specialties are open for booking
      if ((db.v ?? 1) < 9) {
        const builtIn = new Set(seedSpecialties.map((x) => x.id))
        db.specialties = [
          ...db.specialties.map((x) => (builtIn.has(x.id) ? { ...x, published: true } : x)),
          ...seedSpecialties.filter((seed) => !db.specialties.some((x) => x.id === seed.id)),
        ]
      }
      // v10: no panoramic or general imaging, composite fillings, Dr. Shoukry's spelling
      if ((db.v ?? 1) < 10) {
        db.specialties = reword(db.specialties)
        db.doctors = reword(db.doctors)
        db.packages = reword(db.packages)
      }
      // v11: the clinic's full address; v12: its working hours
      if ((db.v ?? 1) < 12) db.settings = reword(db.settings)
      // v13: the clinic's own doctors all work Fridays
      if ((db.v ?? 1) < 13) {
        const builtIn = new Set(seedDoctors.map((x) => x.id))
        db.doctors = db.doctors.map((d) => (builtIn.has(d.id) && !d.days.includes(5) ? { ...d, days: [...d.days, 5].sort() } : d))
      }
      db.v = VERSION
      return db
    }
  } catch { /* ignore */ }
  return fresh()
}

interface Ops { bookings: Booking[]; enquiries: Enquiry[] }
const NO_OPS: Ops = { bookings: [], enquiries: [] }

type All = DB & Ops
type Coll = 'specialties' | 'doctors' | 'bookings' | 'enquiries' | 'reviews' | 'packages'
type Item<C extends Coll> = All[C][number]
const isOps = (c: Coll): c is OpsTable => c === 'bookings' || c === 'enquiries'

/** Why the last dashboard request failed ("login", "offline", "missing"…), or null. */
type OpsError = string | null

interface Store extends DB, Ops {
  upsert: <C extends Coll>(c: C, item: Item<C>) => void
  remove: (c: Coll, id: string) => void
  setSettings: (s: Settings) => void
  /** Puts the site content back to the built-in version. Never touches bookings or enquiries. */
  resetContent: () => void
  /** Loads bookings and enquiries from the server (staff only). */
  refreshOps: () => Promise<void>
  clearOps: () => void
  opsError: OpsError
  uid: () => string
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB>(() => load())
  const [ops, setOps] = useState<Ops>(NO_OPS)
  const [opsError, setOpsError] = useState<OpsError>(null)
  const opsRef = useRef(ops)
  opsRef.current = ops
  const writes = useRef(0) // saves in progress; a refresh that overlaps one would show stale rows
  const changed = useRef(0)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(db)) } catch { /* ignore */ }
  }, [db])

  // keep tabs in sync (site tab + dashboard tab)
  useEffect(() => {
    const on = (e: StorageEvent) => { if (e.key === KEY && e.newValue) setDb(load(e.newValue)) }
    window.addEventListener('storage', on)
    return () => window.removeEventListener('storage', on)
  }, [])

  const refreshOps = useCallback(async () => {
    const at = changed.current
    try {
      const { bookings, enquiries } = await api.list()
      if (writes.current || at !== changed.current) return
      setOps({ bookings, enquiries })
      setOpsError(null)
    } catch (e) {
      const code = e instanceof ApiError ? e.code : 'offline'
      if (code === 'login') setOps(NO_OPS)
      setOpsError(code)
    }
  }, [])

  const clearOps = useCallback(() => { changed.current++; setOps(NO_OPS); setOpsError(null) }, [])

  /** Shows the change at once, then saves it; if saving fails the server's version comes back. */
  const write = useCallback(async (apply: (o: Ops) => Ops, send: () => Promise<unknown>) => {
    changed.current++
    writes.current++
    setOps(apply)
    let failed: OpsError = null
    try { await send() } catch (e) { failed = e instanceof ApiError ? e.code : 'offline' }
    writes.current--
    if (!failed) return setOpsError(null)
    await refreshOps()
    setOpsError(failed)
  }, [refreshOps])

  const upsert = useCallback(<C extends Coll>(c: C, item: Item<C>) => {
    const put = <T extends { id: string }>(list: T[]) => (list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? (item as unknown as T) : x)) : [item as unknown as T, ...list])
    if (!isOps(c)) return setDb((d) => ({ ...d, [c]: put((d as All)[c] as { id: string }[]) }))
    // Send only what changed, so two people editing the same row do not undo each other
    const old = (opsRef.current[c] as { id: string }[]).find((x) => x.id === item.id) as Record<string, unknown> | undefined
    const now = item as unknown as Record<string, unknown>
    const diff = old ? Object.fromEntries([...new Set([...Object.keys(old), ...Object.keys(now)])].filter((k) => k === 'id' || old[k] !== now[k]).map((k) => [k, now[k] ?? null])) : now
    void write((o) => ({ ...o, [c]: put(o[c] as { id: string }[]) }), () => api.save(c, diff, !old))
  }, [write])

  const remove = useCallback((c: Coll, id: string) => {
    if (!isOps(c)) return setDb((d) => ({ ...d, [c]: (d[c] as { id: string }[]).filter((x) => x.id !== id) }))
    void write((o) => ({ ...o, [c]: (o[c] as { id: string }[]).filter((x) => x.id !== id) }), () => api.remove(c, id))
  }, [write])

  const value = useMemo<Store>(() => ({
    ...db,
    ...ops,
    opsError,
    refreshOps,
    clearOps,
    upsert,
    remove,
    setSettings: (settings) => setDb((d) => ({ ...d, settings })),
    resetContent: () => setDb(fresh()),
    uid: () => Math.random().toString(36).slice(2, 10),
  }), [db, ops, opsError, refreshOps, clearOps, upsert, remove])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore outside provider')
  return s
}
