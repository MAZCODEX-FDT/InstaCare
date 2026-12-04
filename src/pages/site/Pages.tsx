import { useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { ArrowUpRight, Check, MapPin, Clock, Phone, ArrowLeft, ArrowRight, Plus } from 'lucide-react'
import BlurText from '@/components/reactbits/BlurText'
import SpotlightCard from '@/components/reactbits/SpotlightCard'
import Img from '@/components/site/Img'
import { Rail } from '@/components/site/Mobile'
import { Reveal, Stagger, prefersReducedMotion } from '@/lib/motion'
import { useI18n } from '@/i18n'
import { useStore } from '@/data/store'
import { DoctorCard, CTA } from './Home'
import type { Booking } from '@/data/types'

function PageHero({ eyebrow, title, sub, image }: { eyebrow: string; title: string; sub?: string; image?: string }) {
  const { lang } = useI18n()
  const ref = useRef<HTMLElement>(null)
  useGSAP(() => {
    if (prefersReducedMotion() || !image) return
    gsap.to('[data-ph-img]', { yPercent: 20, scale: 1.1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true } })
  }, { scope: ref })
  return (
    <section ref={ref} className={`grain relative overflow-hidden ${image ? 'min-h-[78svh]' : 'min-h-[52svh]'} flex items-end bg-ink text-ivory`}>
      {image && (
        <div data-ph-img className="absolute inset-0">
          <Img src={image} alt="" className="h-full w-full object-cover opacity-60" />
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/20" />
      <div className="relative mx-auto w-full max-w-[1400px] px-6 pb-16 pt-40 md:px-10 md:pb-20">
        <div className="eyebrow text-brand">{eyebrow}</div>
        <h1 className="font-display mt-5 max-w-4xl text-5xl leading-[1.02] md:text-7xl">
          <BlurText key={lang + title} text={title} animateBy="words" delay={80} trigger="load" className="!m-0" />
        </h1>
        {sub && <p className="mt-6 max-w-2xl text-lg text-ivory/70">{sub}</p>}
      </div>
    </section>
  )
}

export function SpecialtiesIndex() {
  const { t, l } = useI18n()
  const { specialties } = useStore()
  const list = specialties.filter((s) => s.published).sort((a, b) => a.order - b.order)
  return (
    <>
      <PageHero eyebrow={t('spec_eyebrow')} title={t('spec_title')} sub={t('hero_sub')} />
      <section className="mx-auto max-w-[1400px] px-6 py-24 md:px-10">
        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((s) => (
            <Link data-stagger key={s.id} to={`/specialties/${s.slug}`} className="group block">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[16px]">
                <Img src={s.image} alt={l(s.name)} className="h-full w-full object-cover transition duration-[1200ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent opacity-60 transition group-hover:opacity-90" />
                <span className="absolute end-5 top-5 grid h-12 w-12 place-items-center rounded-full bg-ivory/90 text-ink transition duration-500 group-hover:rotate-45 group-hover:bg-brand"><ArrowUpRight className="h-5 w-5 rtl:-scale-x-100" /></span>
                <span className="absolute bottom-5 start-6 font-[Barlow_Semi_Condensed] font-semibold text-5xl text-ivory/80">{String(s.order).padStart(2, '0')}</span>
              </div>
              <h2 className="font-display mt-5 text-3xl">{l(s.name)}</h2>
              <p className="mt-2 text-ink/60">{l(s.tagline)}</p>
            </Link>
          ))}
        </Stagger>
      </section>
      <CTA />
    </>
  )
}

export function SpecialtyPage() {
  const { slug } = useParams()
  const { t, l, lang } = useI18n()
  const { specialties, doctors } = useStore()
  const s = specialties.find((x) => x.slug === slug && x.published)
  const [open, setOpen] = useState(0)
  if (!s) return <NotFound />
  const docs = doctors.filter((d) => d.published && (s.doctorIds.includes(d.id) || d.specialtyId === s.id))
  const others = specialties.filter((x) => x.published && x.id !== s.id).sort((a, b) => a.order - b.order).slice(0, 4)
  return (
    <>
      <PageHero eyebrow={`${String(s.order).padStart(2, '0')} · ${t('spec_eyebrow')}`} title={l(s.name)} sub={l(s.tagline)} image={s.image} />

      <section className="mx-auto grid max-w-[1400px] gap-16 px-6 py-24 md:grid-cols-12 md:px-10 md:py-32">
        <Reveal className="md:col-span-7">
          <p className="font-display text-3xl leading-snug md:text-4xl">{l(s.intro)}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to={`/book?s=${s.id}`} className="inline-flex items-center gap-2 rounded-full bg-ink px-7 py-4 font-semibold text-ivory transition hover:bg-pine">{t('book')} <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" /></Link>
          </div>
        </Reveal>
        <Reveal className="md:col-span-5" delay={0.15}>
          <SpotlightCard theme="light" spotlightColor="rgba(0,166,192,0.18)" className="!rounded-[16px] !p-8">
            <div className="eyebrow text-brand-deep">{t('services')}</div>
            <ul className="mt-6 space-y-4">
              {s.services.map((x, i) => (
                <li key={i} className="flex items-start gap-3 border-b border-ink/5 pb-4 last:border-0 last:pb-0">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand/15 text-brand-deep"><Check className="h-3.5 w-3.5" /></span>
                  <span className="text-lg">{l(x)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 rounded-2xl bg-sand px-5 py-4 text-sm text-ink/70">
              {s.showPrice && s.consultFee ? (
                <span className="flex items-center justify-between"><span>{t('consult_fee')}</span><b className="font-[Barlow_Semi_Condensed] font-semibold text-2xl text-ink">{s.consultFee} {t('egp')}</b></span>
              ) : t('fee_in_reply')}
            </div>
          </SpotlightCard>
        </Reveal>
      </section>

      {!!s.treatments?.length && (
        <section className="mx-auto max-w-[1400px] px-6 pb-20 md:px-10 md:pb-32">
          <Reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="eyebrow text-brand-deep">{lang === 'ar' ? 'العلاجات بالتفصيل' : 'Treatments explained'}</div>
              <h2 className="font-display mt-4 max-w-3xl text-4xl md:text-6xl">{lang === 'ar' ? 'كل خدمة، بكلام بسيط' : 'Every service, in plain words'}</h2>
            </div>
            <p className="max-w-sm text-ink/55">{lang === 'ar' ? 'الدكتور بيحدد المناسب ليك بعد الكشف، ومفيش حاجة بتبدأ قبل ما توافق.' : 'Your doctor recommends what suits you after the consultation, and nothing starts until you agree.'}</p>
          </Reveal>
          <Rail className="mt-12" item="w-[80%] sm:w-[46%]" grid="md:grid-cols-2 lg:grid-cols-3">
            {s.treatments.map((x, i) => (
              <div key={i} className="group relative h-full overflow-hidden rounded-[22px] border border-ink/10 bg-ivory p-7 transition duration-500 hover:-translate-y-1 hover:border-brand/40 hover:shadow-[0_30px_60px_-30px_rgba(0,120,139,.45)] md:p-8">
                <span className="pointer-events-none absolute -end-2 -top-4 font-[Barlow_Semi_Condensed] text-[7rem] font-semibold leading-none text-ink/[0.04] transition group-hover:text-brand/10">{String(i + 1).padStart(2, '0')}</span>
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand/15 text-brand-deep"><Check className="h-5 w-5" /></span>
                <h3 className="font-display mt-8 text-2xl">{l(x.t)}</h3>
                <p className="mt-3 leading-relaxed text-ink/60">{l(x.d)}</p>
              </div>
            ))}
          </Rail>
        </section>
      )}

      {(s.forWhom?.length || s.visit?.length) ? (
        <section className="grain bg-ink py-24 text-ivory md:py-32">
          <div className="mx-auto grid max-w-[1400px] gap-12 px-6 md:px-10 lg:grid-cols-12">
            {!!s.forWhom?.length && (
              <Reveal className="lg:col-span-4">
                <div className="eyebrow text-brand">{lang === 'ar' ? 'مناسب ليك لو' : 'This is for you if'}</div>
                <ul className="mt-6 space-y-4">
                  {s.forWhom.map((x, i) => (
                    <li key={i} className="flex items-start gap-3 border-b border-ivory/10 pb-4 text-lg text-ivory/80 last:border-0"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />{l(x)}</li>
                  ))}
                </ul>
              </Reveal>
            )}
            {!!s.visit?.length && (
              <div className="lg:col-span-8">
                <div className="eyebrow text-brand">{lang === 'ar' ? 'الزيارة خطوة بخطوة' : 'Your visit, step by step'}</div>
                <Rail className="mt-6" item="w-[80%]" grid="md:grid-cols-2 md:gap-4" dark>
                  {s.visit.map((v, i) => (
                    <div key={i} className="h-full rounded-[18px] border border-ivory/10 bg-ink-2/70 p-7">
                      <span className="font-[Barlow_Semi_Condensed] text-4xl font-semibold text-brand/60">{i + 1}</span>
                      <h3 className="font-display mt-6 text-2xl">{l(v.t)}</h3>
                      <p className="mt-2 leading-relaxed text-ivory/60">{l(v.d)}</p>
                    </div>
                  ))}
                </Rail>
              </div>
            )}
          </div>
        </section>
      ) : null}

      {!!s.prep?.length && (
        <section className="mx-auto grid max-w-[1400px] gap-10 px-6 py-24 md:grid-cols-12 md:px-10">
          <Reveal className="md:col-span-4">
            <div className="eyebrow text-brand-deep">{lang === 'ar' ? 'قبل زيارتك' : 'Before your visit'}</div>
            <h2 className="font-display mt-4 text-4xl md:text-5xl">{lang === 'ar' ? 'عشان تستفيد من الكشف' : 'To get the most from it'}</h2>
          </Reveal>
          <Stagger className="grid gap-4 sm:grid-cols-2 md:col-span-8">
            {s.prep.map((x, i) => (
              <div data-stagger key={i} className="flex items-start gap-4 rounded-[16px] bg-sand p-6">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ivory font-[Barlow_Semi_Condensed] font-semibold text-brand-deep">{i + 1}</span>
                <span className="text-ink/75">{l(x)}</span>
              </div>
            ))}
          </Stagger>
        </section>
      )}

      {!!s.why?.length && (
        <section className="px-4 py-6 md:px-10">
          <div className="grain relative mx-auto max-w-[1400px] overflow-hidden rounded-[28px] bg-brand px-6 py-16 text-ink md:px-14 md:py-24">
            <div className="pointer-events-none absolute -bottom-32 -start-20 h-80 w-80 rounded-full bg-ivory/30 blur-[90px]" />
            <h2 className="font-display relative max-w-2xl text-4xl md:text-6xl">{lang === 'ar' ? `ليه ${l(s.name)} في إنستا كير؟` : `Why ${l(s.name)} at Insta Care?`}</h2>
            <div className="relative mt-12 grid gap-8 md:grid-cols-3">
              {s.why.map((w, i) => (
                <Reveal key={i} delay={i * 0.08}>
                  <span className="font-[Barlow_Semi_Condensed] text-6xl font-semibold text-ink/25">0{i + 1}</span>
                  <h3 className="font-display mt-4 text-2xl">{l(w.t)}</h3>
                  <p className="mt-2 text-ink/70">{l(w.d)}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="bg-sand/50 py-20 md:py-24">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10">
          <h2 className="font-display text-4xl md:text-5xl">{t('doctors_in')}</h2>
          {docs.length ? (
            <Rail className="mt-12" item="w-[78%] sm:w-[46%]">
              {docs.map((d) => (
                <div key={d.id}>
                  <DoctorCard d={d} spec={l(s.name)} />
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {[6, 0, 1, 2, 3, 4, 5].map((x) => (
                      <span key={x} className={`rounded-full px-2.5 py-1 text-xs ${d.days.includes(x) ? 'bg-ink text-ivory' : 'bg-ink/5 text-ink/35'}`}>
                        {(lang === 'ar' ? ['أحد', 'اتنين', 'تلات', 'أربع', 'خميس', 'جمعة', 'سبت'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])[x]}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </Rail>
          ) : (
            <p className="mt-6 text-ink/55">{t('doctor_soon')}</p>
          )}
        </div>
      </section>

      {!!s.aftercare?.length && (
        <section className="mx-auto grid max-w-[1400px] gap-10 px-6 pt-20 md:grid-cols-12 md:px-10 md:pt-28">
          <Reveal className="md:col-span-4">
            <div className="eyebrow text-brand-deep">{lang === 'ar' ? 'بعد الزيارة' : 'After your visit'}</div>
            <h2 className="font-display mt-4 text-4xl md:text-5xl">{lang === 'ar' ? 'عشان النتيجة تكمل' : 'Looking after yourself'}</h2>
            <p className="mt-4 text-ink/55">{lang === 'ar' ? 'نصايح عامة، ودكتورك هيديك تعليمات خاصة بحالتك.' : 'General advice; your doctor will give you instructions for your own case.'}</p>
          </Reveal>
          <ol className="space-y-3 md:col-span-8">
            {s.aftercare.map((x, i) => (
              <Reveal key={i} delay={i * 0.05}>
                <li className="flex items-center gap-5 rounded-[18px] border border-ink/10 p-5 md:p-6">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink font-[Barlow_Semi_Condensed] font-semibold text-brand">{i + 1}</span>
                  <span className="text-ink/75 md:text-lg">{l(x)}</span>
                </li>
              </Reveal>
            ))}
          </ol>
        </section>
      )}

      {s.faqs.length > 0 && (
        <section className="mx-auto grid max-w-[1400px] gap-12 px-6 py-24 md:grid-cols-12 md:px-10">
          <h2 className="font-display text-4xl md:col-span-4 md:text-5xl">{t('faq_title')}</h2>
          <div className="md:col-span-8">
            {s.faqs.map((f, i) => (
              <div key={i} className="border-b border-ink/10">
                <button onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between gap-6 py-6 text-start">
                  <span className="font-display text-xl md:text-2xl">{l(f.q)}</span>
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ink/15 transition duration-500 ${open === i ? 'rotate-45 bg-ink text-brand' : ''}`}><Plus className="h-4 w-4" /></span>
                </button>
                <div className={`grid transition-all duration-700 ${open === i ? 'grid-rows-[1fr] pb-6 opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                  <p className="overflow-hidden text-ink/60">{l(f.a)}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-[1400px] px-6 pb-24 md:px-10">
        <h2 className="font-display text-3xl">{t('other_specs')}</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {others.map((o) => (
            <Link key={o.id} to={`/specialties/${o.slug}`} className="group relative h-56 overflow-hidden rounded-3xl">
              <Img src={o.image} alt={l(o.name)} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 to-transparent" />
              <span className="font-display absolute bottom-5 start-5 text-2xl text-ivory">{l(o.name)}</span>
            </Link>
          ))}
        </div>
      </section>
      <CTA />
    </>
  )
}

export function DoctorsPage() {
  const { t, l } = useI18n()
  const { doctors, specialties } = useStore()
  return (
    <>
      <PageHero eyebrow={t('doctors_eyebrow')} title={t('doctors_title')} />
      <section className="mx-auto max-w-[1400px] px-6 py-24 md:px-10">
        <Stagger className="grid gap-6 md:grid-cols-3">
          {doctors.filter((d) => d.published && specialties.some((s) => s.id === d.specialtyId && s.published)).map((d) => <DoctorCard key={d.id} d={d} spec={l(specialties.find((s) => s.id === d.specialtyId)?.name)} />)}
        </Stagger>
      </section>
      <CTA />
    </>
  )
}

const SLOTS = ['10:00', '11:00', '12:00', '13:00', '14:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00']

export function BookPage() {
  const { t, l, lang } = useI18n()
  const { specialties, doctors, upsert, uid, bookings } = useStore()
  const [params] = useSearchParams()
  const [step, setStep] = useState(() => (params.get('s') && (params.get('d') || params.get('date')) ? 1 : 0))
  const [done, setDone] = useState(false)
  const [err, setErr] = useState('')
  const [f, setF] = useState({ specialtyId: params.get('s') || '', doctorId: params.get('d') || '', date: params.get('date') || '', slot: '', name: '', phone: '', firstVisit: true, notes: '' })
  const list = specialties.filter((s) => s.published).sort((a, b) => a.order - b.order)
  const docs = doctors.filter((d) => d.published && d.specialtyId === f.specialtyId)

  const days = useMemo(() => {
    const out: Date[] = []
    const start = new Date(Math.max(Date.now(), new Date('2027-01-01').getTime()))
    const doc = doctors.find((x) => x.id === f.doctorId)
    for (let i = 0; out.length < 14 && i < 60; i++) {
      const d = new Date(start.getTime() + i * 864e5)
      // the chosen doctor's clinic days, otherwise every day but Friday (until hours are confirmed)
      if (doc ? doc.days.includes(d.getDay()) : d.getDay() !== 5) out.push(d)
    }
    return out
  }, [doctors, f.doctorId])
  const docHours = doctors.find((x) => x.id === f.doctorId)?.hours
  const slots = docHours?.from && docHours?.to ? SLOTS.filter((x) => x >= docHours.from && x < docHours.to) : SLOTS
  const taken = new Set(bookings.filter((b) => b.date === f.date && b.specialtyId === f.specialtyId && b.status !== 'cancelled').map((b) => b.slot))
  const fmt = (d: Date) => d.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

  const submit = () => {
    if (!f.name.trim()) return setErr(t('b_err_name'))
    if (!/^01[0125]\d{8}$/.test(f.phone.replace(/\s/g, ''))) return setErr(t('b_err_phone'))
    const b: Booking = {
      id: uid(), createdAt: new Date().toISOString(), name: f.name.trim(), phone: f.phone.replace(/\s/g, ''),
      specialtyId: f.specialtyId, doctorId: f.doctorId || undefined, date: f.date, slot: f.slot,
      firstVisit: f.firstVisit, notes: f.notes, source: 'الموقع', status: 'new', reminderSent: false,
    }
    upsert('bookings', b)
    setDone(true)
  }

  const canNext = [!!f.specialtyId, !!f.date && !!f.slot, true][step]
  const Prev = lang === 'ar' ? ArrowRight : ArrowLeft
  const Next = lang === 'ar' ? ArrowLeft : ArrowRight

  return (
    <section className="grain relative overflow-hidden min-h-[100svh] bg-ink pb-24 pt-36 text-ivory">
      <div className="pointer-events-none absolute -top-32 end-0 h-[500px] w-[600px] rounded-full bg-brand/20 blur-[120px]" />
      <div className="relative mx-auto max-w-[1000px] px-6">
        <div className="eyebrow text-brand">{t('book')}</div>
        <h1 className="font-display mt-4 text-5xl md:text-7xl">{t('b_title')}</h1>
        <p className="mt-4 max-w-xl text-ivory/60">{t('b_sub')}</p>

        {done ? (
          <div className="glass mt-12 rounded-[18px] p-10 text-center md:p-16">
            <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-brand text-ink"><Check className="h-9 w-9" /></div>
            <h2 className="font-display mt-8 text-4xl">{t('b_done_t')}</h2>
            <p className="mx-auto mt-3 max-w-md text-ivory/70">{t('b_done_d')}</p>
            <Link to="/" className="mt-10 inline-flex rounded-full border border-ivory/20 px-7 py-3 hover:border-brand hover:text-brand">{t('nav_home')}</Link>
          </div>
        ) : (
          <div className="glass mt-12 rounded-[18px] p-6 md:p-10">
            <ol className="flex gap-2">
              {[t('b_step1'), t('b_step2'), t('b_step3')].map((x, i) => (
                <li key={i} className={`flex-1 border-t-2 pt-3 text-sm transition ${i <= step ? 'border-brand text-ivory' : 'border-ivory/15 text-ivory/40'}`}>
                  <span className="font-[Barlow_Semi_Condensed] font-semibold me-2">0{i + 1}</span>{x}
                </li>
              ))}
            </ol>

            <div className="mt-10 min-h-[320px]">
              {step === 0 && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {list.map((s) => (
                    <button key={s.id} onClick={() => setF({ ...f, specialtyId: s.id, doctorId: '' })}
                      className={`flex items-center justify-between rounded-2xl border px-5 py-4 text-start transition ${f.specialtyId === s.id ? 'border-brand bg-brand/10' : 'border-ivory/10 hover:border-ivory/30'}`}>
                      <span><span className="block text-lg">{l(s.name)}</span><span className="text-xs text-ivory/50">{l(s.tagline)}</span></span>
                      {f.specialtyId === s.id && <Check className="h-5 w-5 shrink-0 text-brand" />}
                    </button>
                  ))}
                </div>
              )}
              {step === 1 && (
                <div>
                  {docs.length > 0 && (
                    <div className="mb-8 flex flex-wrap gap-2">
                      {[{ id: '', name: { ar: t('b_any_doctor'), en: t('b_any_doctor') } }, ...docs].map((d) => (
                        <button key={d.id} onClick={() => setF({ ...f, doctorId: d.id, date: '', slot: '' })} className={`rounded-full border px-4 py-2 text-sm ${f.doctorId === d.id ? 'border-brand bg-brand text-ink' : 'border-ivory/15'}`}>{l(d.name)}</button>
                      ))}
                    </div>
                  )}
                  <div className="text-sm text-ivory/50">{t('b_date')}</div>
                  <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-2" data-lenis-prevent>
                    {days.map((d) => {
                      const v = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
                      return (
                        <button key={v} onClick={() => setF({ ...f, date: v, slot: '' })} className={`shrink-0 rounded-2xl border px-4 py-3 text-sm transition ${f.date === v ? 'border-brand bg-brand text-ink' : 'border-ivory/15 hover:border-ivory/40'}`}>{fmt(d)}</button>
                      )
                    })}
                  </div>
                  {f.date && (
                    <>
                      <div className="mt-8 text-sm text-ivory/50">{t('b_slot')}</div>
                      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6" dir="ltr">
                        {slots.map((s) => (
                          <button key={s} disabled={taken.has(s)} onClick={() => setF({ ...f, slot: s })}
                            className={`rounded-xl border py-3 text-sm transition disabled:cursor-not-allowed disabled:opacity-25 disabled:line-through ${f.slot === s ? 'border-brand bg-brand text-ink' : 'border-ivory/15 hover:border-ivory/40'}`}>{s}</button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
              {step === 2 && (
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="block"><span className="text-sm text-ivory/60">{t('b_name')}</span>
                    <input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className="mt-2 w-full rounded-2xl border border-ivory/15 bg-ivory/5 px-5 py-4 outline-none focus:border-brand" /></label>
                  <label className="block"><span className="text-sm text-ivory/60">{t('b_phone')}</span>
                    <input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} inputMode="tel" dir="ltr" placeholder="01xxxxxxxxx" className="mt-2 w-full rounded-2xl border border-ivory/15 bg-ivory/5 px-5 py-4 text-start outline-none focus:border-brand rtl:text-right" /></label>
                  <label className="block sm:col-span-2"><span className="text-sm text-ivory/60">{t('b_notes')}</span>
                    <textarea value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} rows={3} className="mt-2 w-full rounded-2xl border border-ivory/15 bg-ivory/5 px-5 py-4 outline-none focus:border-brand" /></label>
                  <label className="flex items-center gap-3 text-ivory/80">
                    <input type="checkbox" checked={f.firstVisit} onChange={(e) => setF({ ...f, firstVisit: e.target.checked })} className="h-5 w-5 accent-[#00a6c0]" /> {t('b_first')}
                  </label>
                  {err && <p className="text-sm text-red-300 sm:col-span-2">{err}</p>}
                </div>
              )}
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-ivory/10 pt-6">
              <button onClick={() => setStep((s) => Math.max(0, s - 1))} className={`inline-flex items-center gap-2 text-ivory/60 hover:text-ivory ${step === 0 ? 'invisible' : ''}`}><Prev className="h-4 w-4" />{t('back')}</button>
              {step < 2 ? (
                <button disabled={!canNext} onClick={() => setStep((s) => s + 1)} className="inline-flex items-center gap-2 rounded-full bg-brand px-7 py-3.5 font-semibold text-ink transition disabled:opacity-30">{t('next')} <Next className="h-4 w-4" /></button>
              ) : (
                <button onClick={submit} className="inline-flex items-center gap-2 rounded-full bg-brand px-7 py-3.5 font-semibold text-ink">{t('confirm')}</button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export function ContactPage() {
  const { t, l } = useI18n()
  const { settings } = useStore()
  const rows = [
    { Icon: MapPin, k: t('address'), v: l(settings.address) },
    { Icon: Clock, k: t('hours'), v: l(settings.hours) },
    { Icon: Phone, k: t('phone'), v: settings.phone || t('soon') },
  ]
  return (
    <>
      <PageHero eyebrow={t('nav_contact')} title={t('contact_title')} />
      <section className="mx-auto grid max-w-[1400px] gap-10 px-6 py-24 md:grid-cols-2 md:px-10">
        <Stagger className="space-y-4">
          {rows.map(({ Icon, k, v }) => (
            <div data-stagger key={k} className="glass-light flex items-start gap-5 rounded-3xl p-7">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-ink text-brand"><Icon className="h-5 w-5" /></span>
              <div><div className="text-sm text-ink/50">{k}</div><div className="font-display mt-1 text-2xl">{v}</div></div>
            </div>
          ))}
          <div data-stagger className="flex gap-3 pt-4">
            <Link to="/book" className="rounded-full bg-ink px-7 py-4 font-semibold text-ivory">{t('book')}</Link>
            <a href={settings.mapUrl} target="_blank" rel="noreferrer" className="rounded-full border border-ink/20 px-7 py-4">{t('open_map')}</a>
          </div>
        </Stagger>
        <Reveal className="overflow-hidden rounded-[18px] border border-ink/10 bg-sand">
          <iframe title="map" src={`https://www.google.com/maps?q=${encodeURIComponent('المقطم الهضبة الوسطى')}&output=embed`} className="h-[460px] w-full grayscale-[60%]" loading="lazy" />
        </Reveal>
      </section>
    </>
  )
}

export function NotFound() {
  const { t } = useI18n()
  return (
    <section className="grid min-h-[80svh] place-items-center bg-ink px-6 text-center text-ivory">
      <div>
        <div className="font-[Barlow_Semi_Condensed] font-semibold text-[9rem] leading-none text-brand">404</div>
        <Link to="/" className="mt-6 inline-flex rounded-full border border-ivory/20 px-7 py-3">{t('nav_home')}</Link>
      </div>
    </section>
  )
}
