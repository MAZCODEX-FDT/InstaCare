import type { Booking, Enquiry } from '@/data/types'

/** Talks to public/api/index.php. Bookings and enquiries live only on the server. */
const URL_ = `${import.meta.env.BASE_URL}api/index.php`

/** `code` is the server's reason ("taken", "login", …) or "offline" when there is no usable answer. */
export class ApiError extends Error {
  code: string
  constructor(code: string) { super(code); this.code = code }
}

async function call<T>(action: string, body?: unknown, query = ''): Promise<T> {
  let res: Response
  let data: { error?: string } | null = null
  try {
    res = await fetch(`${URL_}?a=${action}${query}`, {
      method: body === undefined ? 'GET' : 'POST',
      credentials: 'same-origin',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
    })
    data = await res.json()
  } catch {
    throw new ApiError('offline')
  }
  if (!res.ok || !data || data.error) throw new ApiError(data?.error || 'offline')
  return data as T
}

export interface Taken { specialtyId: string; doctorId: string | null; slot: string }
export interface BookingRequest {
  ref: string
  name: string
  phone: string
  notes: string
  conditions: string[]
  pregnant: boolean
  firstVisit: boolean
  date: string
  packageId?: string
  visits: { specialtyId: string; doctorId?: string; slot: string }[]
  website: string
}
export type OpsTable = 'bookings' | 'enquiries'

export const api = {
  taken: (date: string) => call<{ taken: Taken[] }>('taken', undefined, `&date=${date}`).then((r) => r.taken),
  book: (b: BookingRequest) => call<{ bookings: Booking[] }>('book', b).then((r) => r.bookings),
  session: () => call<{ staff: boolean; ready: boolean }>('session'),
  login: (password: string) => call('login', { password }),
  setup: (code: string, password: string) => call('setup', { code, password }),
  changePassword: (current: string, password: string) => call('password', { current, password }),
  logout: () => call('logout', {}),
  list: () => call<{ bookings: Booking[]; enquiries: Enquiry[] }>('list'),
  save: (table: OpsTable, item: object, create: boolean) => call('save', { table, item, create }),
  remove: (table: OpsTable, id: string) => call('delete', { table, id }),
}
