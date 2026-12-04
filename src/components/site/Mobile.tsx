import { Children, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { CalendarPlus, LayoutGrid, MessageCircle, Home as HomeIcon, Stethoscope } from 'lucide-react'
import { useLenis } from 'lenis/react'
import { useI18n } from '@/i18n'
import { useStore } from '@/data/store'
import { prefersReducedMotion } from '@/lib/motion'

/* ───────── Animated mesh gradient: light, CSS-only, so it also runs on phones ───────── */
export function MeshBg({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <div className="mesh-blob absolute -top-[20%] start-[-30%] h-[70vmax] w-[70vmax] rounded-full bg-[radial-gradient(circle,#00a6c0_0%,transparent_62%)] opacity-50 [animation-duration:18s]" />
      <div className="mesh-blob absolute top-[25%] end-[-35%] h-[60vmax] w-[60vmax] rounded-full bg-[radial-gradient(circle,#283b48_0%,transparent_65%)] opacity-90 [animation-delay:-6s] [animation-duration:22s]" />
      <div className="mesh-blob absolute bottom-[-25%] start-[10%] h-[55vmax] w-[55vmax] rounded-full bg-[radial-gradient(circle,#00788b_0%,transparent_60%)] opacity-40 [animation-delay:-11s] [animation-duration:26s]" />
      <div className="absolute inset-0 bg-[linear-gradient(transparent_0,transparent_calc(100%-1px),rgba(216,215,206,.06)_100%),linear-gradient(90deg,transparent_0,transparent_calc(100%-1px),rgba(216,215,206,.06)_100%)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />
    </div>
  )
}

/* ───────── Live countdown to opening ───────── */
export function Countdown({ to, light = true }: { to: string; light?: boolean }) {
  const { lang } = useI18n()
  const target = new Date(to + 'T09:00:00+02:00').getTime()
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const left = Math.max(0, target - now)
  if (!left) return null
  const parts = [
    [Math.floor(left / 864e5), lang === 'ar' ? 'يوم' : 'days'],
    [Math.floor(left / 36e5) % 24, lang === 'ar' ? 'ساعة' : 'hrs'],
    [Math.floor(left / 6e4) % 60, lang === 'ar' ? 'دقيقة' : 'min'],
    [Math.floor(left / 1e3) % 60, lang === 'ar' ? 'ثانية' : 'sec'],
  ] as const
  return (
    <div className="grid grid-cols-4 gap-2" dir="ltr">
      {parts.map(([v, label], i) => (
        <div key={i} className={`rounded-2xl px-2 py-3 text-center ${light ? 'glass' : 'bg-ink/5'}`}>
          <div className="font-[Barlow_Semi_Condensed] text-3xl font-semibold tabular-nums leading-none">{String(v).padStart(2, '0')}</div>
          <div className={`mt-1 text-[0.65rem] ${light ? 'text-ivory/55' : 'text-ink/55'}`} dir="auto">{label}</div>
        </div>
      ))}
    </div>
  )
}

/* ───────── Swipe rail: horizontal snap carousel on phones, grid from md up ───────── */
export function Rail({ children, className = '', item = 'w-[82%] sm:w-[60%]', grid = 'md:grid-cols-3', dark = false }: {
  children: ReactNode; className?: string; item?: string; grid?: string; dark?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const kids = Children.toArray(children)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i)) })
    }, { root: el, threshold: 0.6 })
    Array.from(el.children).forEach((c) => io.observe(c))
    return () => io.disconnect()
  }, [kids.length])
  useGSAP(() => {
    if (prefersReducedMotion() || !ref.current) return
    const rtl = document.documentElement.dir === 'rtl'
    const phone = window.matchMedia('(max-width: 767px)').matches // the rail clips sideways motion only on phones
    gsap.from(ref.current.children, {
      x: phone ? (rtl ? -70 : 70) : 0, y: phone ? 30 : 50, opacity: 0, duration: 1.1, stagger: 0.09, ease: 'expo.out',
      scrollTrigger: { trigger: ref.current, start: 'top 88%', once: true },
    })
  }, { scope: ref, dependencies: [kids.length] })
  const go = (i: number) => {
    const el = ref.current?.children[i] as HTMLElement | undefined
    el?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }
  return (
    <div className={`min-w-0 ${className}`}>
      <div ref={ref} data-lenis-prevent-touch className={`rail -mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-6 pb-2 md:mx-0 md:grid md:gap-5 md:overflow-visible md:px-0 md:pb-0 ${grid}`}>
        {kids.map((k, i) => (
          <div key={i} data-i={i} className={`${item} shrink-0 snap-center md:w-auto`}>{k}</div>
        ))}
      </div>
      {kids.length > 1 && (
        <div className="mt-6 flex items-center justify-between md:hidden" dir="ltr">
          <div className="flex gap-1.5">
            {kids.map((_, i) => (
              <button key={i} aria-label={`${i + 1}`} onClick={() => go(i)}
                className={`h-1.5 rounded-full transition-all duration-500 ${i === active ? 'w-8 bg-brand' : `w-1.5 ${dark ? 'bg-ivory/25' : 'bg-ink/20'}`}`} />
            ))}
          </div>
          <span className={`font-[Barlow_Semi_Condensed] text-sm font-semibold tabular-nums ${dark ? 'text-ivory/50' : 'text-ink/45'}`}>
            {String(active + 1).padStart(2, '0')} / {String(kids.length).padStart(2, '0')}
          </span>
        </div>
      )}
    </div>
  )
}

/* ───────── Stacking cards: each card pins and the one before it shrinks back ───────── */
export function StackCards({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const kids = Children.toArray(children)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    const mm = gsap.matchMedia()
    mm.add('(max-width: 767px)', () => {
      const cards = gsap.utils.toArray<HTMLElement>('[data-stack]', ref.current)
      cards.forEach((card, i) => {
        const next = cards[i + 1]
        if (!next) return
        gsap.to(card.firstElementChild, {
          scale: 0.9 - (cards.length - i - 2) * 0.02, filter: 'brightness(0.6)', ease: 'none',
          scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 120px', scrub: true },
        })
      })
    })
  }, { scope: ref })
  return (
    <div ref={ref} className={className}>
      {kids.map((k, i) => (
        <div key={i} data-stack className="sticky md:static" style={{ top: `${96 + i * 14}px` }}>
          <div className="origin-top will-change-transform">{k}</div>
        </div>
      ))}
    </div>
  )
}

/* ───────── Thin reading-progress line under the navbar ───────── */
export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null)
  useLenis((l) => {
    if (bar.current) bar.current.style.transform = `scaleX(${l.progress || 0})`
  })
  return <div ref={bar} className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-brand-deep via-brand to-stone rtl:origin-right" style={{ transform: 'scaleX(0)' }} />
}

/* ───────── App-style bottom dock for phones ───────── */
export function BottomDock() {
  const { lang } = useI18n()
  const { settings } = useStore()
  const { pathname } = useLocation()
  const num = settings.whatsapp.replace(/\D/g, '')
  const wa = num ? `https://wa.me/${num.startsWith('20') ? num : '2' + num}` : ''
  const [hidden, setHidden] = useState(false)
  useLenis((l) => setHidden(l.direction === 1 && l.scroll > 400 && l.progress < 0.97))
  if (pathname.startsWith('/book')) return null
  const tx = (ar: string, en: string) => (lang === 'ar' ? ar : en)
  const item = (active: boolean) => `flex flex-1 flex-col items-center gap-1 py-2 text-[0.68rem] transition active:scale-90 ${active ? 'text-brand' : 'text-ivory/60'}`
  return (
    <nav className={`fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] md:hidden ${hidden ? 'translate-y-[140%]' : ''}`}>
      <div className="relative flex items-end rounded-[26px] border border-ivory/10 bg-ink/85 px-2 pb-1.5 pt-1 shadow-[0_20px_50px_-20px_rgba(0,0,0,.7)] backdrop-blur-xl">
        <Link to="/" className={item(pathname === '/')}><HomeIcon className="h-5 w-5" />{tx('الرئيسية', 'Home')}</Link>
        <Link to="/specialties" className={item(pathname.startsWith('/specialties'))}><LayoutGrid className="h-5 w-5" />{tx('التخصصات', 'Clinics')}</Link>
        <Link to="/book" className="relative -mt-7 flex flex-1 flex-col items-center gap-1 text-[0.68rem] font-semibold text-ivory active:scale-95">
          <span className="dock-pulse grid h-14 w-14 place-items-center rounded-full bg-brand text-ink shadow-[0_10px_30px_-6px_rgba(0,166,192,.8)]"><CalendarPlus className="h-6 w-6" /></span>
          {tx('احجز', 'Book')}
        </Link>
        <Link to="/doctors" className={item(pathname.startsWith('/doctors'))}><Stethoscope className="h-5 w-5" />{tx('الأطباء', 'Doctors')}</Link>
        {wa
          ? <a href={wa} target="_blank" rel="noreferrer" className={item(false)}><MessageCircle className="h-5 w-5" />{tx('واتساب', 'WhatsApp')}</a>
          : <Link to="/contact" className={item(pathname.startsWith('/contact'))}><MessageCircle className="h-5 w-5" />{tx('تواصل', 'Contact')}</Link>}
      </div>
    </nav>
  )
}
