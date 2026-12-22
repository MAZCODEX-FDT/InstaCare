import { useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { ArrowUpRight, CalendarDays, Check, Clock, GraduationCap, Languages, Stethoscope } from 'lucide-react'
import BlurText from '@/components/reactbits/BlurText'
import Img from '@/components/site/Img'
import { Mark } from '@/components/site/Logo'
import { MeshBg, Rail } from '@/components/site/Mobile'
import { Reveal, prefersReducedMotion } from '@/lib/motion'
import { time12 } from '@/lib/time'
import { useI18n } from '@/i18n'
import { useStore } from '@/data/store'
import type { Doctor } from '@/data/types'
import { CTA, DoctorCard } from './Home'
import { NotFound } from './Pages'

const DAY_NAMES = {
  ar: ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
}
const WEEK = [6, 0, 1, 2, 3, 4, 5] // Egyptian week starts on Saturday

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Next working dates for a doctor, from today or the opening date, whichever is later. */
export function nextDates(d: Doctor, opening: string, count = 10) {
  const out: Date[] = []
  const start = new Date(Math.max(Date.now(), new Date(opening + 'T00:00:00').getTime()))
  start.setHours(0, 0, 0, 0)
  for (let i = 0; out.length < count && i < 60; i++) {
    const day = new Date(start.getTime() + i * 864e5)
    if (d.days.includes(day.getDay())) out.push(day)
  }
  return out
}

export default function DoctorPage() {
  const { id } = useParams()
  const { lang, l, t } = useI18n()
  const { doctors, specialties, settings } = useStore()
  const ref = useRef<HTMLElement>(null)
  const tx = (ar: string, en: string) => (lang === 'ar' ? ar : en)
  const d = doctors.find((x) => x.id === id && x.published)
  const spec = specialties.find((s) => s.id === d?.specialtyId && s.published)

  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.from('[data-dh]', { y: 30, opacity: 0, duration: 1.2, stagger: 0.1, ease: 'expo.out', delay: 0.3 })
    gsap.from('[data-dh-card]', { rotate: lang === 'ar' ? 4 : -4, y: 60, opacity: 0, duration: 1.4, ease: 'expo.out', delay: 0.2 })
  }, { scope: ref, dependencies: [id] })

  if (!d || !spec) return <NotFound />
  const focus = d.focus?.length ? d.focus : spec.services
  const dates = nextDates(d, settings.openingDate)
  const fmt = (x: Date) => x.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
  const hours = d.hours?.from && d.hours?.to ? `${time12(d.hours.from, lang)} – ${time12(d.hours.to, lang)}` : ''
  const others = doctors.filter((x) => x.published && x.id !== d.id && specialties.some((s) => s.id === x.specialtyId && s.published))
  const book = `/book?s=${spec.id}&d=${d.id}`

  return (
    <>
      {/* Hero */}
      <section ref={ref} className="grain relative overflow-hidden bg-ink pb-16 pt-32 text-ivory md:pb-24 md:pt-40">
        <MeshBg className="opacity-80" />
        <div className="relative mx-auto grid max-w-[1400px] items-end gap-10 px-6 md:grid-cols-12 md:px-10">
          <div className="md:col-span-7">
            <Link data-dh to={`/specialties/${spec.slug}`} className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs text-ivory/85">
              <Stethoscope className="h-3.5 w-3.5 text-brand" />{l(spec.name)}
            </Link>
            <h1 className="font-display mt-6 text-5xl leading-[1.02] md:text-7xl">
              <BlurText key={lang + d.id} text={l(d.name)} animateBy="words" delay={90} trigger="load" className="!m-0" />
            </h1>
            <p data-dh className="mt-4 text-lg text-brand">{l(d.title)}</p>
            <p data-dh className="mt-6 max-w-xl text-lg leading-relaxed text-ivory/70">{l(d.bio)}</p>
            <div data-dh className="mt-8 flex flex-wrap gap-3">
              <Link to={book} className="group inline-flex items-center gap-3 rounded-full bg-brand py-4 pe-4 ps-7 font-semibold text-ink transition hover:bg-brand-soft">
                {tx('احجز مع ', 'Book with ') + l(d.name)}
                <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-brand transition group-hover:rotate-45"><ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" /></span>
              </Link>
              <a href="#schedule" className="glass inline-flex items-center gap-2 rounded-full px-6 py-4 text-ivory/90"><CalendarDays className="h-4 w-4" />{tx('المواعيد', 'Schedule')}</a>
            </div>
          </div>
          <div data-dh-card className="md:col-span-5">
            <div className="relative mx-auto aspect-[4/5] max-w-[420px] overflow-hidden rounded-[28px] border border-ivory/10 bg-[radial-gradient(90%_70%_at_50%_20%,#283b48,#222831)] shadow-[0_40px_80px_-30px_rgba(0,0,0,.7)]">
              {d.photo
                ? <Img src={d.photo} alt={l(d.name)} className="h-full w-full object-cover" />
                : <div className="grid h-full place-items-center"><Mark variant="white" className="float-y h-32 w-32 opacity-25" /></div>}
              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-2xl bg-ink/70 px-5 py-4 backdrop-blur-md">
                <div>
                  <div className="text-xs text-ivory/50">{tx('أيام العيادة', 'Clinic days')}</div>
                  <div className="mt-0.5 font-semibold">{WEEK.filter((x) => d.days.includes(x)).map((x) => DAY_NAMES[lang][x].slice(0, lang === 'ar' ? undefined : 3)).join(' · ')}</div>
                </div>
                <span className="grid h-11 w-11 place-items-center rounded-full bg-brand text-ink"><CalendarDays className="h-5 w-5" /></span>
              </div>
              {!d.photo && <span className="absolute start-4 top-4 rounded-full border border-ivory/15 px-3 py-1 text-[0.7rem] text-ivory/50">{t('doctor_photo_soon')}</span>}
            </div>
          </div>
        </div>
      </section>

      {/* Facts */}
      <section className="border-t border-ivory/10 bg-pine text-ivory">
        <div className="mx-auto grid max-w-[1400px] grid-cols-2 md:grid-cols-4">
          {[
            { Icon: Stethoscope, k: tx('التخصص', 'Specialty'), v: l(spec.name) },
            { Icon: CalendarDays, k: tx('أيام في الأسبوع', 'Days a week'), v: String(d.days.length) },
            { Icon: Clock, k: tx('المواعيد', 'Hours'), v: hours || tx('بتتأكد عند الحجز', 'Confirmed on booking') },
            { Icon: Languages, k: tx('اللغات', 'Languages'), v: d.languages ? l(d.languages) : tx('عربي', 'Arabic') },
          ].map(({ Icon, k, v }, i) => (
            <div key={i} className="border-ivory/10 px-6 py-8 md:px-10 [&:nth-child(odd)]:border-e md:[&:not(:last-child)]:border-e">
              <Icon className="h-5 w-5 text-brand-light" />
              <div className="mt-4 text-xs text-ivory/60">{k}</div>
              <div className="font-display mt-1 text-xl" dir="auto">{v}</div>
            </div>
          ))}
        </div>
      </section>

      {/* About + focus */}
      <section className="mx-auto grid max-w-[1400px] gap-12 px-6 py-20 md:grid-cols-12 md:px-10 md:py-32">
        <Reveal className="md:col-span-7">
          <div className="eyebrow text-brand-deep">{tx('نبذة', 'About')}</div>
          <p className="font-display mt-6 text-2xl leading-relaxed md:text-3xl">{l(d.about ?? d.bio)}</p>
          {!!d.credentials?.length && (
            <div className="mt-10">
              <div className="eyebrow text-brand-deep">{tx('المؤهلات', 'Credentials')}</div>
              <ul className="mt-4 space-y-3">
                {d.credentials.map((c, i) => <li key={i} className="flex items-start gap-3 text-ink/75"><GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-brand-deep" />{l(c)}</li>)}
              </ul>
            </div>
          )}
        </Reveal>
        <Reveal className="md:col-span-5" delay={0.1}>
          <div className="rounded-[24px] bg-ink p-8 text-ivory md:p-10">
            <div className="eyebrow text-brand">{tx('مجالات العلاج', 'Areas of care')}</div>
            <ul className="mt-6 space-y-4">
              {focus.map((x, i) => (
                <li key={i} className="flex items-start gap-3 border-b border-ivory/10 pb-4 last:border-0 last:pb-0">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand/20 text-brand"><Check className="h-3.5 w-3.5" /></span>{l(x)}
                </li>
              ))}
            </ul>
            <Link to={`/specialties/${spec.slug}`} className="mt-8 inline-flex items-center gap-2 text-sm text-brand">{tx('كل خدمات ', 'All ') + l(spec.name)}<ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" /></Link>
          </div>
        </Reveal>
      </section>

      {/* Schedule */}
      <section id="schedule" className="grain relative overflow-hidden bg-pine py-20 text-ivory md:py-32">
        <div className="relative mx-auto max-w-[1400px] px-6 md:px-10">
          <Reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="eyebrow text-brand">{tx('المواعيد', 'Schedule')}</div>
              <h2 className="font-display mt-4 text-4xl md:text-6xl">{tx('أيام ومواعيد العيادة', 'Clinic days and hours')}</h2>
            </div>
            <p className="max-w-sm text-ivory/60">{hours ? tx(`من ${time12(d.hours!.from, 'ar')} لـ ${time12(d.hours!.to, 'ar')} في أيام العيادة.`, `${time12(d.hours!.from, 'en')} to ${time12(d.hours!.to, 'en')} on clinic days.`) : tx('الساعات بالظبط بتتأكد معاك في رسالة الحجز.', 'Exact times are confirmed in your booking message.')}</p>
          </Reveal>

          <div className="mt-12 grid grid-cols-7 gap-1.5 md:gap-3">
            {WEEK.map((x) => {
              const on = d.days.includes(x)
              return (
                <div key={x} className={`flex flex-col items-center justify-between rounded-2xl px-1 py-4 text-center transition md:rounded-[20px] md:py-8 ${on ? 'bg-brand text-ink' : 'border border-ivory/10 text-ivory/35'}`}>
                  <span className="text-[0.7rem] font-semibold md:text-base">{lang === 'ar' ? DAYS_SHORT_AR[x] : DAY_NAMES.en[x].slice(0, 3)}</span>
                  <span className={`mt-3 h-2 w-2 rounded-full md:mt-6 ${on ? 'bg-ink' : 'bg-ivory/15'}`} />
                  <span className="mt-3 hidden text-xs md:block">{on ? (hours || tx('متاح', 'Open')) : tx('مفيش', 'Off')}</span>
                </div>
              )
            })}
          </div>

          {dates.length > 0 && (
            <div className="mt-14">
              <div className="text-sm text-ivory/55">{tx('أقرب أيام متاحة، اختار وكمّل الحجز', 'Next open days: pick one to book')}</div>
              <div data-lenis-prevent-touch className="rail -mx-6 mt-4 flex gap-3 overflow-x-auto px-6 pb-2 md:mx-0 md:flex-wrap md:px-0">
                {dates.map((x) => (
                  <Link key={iso(x)} to={`${book}&date=${iso(x)}`} className="group shrink-0 rounded-2xl border border-ivory/15 px-5 py-4 transition hover:border-brand hover:bg-brand hover:text-ink">
                    <div className="text-xs text-ivory/50 group-hover:text-ink/60">{x.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'long' })}</div>
                    <div className="font-display mt-1 text-xl">{fmt(x).replace(/^[^\s,،]+[,،]?\s/, '')}</div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Visit steps from the specialty */}
      {!!spec.visit?.length && (
        <section className="mx-auto max-w-[1400px] px-6 py-20 md:px-10 md:py-32">
          <Reveal>
            <div className="eyebrow text-brand-deep">{tx('زيارتك', 'Your visit')}</div>
            <h2 className="font-display mt-4 text-4xl md:text-6xl">{tx('الزيارة خطوة بخطوة', 'Step by step')}</h2>
          </Reveal>
          <Rail className="mt-12" item="w-[78%] sm:w-[46%]" grid="md:grid-cols-4">
            {spec.visit.map((v, i) => (
              <div key={i} className="h-full rounded-[20px] border border-ink/10 bg-ivory p-7">
                <span className="font-[Barlow_Semi_Condensed] text-5xl font-semibold text-brand/50">{i + 1}</span>
                <h3 className="font-display mt-8 text-2xl">{l(v.t)}</h3>
                <p className="mt-2 leading-relaxed text-ink/60">{l(v.d)}</p>
              </div>
            ))}
          </Rail>
          {!!spec.prep?.length && (
            <div className="mt-10 rounded-[20px] bg-sand p-7 md:p-9">
              <div className="eyebrow text-brand-deep">{tx('قبل الزيارة', 'Before you come')}</div>
              <ul className="mt-4 grid gap-3 md:grid-cols-2">
                {spec.prep.map((p, i) => <li key={i} className="flex items-start gap-3 text-ink/75"><Check className="mt-1 h-4 w-4 shrink-0 text-brand-deep" />{l(p)}</li>)}
              </ul>
            </div>
          )}
        </section>
      )}

      {others.length > 0 && (
        <section className="grain relative bg-ink py-20 text-ivory md:py-28">
          <div className="mx-auto max-w-[1400px] px-6 md:px-10">
            <h2 className="font-display text-3xl md:text-5xl">{tx('دكاترة تانيين في المركز', 'Other doctors at the center')}</h2>
            <Rail className="mt-10" item="w-[74%] sm:w-[46%]" dark>
              {others.map((o) => <DoctorCard key={o.id} d={o} dark spec={l(specialties.find((s) => s.id === o.specialtyId)?.name)} />)}
            </Rail>
          </div>
        </section>
      )}
      <CTA />
    </>
  )
}

const DAYS_SHORT_AR = ['أحد', 'اتنين', 'تلات', 'أربع', 'خميس', 'جمعة', 'سبت']
