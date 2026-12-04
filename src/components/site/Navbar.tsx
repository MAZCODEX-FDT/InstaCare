import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { useLenis } from 'lenis/react'
import { Menu, X, ArrowUpRight } from 'lucide-react'
import { useI18n } from '@/i18n'
import { useStore } from '@/data/store'
import Logo from './Logo'
import Magnet from '@/components/reactbits/Magnet'

export default function Navbar() {
  const { t, lang, setLang, l } = useI18n()
  const { settings, specialties } = useStore()
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const lenis = useLenis()
  // every site page opens on a dark hero, so the bar starts light-on-dark
  const overHero = true

  useLenis(({ scroll, direction }) => {
    setScrolled(scroll > 40)
    setHidden(scroll > 400 && direction === 1 && !open)
  }, [open])

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (open) lenis?.stop()
    else lenis?.start()
  }, [open, lenis])

  useGSAP(() => {
    if (!open) return
    gsap.fromTo('[data-menu-item]', { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.05, ease: 'expo.out', delay: 0.15 })
  }, { scope: menuRef, dependencies: [open] })

  const light = overHero && !scrolled && !open
  const links = [
    { to: '/', label: t('nav_home') },
    { to: '/center', label: t('nav_center') },
    { to: '/specialties', label: t('nav_specialties') },
    { to: '/doctors', label: t('nav_doctors') },
    { to: '/contact', label: t('nav_contact') },
  ]

  return (
    <>
      {settings.showAnnouncement && (
        <div className="relative z-50 bg-ink py-2 text-center text-[0.78rem] text-stone">
          {l(settings.announcement)}
        </div>
      )}
      <header
        className={`fixed inset-x-0 z-40 transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${settings.showAnnouncement && !scrolled ? 'top-9' : 'top-0'} ${hidden ? '-translate-y-full' : 'translate-y-0'}`}
      >
        <div className={`mx-auto mt-3 flex max-w-[1400px] items-center justify-between rounded-full px-4 py-2.5 transition-all duration-700 md:px-6 ${scrolled && !open ? 'glass-light mx-3 md:mx-6' : 'mx-3 md:mx-6'}`}>
          <Link to="/" aria-label="Insta care"><Logo light={light || open} /></Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {links.map((x) => (
              <NavLink
                key={x.to}
                to={x.to}
                end={x.to === '/'}
                className={({ isActive }) =>
                  `rounded-full px-4 py-2 text-[0.92rem] transition-colors ${light ? 'text-ivory/80 hover:text-ivory' : 'text-ink/70 hover:text-ink'} ${isActive ? (light ? '!text-ivory' : '!text-ink') + ' font-semibold' : ''}`
                }
              >
                {x.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
              className={`rounded-full px-3 py-2 text-sm font-semibold transition-colors ${light || open ? 'text-ivory/80 hover:text-ivory' : 'text-ink/70 hover:text-ink'}`}
              aria-label="Switch language"
            >
              {lang === 'ar' ? 'EN' : 'ع'}
            </button>
            <div className="hidden sm:block"><Magnet padding={40} magnetStrength={4}>
              <Link
                to="/book"
                className="group inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-brand-soft"
              >
                {t('book')}
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100" />
              </Link>
            </Magnet></div>
            <button
              onClick={() => setOpen((o) => !o)}
              className={`grid h-10 w-10 place-items-center rounded-full lg:hidden ${light || open ? 'text-ivory' : 'text-ink'}`}
              aria-label="Menu"
              aria-expanded={open}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / full-screen menu */}
      <div
        ref={menuRef}
        className={`fixed inset-0 z-30 bg-ink text-ivory transition-[clip-path] duration-[900ms] ease-[cubic-bezier(.76,0,.24,1)] lg:hidden ${open ? '[clip-path:inset(0_0_0_0)]' : '[clip-path:inset(0_0_100%_0)] pointer-events-none'}`}
        data-lenis-prevent
      >
        <div className="flex h-full flex-col justify-between overflow-y-auto px-6 pb-10 pt-32">
          <ul className="space-y-1">
            {links.map((x) => (
              <li key={x.to} className="overflow-hidden">
                <Link data-menu-item to={x.to} className="font-display block py-2 text-5xl">{x.label}</Link>
              </li>
            ))}
          </ul>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-ivory/60">
            {specialties.filter((s) => s.published).sort((a, b) => a.order - b.order).map((s) => (
              <div key={s.id} className="overflow-hidden"><Link data-menu-item to={`/specialties/${s.slug}`} className="block py-1 hover:text-brand">{l(s.name)}</Link></div>
            ))}
          </div>
          <Link to="/book" className="mt-10 rounded-full bg-brand py-4 text-center font-semibold text-ink">{t('book')}</Link>
        </div>
      </div>
    </>
  )
}
