import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, CalendarDays, MessagesSquare, CalendarRange, Stethoscope, Layers, Package2, Settings, ExternalLink, LogOut, Menu, Languages } from 'lucide-react'
import { useI18n } from '@/i18n'
import Logo, { Mark } from '@/components/site/Logo'
import { useStore } from '@/data/store'
import { api } from '@/lib/api'
import { loginError, passwordProblem } from './auth'
import { A } from './ui'

const SETUP = /^#setup=([A-Za-z0-9_-]+)$/
/** How often an open dashboard looks for new bookings. */
const REFRESH_MS = 60_000

type Gate = 'checking' | 'offline' | 'login' | 'setup' | 'in'

function Shell({ children }: { children: ReactNode }) {
  const { lang } = useI18n()
  return (
    <div className="grain relative grid min-h-screen place-items-center bg-ink px-6 text-ivory">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-brand/20 blur-[120px]" />
      <div className="glass relative w-full max-w-sm rounded-[18px] p-8">
        <Mark className="h-12 w-12 text-ivory" />
        <h1 className="font-display mt-6 text-3xl">{lang === 'ar' ? 'لوحة التحكم' : 'Dashboard'}</h1>
        <p className="mt-1 text-sm text-ivory/55">Insta Care Clinic · Mokattam</p>
        {children}
        <Link to="/" className="mt-6 block text-center text-xs text-ivory/40 hover:text-ivory">← Insta Care</Link>
      </div>
    </div>
  )
}

/** Sign in, or (from the one-time link) create the password. The server checks both. */
function Login({ code, onOk }: { code?: string; onOk: () => void }) {
  const { lang } = useI18n()
  const [v, setV] = useState('')
  const [again, setAgain] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const tx = (ar: string, en: string) => (lang === 'ar' ? ar : en)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const problem = code ? passwordProblem(v, again, lang) : null
    if (problem) return setErr(problem)
    setBusy(true)
    try {
      await (code ? api.setup(code, v) : api.login(v))
      onOk()
    } catch (x) {
      setErr(loginError(x, lang))
      setBusy(false)
    }
  }
  const field = 'w-full rounded-2xl border border-ivory/15 bg-ivory/5 px-5 py-4 outline-none focus:border-brand'
  const label = code ? tx('كلمة سر جديدة (10 حروف أو أكتر)', 'New password (10 characters or more)') : tx('كلمة السر', 'Password')
  return (
    <Shell>
      <form onSubmit={submit} className="mt-8 space-y-3">
        {code && <p className="text-sm text-ivory/70">{tx('اختار كلمة سر للعيادة. الرابط ده بيشتغل مرة واحدة بس.', 'Create the clinic’s password. This link works only once.')}</p>}
        <input type="password" required autoFocus autoComplete={code ? 'new-password' : 'current-password'} aria-label={label} placeholder={label} value={v} onChange={(e) => { setV(e.target.value); setErr('') }} className={field} />
        {code && <input type="password" required autoComplete="new-password" aria-label={tx('اكتبها مرة تانية', 'Type it again')} placeholder={tx('اكتبها مرة تانية', 'Type it again')} value={again} onChange={(e) => { setAgain(e.target.value); setErr('') }} className={field} />}
        {err && <p role="alert" className="text-sm text-rose-300">{err}</p>}
        <button disabled={busy} className="w-full rounded-full bg-brand py-4 font-semibold text-ink disabled:opacity-60">{code ? tx('احفظ وادخل', 'Save and sign in') : tx('دخول', 'Sign in')}</button>
      </form>
    </Shell>
  )
}

export default function AdminLayout() {
  const { l, lang, setLang } = useI18n()
  const { refreshOps, clearOps, opsError } = useStore()
  const { hash } = useLocation()
  const navigate = useNavigate()
  const code = SETUP.exec(hash)?.[1]
  const [gate, setGate] = useState<Gate>('checking')
  const [mobile, setMobile] = useState(false)

  const check = useCallback(async () => {
    setGate('checking')
    try {
      const s = await api.session()
      setGate(code ? 'setup' : s.staff ? 'in' : 'login')
    } catch { setGate('offline') }
  }, [code])
  useEffect(() => { void check() }, [check])

  // Signed in: load bookings, then keep looking for new ones while the page is visible
  useEffect(() => {
    if (gate !== 'in') return
    const load = () => { if (!document.hidden) void refreshOps() }
    load()
    const id = setInterval(load, REFRESH_MS)
    document.addEventListener('visibilitychange', load)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', load); clearOps() }
  }, [gate, refreshOps, clearOps])

  useEffect(() => { if (opsError === 'login') setGate('login') }, [opsError])

  const logout = async () => {
    // Only leave once the server has ended the session, or a shared computer would stay signed in
    try { await api.logout(); setGate('login') } catch { alert(lang === 'ar' ? 'ما قدرناش نسجّل الخروج. جرّب تاني.' : 'Could not sign out. Please try again.') }
  }

  if (gate === 'checking') return <Shell><p className="mt-8 text-sm text-ivory/60">{lang === 'ar' ? 'لحظة…' : 'One moment…'}</p></Shell>
  if (gate === 'offline') {
    return (
      <Shell>
        <p role="alert" className="mt-8 text-sm text-ivory/70">{loginError(null, lang)}</p>
        <button onClick={() => void check()} className="mt-4 w-full rounded-full bg-brand py-4 font-semibold text-ink">{lang === 'ar' ? 'جرّب تاني' : 'Try again'}</button>
      </Shell>
    )
  }
  if (gate !== 'in') return <Login key={gate} code={gate === 'setup' ? code : undefined} onOk={() => { if (code) navigate('/admin', { replace: true }); setGate('in') }} />

  const nav = [
    { to: '/admin', end: true, Icon: LayoutDashboard, label: l(A.overview) },
    { to: '/admin/bookings', Icon: CalendarDays, label: l(A.bookings) },
    { to: '/admin/enquiries', Icon: MessagesSquare, label: l(A.enquiries) },
    { to: '/admin/schedule', Icon: CalendarRange, label: l(A.schedule) },
    { to: '/admin/doctors', Icon: Stethoscope, label: l(A.doctors) },
    { to: '/admin/specialties', Icon: Layers, label: l(A.specialties) },
    { to: '/admin/packages', Icon: Package2, label: l(A.packages) },
    { to: '/admin/settings', Icon: Settings, label: l(A.settings) },
  ]

  // Hover-to-expand rail (pattern from 21st.dev "Sidebar")
  const Rail = ({ expanded }: { expanded?: boolean }) => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-3 px-4">
        <Mark className="h-9 w-9 shrink-0 text-ivory" />
        <span className={`whitespace-nowrap font-[Barlow] text-lg font-bold transition-opacity duration-300 ${expanded ? 'opacity-100' : 'opacity-0 group-hover/rail:opacity-100'}`}>Insta <span className="text-brand">Care</span></span>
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
        <button onClick={() => void logout()} className="flex w-full items-center gap-4 rounded-2xl px-3 py-3 text-sm text-ivory/60 hover:bg-ivory/5 hover:text-ivory">
          <LogOut className="h-5 w-5 shrink-0 rtl:-scale-x-100" /><span className={`whitespace-nowrap ${expanded ? '' : 'opacity-0 group-hover/rail:opacity-100'}`}>{l(A.logout)}</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="admin-scope min-h-screen bg-[#efeee9] text-ink">
      <aside className="group/rail fixed inset-y-0 start-0 z-40 hidden w-[76px] overflow-hidden bg-ink text-ivory transition-[width] duration-500 ease-[cubic-bezier(.22,1,.36,1)] hover:w-[248px] hover:shadow-2xl md:block">
        <Rail />
      </aside>
      {/* mobile */}
      <div className="sticky top-0 z-30 flex h-16 items-center justify-between bg-ink px-4 text-ivory md:hidden">
        <Logo light className="h-9 w-auto" />
        <button onClick={() => setMobile(true)} className="grid h-10 w-10 place-items-center"><Menu /></button>
      </div>
      {mobile && (
        <div className="fixed inset-0 z-50 bg-ink/50 md:hidden" onClick={() => setMobile(false)}>
          <aside className="h-full w-72 bg-ink text-ivory" onClick={(e) => e.stopPropagation()}><Rail expanded /></aside>
        </div>
      )}
      <main className="px-4 py-8 md:ms-[76px] md:px-10 md:py-10">
        <div className="mx-auto max-w-[1400px]">
          {opsError && (
            <div role="alert" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3 text-sm text-rose-800">
              <span>{lang === 'ar' ? 'آخر تحديث ما اتحفظش أو الاتصال اتقطع. اتأكد من البيانات قبل ما تكمل.' : 'The last change was not saved, or the connection dropped. Check the data before you continue.'}</span>
              <button onClick={() => void refreshOps()} className="font-semibold underline">{lang === 'ar' ? 'حدّث' : 'Refresh'}</button>
            </div>
          )}
          <Outlet />
        </div>
      </main>
    </div>
  )
}
