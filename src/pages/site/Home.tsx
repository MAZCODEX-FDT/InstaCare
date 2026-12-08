import { PackagesSection } from './Packages'
import { useMemo, useRef, useState, useEffect, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { ArrowUpRight, CalendarCheck, FileText, Building2, Plus, ArrowDown } from 'lucide-react'
import Aurora from '@/components/reactbits/Aurora'
import BlurText from '@/components/reactbits/BlurText'
import ShinyText from '@/components/reactbits/ShinyText'
import CountUp from '@/components/reactbits/CountUp'
import SpotlightCard from '@/components/reactbits/SpotlightCard'
import ScrollReveal from '@/components/reactbits/ScrollReveal'
import Magnet from '@/components/reactbits/Magnet'
import TextRotate from '@/components/site/TextRotate'
import ScrollExpandMedia from '@/components/site/ScrollExpandMedia'
import ImageAccordion from '@/components/site/ImageAccordion'
import ContainerScroll from '@/components/site/ContainerScroll'
import Img from '@/components/site/Img'
import { Mark } from '@/components/site/Logo'
import { Reveal, Stagger, prefersReducedMotion } from '@/lib/motion'
import { useI18n } from '@/i18n'
import { useStore } from '@/data/store'
import { IMAGES } from '@/data/seed'
import { MeshBg, Countdown, Rail, StackCards } from '@/components/site/Mobile'
import { Treatments, Standards, FirstVisit, HealthNotes, FindUs } from './More'

function useIsDesktop() {
  const [d, setD] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 768)
  useEffect(() => {
    const on = () => setD(window.innerWidth >= 768)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return d
}

function Hero() {
  const { t, l, lang } = useI18n()
  const { specialties, settings } = useStore()
  const desktop = useIsDesktop()
  const ref = useRef<HTMLElement>(null)
  const words = useMemo(() => specialties.filter((s) => s.published).sort((a, b) => a.order - b.order).map((s) => l(s.name)), [specialties, l])
  const daysLeft = Math.ceil((new Date(settings.openingDate).getTime() - Date.now()) / 864e5)

  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.from('[data-hero-fade]', { y: 30, opacity: 0, duration: 1.4, stagger: 0.12, ease: 'expo.out', delay: 0.6 })
    gsap.to('[data-hero-inner]', { yPercent: 18, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true } })
  }, { scope: ref })

  return (
    <section ref={ref} className="grain relative flex min-h-[100svh] items-end overflow-hidden bg-ink text-ivory">
      <div className="absolute inset-0 opacity-90">
        {desktop && !prefersReducedMotion() ? (
          <Aurora colorStops={['#283b48', '#00a6c0', '#222831']} amplitude={0.9} blend={0.6} speed={0.5} />
        ) : (
          <MeshBg />
        )}
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(to_top,#222831_5%,transparent_60%)]" />
      {/* Team cutout (transparent PNG/WebP). Hidden until the file exists. */}
      <div aria-hidden className="pointer-events-none absolute bottom-0 end-0 hidden h-[94%] w-[46%] max-w-[900px] xl:w-[55%] items-end justify-end lg:flex">
        <div className="absolute bottom-0 end-[8%] h-[70%] w-[80%] rounded-full bg-brand/25 blur-[110px]" />
        <img src={IMAGES.team} alt="" onError={(e) => { e.currentTarget.parentElement!.style.display = 'none' }}
          className="team-mask relative h-full w-full object-contain object-bottom" />
      </div>
      <div aria-hidden className="float-y pointer-events-none absolute end-[-18%] top-[14%] h-[62vw] w-[62vw] opacity-[0.13] md:hidden">
        <Mark variant="white" className="h-full w-full" />
      </div>

      <div data-hero-inner className="relative mx-auto w-full max-w-[1400px] px-6 pb-32 pt-36 md:px-10 md:pb-24 md:pt-40">
        <div data-hero-fade className="flex flex-wrap items-center gap-3">
          <span className="glass rounded-full px-4 py-1.5 text-xs text-ivory/80">{t('hero_eyebrow')}</span>
          {daysLeft > 0 && (
            <span className="glass hidden rounded-full px-4 py-1.5 text-xs md:inline">
              <ShinyText text={`${t('opening_in')} ${daysLeft} ${t('days')}`} color="#d8d7ce" shineColor="#ffffff" speed={3} />
            </span>
          )}
        </div>

        <div className="lg:w-[52%]">
        <h1 className="font-display mt-8 max-w-[15ch] text-[13vw] leading-[0.95] md:text-[7.2vw] lg:text-[5.4rem]">
          <BlurText key={lang} text={t('hero_title_1')} animateBy="words" delay={90} direction="bottom" trigger="load" className="!m-0" />
        </h1>

        <div className="mt-8 grid items-end gap-10 md:grid-cols-12 lg:grid-cols-1">
          <div className="md:col-span-7 lg:col-span-1">
            <p data-hero-fade className="font-display text-2xl text-stone md:text-3xl">
              <span className="block">{t('hero_rotate_pre')}</span>
              <TextRotate words={words} className="text-brand" />
            </p>
            <p data-hero-fade className="mt-5 max-w-xl text-[1.05rem] leading-relaxed text-ivory/65">{t('hero_sub')}</p>
          </div>
          <div data-hero-fade className="flex flex-wrap gap-3 md:col-span-5 md:justify-end lg:col-span-1 lg:justify-start">
            <Magnet padding={60} magnetStrength={3}>
              <Link to="/book" className="group inline-flex items-center gap-3 rounded-full bg-brand py-4 pe-4 ps-7 font-semibold text-ink transition hover:bg-brand-soft">
                {t('book')}
                <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-brand transition group-hover:rotate-45"><ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" /></span>
              </Link>
            </Magnet>
            <a href="#specialties" className="glass inline-flex items-center gap-2 rounded-full px-7 py-4 text-ivory/90 transition hover:text-ivory">
              {t('explore')}
            </a>
          </div>
        </div>

        </div>

        {/* Team cutout on phones and tablets */}
        <div aria-hidden className="relative -mx-6 mt-10 flex justify-center lg:hidden">
          <div className="absolute inset-x-10 bottom-0 h-2/3 rounded-full bg-brand/25 blur-[70px]" />
          <img src={IMAGES.team} alt="" onError={(e) => { e.currentTarget.parentElement!.style.display = 'none' }}
            className="relative max-h-[420px] w-full object-contain object-bottom [mask-image:linear-gradient(to_top,transparent,#000_10%)] md:max-h-[560px]" />
        </div>

        {/* Phones: tap your need, then a live countdown */}
        <div className="mt-10 md:hidden">
          <p className="text-sm text-ivory/55">{lang === 'ar' ? 'محتاج إيه النهارده؟' : 'What do you need today?'}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {specialties.filter((s) => s.published).sort((a, b) => a.order - b.order).map((s, i) => (
              <Link key={s.id} to={`/book?s=${s.id}`} style={{ animationDelay: `${1.1 + i * 0.12}s` }}
                className="chip-in glass inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm text-ivory">
                <span className="h-1.5 w-1.5 rounded-full bg-brand" />{l(s.name)}
              </Link>
            ))}
          </div>
          {daysLeft > 0 && (
            <div className="mt-8">
              <p className="mb-3 text-xs tracking-wide text-ivory/45">{lang === 'ar' ? 'باقي على الافتتاح' : 'Opening in'}</p>
              <Countdown to={settings.openingDate} />
            </div>
          )}
        </div>

        <div data-hero-fade className="mt-16 hidden items-center gap-3 text-xs text-ivory/40 md:flex">
          <ArrowDown className="h-4 w-4 animate-bounce" /> {t('scroll')}
        </div>
      </div>
    </section>
  )
}

function Marquee() {
  const { specialties } = useStore()
  const { l } = useI18n()
  const ref = useRef<HTMLDivElement>(null)
  const list = specialties.filter((s) => s.published).sort((a, b) => a.order - b.order)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    const tween = gsap.to('[data-track]', { xPercent: -50, duration: 40, ease: 'none', repeat: -1, force3D: true })
    // speed up with scroll velocity
    return ScrollTriggerVelocity(tween, ref.current)
  }, { scope: ref })
  return (
    <div ref={ref} className="overflow-hidden border-y border-ivory/10 bg-pine py-6" dir="ltr">
      <div data-track className="flex w-max will-change-transform gap-12 whitespace-nowrap font-display text-3xl text-ivory/85 md:text-5xl">
        {Array.from({ length: Math.max(2, Math.ceil(12 / Math.max(list.length, 1))) * 2 }, () => list).flat().map((s, i) => (
          <span key={i} className="flex items-center gap-12">
            {l(s.name)} <Plus className="h-6 w-6 text-brand" />
          </span>
        ))}
      </div>
    </div>
  )
}

// Small helper: speed the marquee up with scroll velocity, then ease back.
// One ticker drives timeScale, so scrolling never stacks competing tweens (that caused the stutter on phones).
import { ScrollTrigger } from 'gsap/ScrollTrigger'
function ScrollTriggerVelocity(tween: gsap.core.Tween, trigger: Element | null) {
  let boost = 0
  const st = ScrollTrigger.create({
    trigger, start: 'top bottom', end: 'bottom top',
    onUpdate: (self) => { boost = Math.max(boost, Math.min(Math.abs(self.getVelocity()) / 400, 4)) },
  })
  const tick = () => {
    boost *= 0.93
    if (boost < 0.01) boost = 0
    tween.timeScale(1 + boost)
  }
  gsap.ticker.add(tick)
  return () => { gsap.ticker.remove(tick); st.kill() }
}

function Manifesto() {
  const { lang } = useI18n()
  return (
    <section className="mx-auto max-w-[1200px] px-6 py-20 md:px-10 md:py-40">
      <ScrollReveal key={lang} splitBy="words" baseOpacity={0.12} enableBlur blurStrength={6} baseRotation={0} textClassName="font-display text-[2rem] leading-[1.25] md:text-[3.4rem] text-ink">
        {lang === 'ar'
          ? 'الرعاية الطبية الحقيقية تبدأ بالثقة: طبيب تطمئن إليه، وموعد يُحترم، وتكلفة واضحة قبل أن تبدأ. في إنستا كير جمعنا الثلاثة تحت سقف واحد، في قلب المقطم.'
          : 'Real care begins with trust: a doctor you can rely on, an appointment that is kept, and a cost that is clear before you begin. At Insta Care, we bring all three together under one roof, in the heart of Mokattam.'}
      </ScrollReveal>
    </section>
  )
}

function Promises() {
  const { t } = useI18n()
  const items = [
    { Icon: CalendarCheck, t: t('p1_t'), d: t('p1_d') },
    { Icon: FileText, t: t('p2_t'), d: t('p2_d') },
    { Icon: Building2, t: t('p3_t'), d: t('p3_d') },
  ]
  return (
    <section className="grain relative bg-ink py-20 text-ivory md:py-36">
      <div className="mx-auto max-w-[1400px] px-6 md:px-10">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="eyebrow text-brand">{t('promise_eyebrow')}</div>
            <h2 className="font-display mt-4 max-w-2xl text-4xl md:text-6xl">{t('promise_title')}</h2>
          </div>
        </Reveal>
        <StackCards className="mt-12 space-y-5 pb-4 md:mt-16 md:grid md:grid-cols-3 md:gap-5 md:space-y-0 md:pb-0">
          {items.map(({ Icon, t: title, d }, i) => (
            <div key={i} className="h-full">
              <SpotlightCard theme="dark" spotlightColor="rgba(0,166,192,0.22)" className="h-full min-h-[300px] !rounded-[20px] !p-8 shadow-[0_-20px_50px_-20px_rgba(0,0,0,.6)] md:min-h-0 md:!p-9 md:shadow-none" style={{ '--spotlight-card-surface': '#283b48', '--spotlight-card-border': 'rgba(216,215,206,0.12)' } as CSSProperties}>
                <div className="flex items-center justify-between">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl border border-brand/30 text-brand"><Icon className="h-6 w-6" /></span>
                  <span className="font-[Barlow_Semi_Condensed] font-semibold text-5xl text-ivory/10">0{i + 1}</span>
                </div>
                <h3 className="font-display mt-12 text-3xl text-ivory">{title}</h3>
                <p className="mt-3 leading-relaxed text-ivory/60">{d}</p>
              </SpotlightCard>
            </div>
          ))}
        </StackCards>
      </div>
    </section>
  )
}

function Specialties() {
  const { t } = useI18n()
  const { specialties } = useStore()
  const list = specialties.filter((s) => s.published).sort((a, b) => a.order - b.order)
  return (
    <section id="specialties" className="bg-brand-soft">
     <div className="mx-auto max-w-[1400px] px-4 py-20 md:px-10 md:py-36">
      <Reveal className="mb-14 flex flex-col justify-between gap-6 px-2 md:flex-row md:items-end">
        <div>
          <div className="eyebrow text-brand-deep">{t('spec_eyebrow')}</div>
          <h2 className="font-display mt-4 max-w-3xl text-4xl md:text-6xl">{t('spec_title')}</h2>
        </div>
        <p className="max-w-xs text-ink/70">{t('spec_hint')}</p>
      </Reveal>
      <ImageAccordion items={list} />
     </div>
    </section>
  )
}

function Stats() {
  const { t } = useI18n()
  const { specialties } = useStore()
  const n = specialties.filter((s) => s.published).length
  const stats = [
    { v: n, s: '', label: t('stats_1') },
    { v: 1, s: '', label: t('stats_2'), pre: '' },
    { v: 100, s: '%', label: t('stats_3') },
    { v: 24, s: 'h', label: t('stats_4') },
  ]
  return (
    <section className="border-y border-ink/10 bg-brand-soft text-ink">
      <Stagger className="mx-auto grid max-w-[1400px] grid-cols-2 md:grid-cols-4">
        {stats.map((x, i) => (
          <div data-stagger key={i} className="border-ink/10 px-6 py-14 text-center md:px-10 [&:not(:last-child)]:md:border-e [&:nth-child(odd)]:border-e md:[&:nth-child(odd)]:border-e">
            <div className="font-[Barlow_Semi_Condensed] font-semibold text-6xl text-ink md:text-7xl" dir="ltr">
              <CountUp to={x.v} duration={2} />{x.s}
            </div>
            <div className="mt-3 text-sm text-ink/75">{x.label}</div>
          </div>
        ))}
      </Stagger>
    </section>
  )
}

function Journey() {
  const { t } = useI18n()
  const ref = useRef<HTMLElement>(null)
  const steps = [1, 2, 3, 4, 5].map((i) => ({ t: t(`j${i}_t` as 'j1_t'), d: t(`j${i}_d` as 'j1_d') }))
  useGSAP(() => {
    if (prefersReducedMotion()) return
    const mm = gsap.matchMedia()
    mm.add('(min-width: 1024px)', () => {
      const track = ref.current!.querySelector<HTMLElement>('[data-jtrack]')!
      const dist = () => track.scrollWidth - window.innerWidth + 80
      const rtl = document.documentElement.dir === 'rtl'
      gsap.to(track, {
        x: () => (rtl ? dist() : -dist()), ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top top', end: () => '+=' + dist(), scrub: true, pin: true, anticipatePin: 1, invalidateOnRefresh: true },
      })
      gsap.fromTo('[data-jprogress]', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: () => '+=' + dist(), scrub: true } })
    })
  }, { scope: ref })
  return (
    <section ref={ref} className="relative overflow-hidden bg-ivory py-20 lg:flex lg:h-[100svh] lg:flex-col lg:justify-center lg:py-0">
      <div className="mx-auto w-full max-w-[1400px] px-6 md:px-10">
        <div className="eyebrow text-brand-deep">{t('journey_eyebrow')}</div>
        <h2 className="font-display mt-4 text-4xl md:text-6xl">{t('journey_title')}</h2>
        <div className="mt-8 hidden h-px w-full bg-ink/10 lg:block"><div data-jprogress className="h-px origin-left bg-brand rtl:origin-right" /></div>
      </div>
      <div data-jtrack data-lenis-prevent-touch className="rail mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-2 md:px-10 lg:mt-12 lg:w-max lg:gap-6 lg:overflow-visible lg:pb-0">
        {steps.map((s, i) => (
          <div key={i} className="glass-light relative flex min-h-[340px] w-[78%] shrink-0 snap-center flex-col justify-between rounded-[20px] p-8 sm:w-[46%] lg:h-[420px] lg:w-[400px] lg:p-9">
            <span className="font-[Barlow_Semi_Condensed] font-semibold text-8xl leading-none text-brand/40">{i + 1}</span>
            <div>
              <h3 className="font-display text-3xl">{s.t}</h3>
              <p className="mt-3 text-ink/60">{s.d}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Doctors() {
  const { t, l } = useI18n()
  const { doctors, specialties } = useStore()
  const list = doctors.filter((d) => d.published && specialties.some((s) => s.id === d.specialtyId && s.published))
  return (
    <section className="bg-stone">
     <div className="mx-auto max-w-[1400px] px-6 py-20 md:px-10 md:py-36">
      <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <div className="eyebrow text-ink-2">{t('doctors_eyebrow')}</div>
          <h2 className="font-display mt-4 text-4xl md:text-6xl">{t('doctors_title')}</h2>
        </div>
        <Link to="/doctors" className="inline-flex items-center gap-2 border-b border-ink/40 pb-1 text-ink/80 hover:text-ink">{t('nav_doctors')} <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" /></Link>
      </Reveal>
      <Rail className="mt-12 md:mt-14" item="w-[78%] sm:w-[48%]">
        {list.map((d) => <DoctorCard key={d.id} d={d} onStone spec={l(specialties.find((s) => s.id === d.specialtyId)?.name)} />)}
      </Rail>
     </div>
    </section>
  )
}

export function DoctorCard({ d, spec, onStone = false, dark = false }: { d: import('@/data/types').Doctor; spec: string; onStone?: boolean; dark?: boolean }) {
  const { l, t } = useI18n()
  return (
    <Link to={`/doctors/${d.id}`} data-stagger className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[16px] bg-ink">
        {d.photo ? (
          <Img src={d.photo} alt={l(d.name)} className="h-full w-full object-cover transition duration-[1200ms] group-hover:scale-105" />
        ) : (
          <div className="grain relative flex h-full w-full items-center justify-center bg-[radial-gradient(90%_70%_at_50%_20%,#283b48,#222831)]">
            <Mark variant="white" className="h-28 w-28 opacity-20" />
            <span className="absolute bottom-5 start-5 rounded-full border border-ivory/15 px-3 py-1 text-[0.7rem] text-ivory/50">{t('doctor_photo_soon')}</span>
          </div>
        )}
      </div>
      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-2xl">{l(d.name)}</h3>
          <p className={`mt-1 text-sm ${dark ? 'text-brand-light' : onStone ? 'font-semibold text-ink-2' : 'text-brand-deep'}`}>{spec || l(d.title)}</p>
        </div>
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border transition duration-500 group-hover:rotate-45 ${dark ? 'border-ivory/20 group-hover:bg-brand group-hover:text-ink' : 'border-ink/20 group-hover:bg-ink group-hover:text-brand'}`}><ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" /></span>
      </div>
      <p className={`mt-3 ${dark ? 'text-ivory/70' : onStone ? 'text-ink/80' : 'text-ink/60'}`}>{l(d.bio)}</p>
    </Link>
  )
}

function LabSection() {
  const { lang } = useI18n()
  return (
    <section className="bg-ivory py-20 md:py-36">
      <ContainerScroll
        header={
          <>
            <div className="eyebrow text-brand-deep">{lang === 'ar' ? 'معمل وأشعة' : 'Lab & imaging'}</div>
            <h2 className="font-display mt-4 text-4xl md:text-6xl">{lang === 'ar' ? 'التحاليل والأشعة في نفس الزيارة' : 'Tests and imaging in the same visit'}</h2>
            <p className="mx-auto mt-5 max-w-xl text-ink/60">{lang === 'ar' ? 'من غير ما تلف على أماكن تانية: الدكتور بيطلب، والنتيجة بتوصله.' : 'No running between addresses: your doctor orders, and the results come straight back.'}</p>
          </>
        }
      >
        <Img src={IMAGES.lab} alt="" className="aspect-[16/9] w-full object-cover" />
      </ContainerScroll>
    </section>
  )
}

function FAQ() {
  const { t, lang } = useI18n()
  const qs = lang === 'ar'
    ? [
        ['هعرف السعر إمتى؟', 'سعر الكشف بيوصلك في رسالة تأكيد الحجز، وبعد الكشف بتاخد خطة علاج مكتوبة بسعر كل خطوة قبل ما نبدأ.'],
        ['ينفع أشوف تخصصين في نفس الزيارة؟', 'أيوه، لو الدكتور شاف إنك محتاج تخصص تاني، بنرتب لك الكشف في نفس اليوم على قد ما نقدر.'],
        ['الحجز بيتأكد إزاي؟', 'بعد ما تحجز من الموقع أو واتساب، بتوصلك رسالة تأكيد، وتذكير قبل ميعادك بيوم.'],
        ['المركز فين بالظبط؟', 'في الهضبة الوسطى بالمقطم. العنوان التفصيلي ولينك الخريطة في صفحة تواصل معنا.'],
        ['فيه دكتورات ستات؟', 'أيوه، عيادة الجلدية والتجميل مع د. أميرة، وعيادة السمنة والتخسيس مع د. ياسمين.'],
        ['ينفع أحجز لحد من العيلة؟', 'أيوه، اكتب اسمه ورقمه في الحجز، أو ابعتلنا على واتساب وإحنا نرتب.'],
        ['لو حبيت ألغي أو أغيّر ميعادي؟', 'ابعتلنا قبلها بيوم لو تقدر، وهنلاقيلك ميعاد تاني يناسبك.'],
        ['هل الكشف بيكون مع الدكتور نفسه؟', 'أيوه، كل كشف بيكون مع الدكتور المتخصص بنفسه، ومعاه وقت كافي لأسئلتك.'],
      ]
    : [
        ['When will I know the cost?', 'The consultation fee is in your booking confirmation, and after the visit you receive a written plan pricing every step before anything begins.'],
        ['Can I see two specialties in one visit?', 'Yes. If your doctor feels you need another specialty, we arrange it the same day wherever possible.'],
        ['How is my booking confirmed?', 'After booking online or on WhatsApp you receive a confirmation, and a reminder the day before.'],
        ['Where exactly is the center?', 'In El Hadaba El Wosta, Mokattam. The full address and map link are on our contact page.'],
        ['Do you have women doctors?', 'Yes. Dermatology & aesthetics is led by Dr. Amira, and weight management by Dr. Yasmin.'],
        ['Can I book for a family member?', 'Yes. Enter their name and number when booking, or message us on WhatsApp and we will arrange it.'],
        ['What if I need to cancel or move my appointment?', 'Let us know a day ahead if you can, and we will find another time that suits you.'],
        ['Will I see the specialist in person?', 'Yes. Every consultation is with the specialist themselves, with enough time for your questions.'],
      ]
  const [open, setOpen] = useState(0)
  return (
    <section className="grain relative bg-ink text-ivory">
     <div className="mx-auto grid max-w-[1400px] gap-12 px-6 py-20 md:grid-cols-12 md:px-10 md:py-36">
      <Reveal className="md:col-span-4"><h2 className="font-display text-4xl md:text-6xl">{t('faq_title')}</h2></Reveal>
      <div className="md:col-span-8">
        {qs.map(([q, a], i) => (
          <div key={i} className="border-b border-ivory/10">
            <button onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between gap-6 py-7 text-start">
              <span className="font-display text-xl md:text-2xl">{q}</span>
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ivory/20 transition duration-500 ${open === i ? 'rotate-45 border-brand bg-brand text-ink' : ''}`}><Plus className="h-4 w-4" /></span>
            </button>
            <div className={`grid transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${open === i ? 'grid-rows-[1fr] pb-7 opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
              <p className="overflow-hidden max-w-2xl leading-relaxed text-ivory/70">{a}</p>
            </div>
          </div>
        ))}
      </div>
     </div>
    </section>
  )
}

export function CTA() {
  const { t } = useI18n()
  return (
    <section className="bg-ivory px-4 py-24 md:px-10">
      <Reveal className="grain relative mx-auto max-w-[1400px] overflow-hidden rounded-[20px] bg-brand px-8 py-20 text-center text-ink md:py-28">
        <div className="pointer-events-none absolute -bottom-40 left-1/2 h-80 w-[700px] -translate-x-1/2 rounded-full bg-ivory/35 blur-[100px]" />
        <h2 className="font-display relative text-5xl md:text-7xl">{t('cta_title')}</h2>
        <p className="relative mx-auto mt-5 max-w-md text-ink/80">{t('cta_body')}</p>
        <Magnet padding={80} magnetStrength={3} wrapperClassName="relative mt-10 inline-block">
          <Link to="/book" className="inline-flex items-center gap-3 rounded-full bg-ink px-9 py-4 font-semibold text-ivory transition hover:bg-pine">
            {t('book')} <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
          </Link>
        </Magnet>
      </Reveal>
    </section>
  )
}

export default function Home() {
  const { t, lang } = useI18n()
  return (
    <>
      <Hero />
      <Marquee />
      {/* Sections alternate strictly: dark, light, dark, light… */}
      <Manifesto />{/* light */}
      <Promises />{/* dark */}
      <Specialties />{/* light */}
      <Treatments />{/* dark */}
      <Journey />{/* light */}
      <ScrollExpandMedia
        src={IMAGES.reception}
        titleStart={lang === 'ar' ? 'Insta' : 'Calm'}
        titleEnd={lang === 'ar' ? 'Care' : 'by design'}
        eyebrow={t('center_eyebrow')}
      >
        <h2 className="font-display mt-4 max-w-3xl text-4xl md:text-6xl">{t('center_title')}</h2>
        <p className="mt-5 max-w-xl text-ivory/75">{t('center_body')}</p>
      </ScrollExpandMedia>{/* dark */}
      <Doctors />{/* light */}
      <PackagesSection />{/* dark */}
      <Stats />{/* light */}
      <Standards tone="dark" />
      <HealthNotes />{/* light */}
      <FirstVisit />{/* dark */}
      <LabSection />{/* light */}
      <FAQ />{/* dark */}
      <FindUs />{/* light */}
      <CTA />
      <div className="sr-only"><Img src={IMAGES.consult} alt="" /></div>
    </>
  )
}
