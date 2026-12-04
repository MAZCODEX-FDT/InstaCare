import { useState, type FormEvent } from 'react'
import { NavLink, Outlet, Link } from 'react-router-dom'
import { LayoutDashboard, CalendarDays, MessagesSquare, CalendarRange, Stethoscope, Layers, Settings, ExternalLink, LogOut, Menu, Languages } from 'lucide-react'
import { useI18n } from '@/i18n'
import { Mark } from '@/components/site/Logo'
import { A } from './ui'

/**
 * Demo gate only: the passcode lives in the bundle. Replace with real auth
 * (Supabase/Firebase) before the dashboard holds real patient data.
 */
const PASS = import.meta.env.VITE_ADMIN_PASSCODE || 'instacare2027'
const KEY = 'instacare:admin'

function Login({ onOk }: { onOk: () => void }) {
  const { lang } = useI18n()
  const [v, setV] = useState('')
  const [err, setErr] = useState(false)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (v === PASS) { try { sessionStorage.setItem(KEY, '1') } catch { /* ignore */ } onOk() } else setErr(true)
  }
  return (
    <div className="grain relative grid min-h-screen place-items-center bg-ink px-6 text-ivory">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-brand/20 blur-[120px]" />
      <form onSubmit={submit} className="glass relative w-full max-w-sm rounded-[32px] p-8">
        <Mark className="h-12 w-12 text-ivory" />
        <h1 className="font-display mt-6 text-3xl">{lang === 'ar' ? 'لوحة التحكم' : 'Dashboard'}</h1>
        <p className="mt-1 text-sm text-ivory/55">Insta Care Clinic · Mokattam</p>
        <input type="password" autoFocus value={v} onChange={(e) => { setV(e.target.value); setErr(false) }} placeholder={lang === 'ar' ? 'كلمة السر' : 'Passcode'}
          className="mt-8 w-full rounded-2xl border border-ivory/15 bg-ivory/5 px-5 py-4 outline-none focus:border-brand" />
        {err && <p className="mt-2 text-sm text-rose-300">{lang === 'ar' ? 'كلمة السر غلط' : 'Wrong passcode'}</p>}
        <button className="mt-4 w-full rounded-full bg-brand py-4 font-semibold text-ink">{lang === 'ar' ? 'دخول' : 'Sign in'}</button>
        <Link to="/" className="mt-6 block text-center text-xs text-ivory/40 hover:text-ivory">← Insta Care</Link>
      </form>
    </div>
  )
}

export default function AdminLayout() {
  const { l, lang, setLang } = useI18n()
  const [ok, setOk] = useState(() => { try { return sessionStorage.getItem(KEY) === '1' } catch { return false } })
  const [mobile, setMobile] = useState(false)
  if (!ok) return <Login onOk={() => setOk(true)} />

  const nav = [
    { to: '/admin', end: true, Icon: LayoutDashboard, label: l(A.overview) },
    { to: '/admin/bookings', Icon: CalendarDays, label: l(A.bookings) },
    { to: '/admin/enquiries', Icon: MessagesSquare, label: l(A.enquiries) },
    { to: '/admin/schedule', Icon: CalendarRange, label: l(A.schedule) },
    { to: '/admin/doctors', Icon: Stethoscope, label: l(A.doctors) },
    { to: '/admin/specialties', Icon: Layers, label: l(A.specialties) },
    { to: '/admin/settings', Icon: Settings, label: l(A.settings) },
  ]

  // Hover-to-expand rail (pattern from 21st.dev "Sidebar")
  const Rail = ({ expanded }: { expanded?: boolean }) => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-3 px-4">
        <Mark className="h-9 w-9 shrink-0 text-ivory" />
        <span className={`whitespace-nowrap font-[Manrope] text-lg font-bold transition-opacity duration-300 ${expanded ? 'opacity-100' : 'opacity-0 group-hover/rail:opacity-100'}`}>Insta <span className="text-brand">Care</span></span>
      </div>
      <nav className="mt-6 flex-1 space-y-1 px-3">
        {nav.map(({ to, end, Icon, label }) => (
          <NavLink key={to} to={to} end={end} onClick={() => setMobile(false)}
            className={({ isActive }) => `flex items-center gap-4 rounded-2xl px-3 py-3 text-sm transition ${isActive ? 'bg-brand text-ink' : 'text-ivory/60 hover:bg-ivory/5 hover:text-ivory'}`}>
            <Icon className="h-5 w-5 shrink-0" />
            <span className={`whitespace-nowrap transition-opacity duration-300 ${expanded ? 'opacity-100' : 'opacity-0 group-hover/rail:opacity-100'}`}>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="space-y-1 px-3 pb-5">
        <button onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} className="flex w-full items-center gap-4 rounded-2xl px-3 py-3 text-sm text-ivory/60 hover:bg-ivory/5 hover:text-ivory">
          <Languages className="h-5 w-5 shrink-0" /><span className={`whitespace-nowrap ${expanded ? '' : 'opacity-0 group-hover/rail:opacity-100'}`}>{lang === 'ar' ? 'English' : 'العربية'}</span>
        </button>
        <Link to="/" target="_blank" className="flex items-center gap-4 rounded-2xl px-3 py-3 text-sm text-ivory/60 hover:bg-ivory/5 hover:text-ivory">
          <ExternalLink className="h-5 w-5 shrink-0" /><span className={`whitespace-nowrap ${expanded ? '' : 'opacity-0 group-hover/rail:opacity-100'}`}>{l(A.view_site)}</span>
        </Link>
        <button onClick={() => { try { sessionStorage.removeItem(KEY) } catch { /* ignore */ } setOk(false) }} className="flex w-full items-center gap-4 rounded-2xl px-3 py-3 text-sm text-ivory/60 hover:bg-ivory/5 hover:text-ivory">
          <LogOut className="h-5 w-5 shrink-0 rtl:-scale-x-100" /><span className={`whitespace-nowrap ${expanded ? '' : 'opacity-0 group-hover/rail:opacity-100'}`}>{l(A.logout)}</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="admin-scope min-h-screen bg-[#eef3f7] text-ink">
      <aside className="group/rail fixed inset-y-0 start-0 z-40 hidden w-[76px] overflow-hidden bg-ink text-ivory transition-[width] duration-500 ease-[cubic-bezier(.22,1,.36,1)] hover:w-[248px] hover:shadow-2xl md:block">
        <Rail />
      </aside>
      {/* mobile */}
      <div className="sticky top-0 z-30 flex h-16 items-center justify-between bg-ink px-4 text-ivory md:hidden">
        <span className="flex items-center gap-2"><Mark className="h-8 w-8 text-ivory" /><b className="font-[Manrope]">Insta <span className="text-brand">Care</span></b></span>
        <button onClick={() => setMobile(true)} className="grid h-10 w-10 place-items-center"><Menu /></button>
      </div>
      {mobile && (
        <div className="fixed inset-0 z-50 bg-ink/50 md:hidden" onClick={() => setMobile(false)}>
          <aside className="h-full w-72 bg-ink text-ivory" onClick={(e) => e.stopPropagation()}><Rail expanded /></aside>
        </div>
      )}
      <main className="px-4 py-8 md:ms-[76px] md:px-10 md:py-10">
        <div className="mx-auto max-w-[1400px]"><Outlet /></div>
      </main>
    </div>
  )
}
