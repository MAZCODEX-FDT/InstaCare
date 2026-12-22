import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { MapPin, Phone, Clock } from 'lucide-react'

const Instagram = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></svg>
)
const Facebook = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor"><path d="M14 8h3V4h-3c-2.8 0-4.5 1.9-4.5 4.7V11H7v4h2.5v7h4v-7h3l.5-4h-3.5V9c0-.6.4-1 1-1Z" /></svg>
)
import { useI18n } from '@/i18n'
import { useStore } from '@/data/store'
import { telLink } from '@/lib/contact'
import { Fascia } from './Logo'
import { prefersReducedMotion } from '@/lib/motion'

/**
 * Curtain-reveal footer (pattern from 21st.dev "Motion Footer"):
 * the footer sits fixed behind the page and is uncovered as you reach the end.
 */
export default function Footer() {
  const { t, l, lang } = useI18n()
  const { settings, specialties } = useStore()
  const wordRef = useRef<HTMLDivElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.fromTo(wordRef.current, { yPercent: 40, opacity: 0.2, letterSpacing: '0.2em' }, {
      yPercent: 0, opacity: 1, letterSpacing: '-0.04em', ease: 'none',
      scrollTrigger: { trigger: wrapRef.current, start: 'top bottom', end: 'bottom bottom', scrub: true },
    })
  }, { scope: wrapRef })

  const year = new Date().getFullYear()
  return (
    <div ref={wrapRef} className="relative md:h-[720px] lg:h-[620px] [clip-path:polygon(0%_0,100%_0,100%_100%,0_100%)]">
      <footer className="grain relative w-full overflow-hidden bg-ink text-ivory md:fixed md:bottom-0 md:h-[720px] lg:h-[620px]">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[900px] -translate-x-1/2 rounded-full bg-pine/60 blur-[120px]" />
        <div className="relative mx-auto flex min-h-full gap-12 md:gap-0 max-w-[1400px] flex-col justify-between px-6 pb-28 pt-16 md:pb-8 md:pt-20 md:px-10">
          <div className="grid gap-12 md:grid-cols-12">
            <div className="md:col-span-4">
              <Fascia className="h-10 w-auto sm:h-12" />
              <p className="mt-6 max-w-sm text-ivory/60 leading-relaxed">
                {lang === 'ar' ? '«كل دكاترتك تحت سقف واحد، ميعادك محدد، وسعرك معروف قبل ما تبدأ»' : '“Your doctors under one roof, a set appointment, and a known cost before you begin.”'}
              </p>
              <div className="mt-8 flex gap-3">
                {[{ href: settings.instagram, Icon: Instagram }, { href: settings.facebook, Icon: Facebook }].map(({ href, Icon }, i) => (
                  <a key={i} href={href || '#'} className="grid h-11 w-11 place-items-center rounded-full border border-ivory/15 text-ivory/70 transition hover:border-brand hover:text-brand" aria-label="social">
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>
            <div className="md:col-span-4">
              <div className="eyebrow text-brand">{t('nav_specialties')}</div>
              <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2.5 text-[0.95rem] text-ivory/70">
                {specialties.filter((s) => s.published).sort((a, b) => a.order - b.order).map((s) => (
                  <li key={s.id}><Link to={`/specialties/${s.slug}`} className="transition hover:text-brand">{l(s.name)}</Link></li>
                ))}
                <li><Link to="/packages" className="text-brand transition hover:text-ivory">{t('nav_packages')}</Link></li>
              </ul>
            </div>
            <div className="space-y-5 md:col-span-4">
              <div className="eyebrow text-brand">{t('nav_contact')}</div>
              <p className="flex gap-3 text-ivory/70"><MapPin className="mt-1 h-4 w-4 shrink-0 text-brand" />{l(settings.address)}</p>
              <p className="flex gap-3 text-ivory/70"><Clock className="mt-1 h-4 w-4 shrink-0 text-brand" />{l(settings.hours)}</p>
              <p className="flex gap-3 text-ivory/70"><Phone className="mt-1 h-4 w-4 shrink-0 text-brand" />{settings.phone ? <a href={telLink(settings.phone)} dir="ltr" className="hover:text-brand">{settings.phone}</a> : t('soon')}</p>
              <Link to="/book" className="inline-flex rounded-full bg-brand px-6 py-3 font-semibold text-ink transition hover:bg-brand-soft">{t('book')}</Link>
            </div>
          </div>

          <div>
            <div ref={wordRef} dir="ltr" className="select-none whitespace-nowrap text-center font-[Barlow] font-extrabold text-[20vw] leading-[0.8] tracking-tight text-ivory/[0.07] md:text-[min(18vw,190px)] lg:text-[min(16vw,190px)]">
              Insta<span className="text-brand/25">Care</span>
            </div>
            <div className="hairline mt-6" />
            <div className="mt-5 flex flex-col gap-2 text-xs leading-relaxed text-ivory/50 md:flex-row md:items-center md:justify-between md:gap-6 md:pl-48">
              <span>© {year} {l(settings.brandName)} · {t('footer_rights')}</span>
              <span>{t('footer_disclaimer')}</span>
              <a href="https://mazcodex.com" target="_blank" rel="noopener" className="transition hover:text-brand">
                {lang === 'ar' ? <>تصميم وتطوير <span dir="ltr">MAZCODEX</span></> : 'Design & development by MAZCODEX'}
              </a>
              <Link to="/admin" className="text-ivory/40 hover:text-brand">{lang === 'ar' ? 'دخول الفريق' : 'Staff login'}</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
