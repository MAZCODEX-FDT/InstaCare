import { useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import {
  ArrowUpRight, Check, ShieldCheck, FileText, Clock, Lock, MessageCircle, BellRing, UserRound,
  MapPin, CalendarCheck, Smile, Sun, Moon, Footprints, Droplets, Sparkles,
} from 'lucide-react'
import SpotlightCard from '@/components/reactbits/SpotlightCard'
import BlurText from '@/components/reactbits/BlurText'
import { Rail } from '@/components/site/Mobile'
import Img from '@/components/site/Img'
import { Reveal, Stagger, prefersReducedMotion } from '@/lib/motion'
import { useI18n } from '@/i18n'
import { useStore } from '@/data/store'
import { IMAGES } from '@/data/seed'
import type { Specialty } from '@/data/types'

/** Small helper for copy that lives only in this file. */
function useTx() {
  const { lang } = useI18n()
  return (ar: string, en: string) => (lang === 'ar' ? ar : en)
}

export const publishedSpecialties = (list: Specialty[]) => list.filter((s) => s.published).sort((a, b) => a.order - b.order)

/* ───────────────────────── Treatments (tabbed, per live specialty) ───────────────────────── */
export function Treatments() {
  const tx = useTx()
  const { l } = useI18n()
  const { specialties } = useStore()
  const list = publishedSpecialties(specialties)
  const [active, setActive] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const s = list[Math.min(active, list.length - 1)]

  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.fromTo('[data-tr-in]', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.05, ease: 'expo.out' })
    gsap.fromTo('[data-tr-img]', { scale: 1.08, opacity: 0.4 }, { scale: 1, opacity: 1, duration: 1.2, ease: 'expo.out' })
  }, { scope: ref, dependencies: [active] })

  if (!s) return null
  return (
    <section className="bg-ink py-20 text-ivory md:py-36">
      <div className="mx-auto max-w-[1400px] px-6 md:px-10">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="eyebrow text-brand">{tx('بالتفصيل', 'In detail')}</div>
            <h2 className="font-display mt-4 max-w-3xl text-4xl md:text-6xl">{tx('إيه اللي بنقدمه في كل عيادة', 'What each clinic offers')}</h2>
          </div>
          <p className="max-w-sm text-ivory/55">{tx('اختار التخصص وشوف الخدمات، ومين محتاجها، وإزاي الزيارة بتمشي.', 'Pick a specialty to see its services, who it is for, and how a visit goes.')}</p>
        </Reveal>

        <div data-lenis-prevent-touch className="rail -mx-6 mt-10 flex gap-2 overflow-x-auto px-6 md:mx-0 md:mt-12 md:flex-wrap md:px-0" role="tablist">
          {list.map((x, i) => (
            <button key={x.id} role="tab" aria-selected={i === active} onClick={() => setActive(i)}
              className={`shrink-0 rounded-full px-6 py-3 text-sm transition ${i === active ? 'bg-brand font-semibold text-ink' : 'border border-ivory/15 text-ivory/70 hover:border-brand/60 hover:text-ivory'}`}>
              {l(x.name)}
            </button>
          ))}
        </div>

        <div ref={ref} className="mt-10 grid gap-6 lg:grid-cols-12">
          <div className="relative min-h-[260px] overflow-hidden rounded-[24px] md:min-h-[320px] lg:col-span-5">
            <div data-tr-img className="absolute inset-0"><Img src={s.image} alt={l(s.name)} className="h-full w-full object-cover" /></div>
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-8">
              <h3 data-tr-in className="font-display text-3xl md:text-4xl">{l(s.name)}</h3>
              <p data-tr-in className="mt-2 max-w-sm text-ivory/70">{l(s.tagline)}</p>
            </div>
          </div>
          <div className="min-w-0 lg:col-span-7">
            <Rail item="w-[86%]" grid="md:grid-cols-2 md:gap-6" dark>
            <div className="h-full rounded-[20px] border border-ivory/10 bg-ink-2/60 p-7 md:p-8">
              <div data-tr-in className="eyebrow text-brand">{tx('الخدمات', 'Services')}</div>
              <ul className="mt-5 space-y-3">
                {s.services.map((x, i) => (
                  <li data-tr-in key={i} className="flex items-start gap-3 text-ivory/85">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-brand" />{l(x)}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex h-full flex-col rounded-[20px] border border-ivory/10 bg-ink-2/60 p-7 md:p-8">
              <div data-tr-in className="eyebrow text-brand">{tx('مناسب ليك لو', 'This is for you if')}</div>
              <ul className="mt-5 flex-1 space-y-3">
                {(s.forWhom ?? []).map((x, i) => (
                  <li data-tr-in key={i} className="flex items-start gap-3 text-ivory/75">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />{l(x)}
                  </li>
                ))}
              </ul>
              <Link data-tr-in to={`/specialties/${s.slug}`} className="mt-8 inline-flex items-center gap-2 self-start rounded-full bg-ivory px-6 py-3 text-sm font-semibold text-ink transition hover:bg-brand">
                {tx('كل التفاصيل', 'Full details')} <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
              </Link>
            </div>
            </Rail>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ───────────────────────── Standards ───────────────────────── */
export function Standards({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const tx = useTx()
  const items = [
    { Icon: ShieldCheck, t: tx('تعقيم بعد كل مريض', 'Sterilised for every patient'), d: tx('الأدوات بتتعقم بعد كل استخدام، واللي بيستخدم مرة واحدة بيتفتح قدامك.', 'Instruments are sterilised after every use, and single-use items are opened in front of you.') },
    { Icon: FileText, t: tx('خطة مكتوبة', 'A written plan'), d: tx('بعد الكشف بتاخد خطتك مكتوبة بخطواتها وتكلفتها، وتقرر براحتك.', 'After your consultation you take home a written plan with every step and its cost.') },
    { Icon: Clock, t: tx('ميعادك بيتحترم', 'Your time, respected'), d: tx('بنحجز وقت كافي لكل مريض عشان ميعادك يمشي في وقته على قد ما نقدر.', 'We book enough time for each patient so your appointment runs on time wherever possible.') },
    { Icon: UserRound, t: tx('دكتورات ستات', 'Women doctors'), d: tx('عيادات الجلدية والتجميل والتخسيس مع دكتورات ستات.', 'Dermatology, aesthetics and weight management are led by women doctors.') },
    { Icon: Lock, t: tx('خصوصيتك محفوظة', 'Your privacy, kept'), d: tx('ملفك الطبي مش بيطلع لحد غيرك وغير دكتورك.', 'Your medical file is seen only by you and your doctor.') },
    { Icon: BellRing, t: tx('تذكير ومتابعة', 'Reminders & follow-up'), d: tx('رسالة تذكير قبل ميعادك بيوم، ومكالمة متابعة بعد زيارتك.', 'A reminder the day before, and a follow-up message after your visit.') },
  ]
  const dark = tone === 'dark'
  return (
    <section className={`${dark ? 'grain bg-pine text-ivory' : 'bg-ivory'} py-20 md:py-36`}>
      <div className="mx-auto max-w-[1400px] px-6 md:px-10">
        <Reveal className="grid gap-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <div className={`eyebrow ${dark ? 'text-brand-light' : 'text-brand-deep'}`}>{tx('معاييرنا', 'Our standards')}</div>
            <h2 className="font-display mt-4 text-4xl md:text-6xl">{tx('حاجات مش بنتنازل عنها', 'Things we never compromise on')}</h2>
          </div>
          <p className={`md:col-span-5 ${dark ? 'text-ivory/60' : 'text-ink/55'}`}>{tx('دي القواعد اللي كل دكتور وكل موظف في المركز ماشي عليها، من أول مكالمة لحد آخر متابعة.', 'These are the rules every doctor and every team member follows, from the first call to the last follow-up.')}</p>
        </Reveal>
        <Rail className="mt-12 md:mt-16" item="w-[80%] sm:w-[46%]" grid="md:grid-cols-2 lg:grid-cols-3" dark={dark}>
          {items.map(({ Icon, t, d }, i) => (
            <div data-stagger key={i} className={`group h-full rounded-[20px] border ${dark ? 'border-ivory/10 bg-ink-2/40' : 'border-ink/10 bg-ivory'} p-8 transition duration-500 md:p-9 ${dark ? 'hover:bg-ink-2' : 'hover:bg-sand'}`}>
              <Icon className={`h-7 w-7 ${dark ? 'text-brand' : 'text-brand-deep'} transition duration-500 group-hover:-translate-y-1`} />
              <h3 className="font-display mt-8 text-2xl">{t}</h3>
              <p className={`mt-3 leading-relaxed ${dark ? 'text-ivory/60' : 'text-ink/60'}`}>{d}</p>
            </div>
          ))}
        </Rail>
      </div>
    </section>
  )
}

/* ───────────────────────── First visit ───────────────────────── */
export function FirstVisit() {
  const tx = useTx()
  const bring = [
    tx('بطاقة الرقم القومي', 'Your national ID'),
    tx('أي تحاليل أو أشعة أو تقارير قديمة', 'Any previous tests, X-rays or reports'),
    tx('أسماء الأدوية اللي بتاخدها', 'The names of medicines you take'),
    tx('أسئلتك مكتوبة عشان متنساش حاجة', 'Your questions, written down so nothing is forgotten'),
  ]
  const expect = [
    { t: tx('استقبال هادي', 'A calm welcome'), d: tx('تعالى قبل ميعادك بعشر دقايق، وفريق الاستقبال هيجهز ملفك.', 'Arrive ten minutes early and reception will prepare your file.') },
    { t: tx('وقت كافي مع الدكتور', 'Real time with your doctor'), d: tx('الكشف مش بيتسلق. اسأل كل اللي في بالك.', 'Consultations are never rushed. Ask everything on your mind.') },
    { t: tx('تمشي وانت فاهم', 'Leave knowing where you stand'), d: tx('بتمشي ومعاك التشخيص والخطة والخطوة الجاية.', 'You leave with your diagnosis, your plan and your next step.') },
  ]
  return (
    <section className="grain relative bg-pine text-ivory">
     <div className="mx-auto max-w-[1400px] px-6 py-20 md:px-10 md:py-36">
      <div className="grid gap-12 lg:grid-cols-12">
        <Reveal className="min-w-0 lg:col-span-5">
          <div className="eyebrow text-brand-light">{tx('أول زيارة', 'Your first visit')}</div>
          <h2 className="font-display mt-4 text-4xl md:text-6xl">{tx('تعالى وانت مطمّن', 'Come in at ease')}</h2>
          <p className="mt-6 max-w-md text-ivory/70">{tx('أول زيارة بتحدد كل اللي بعدها، فعشان تستفيد منها لآخرها، دي شوية حاجات تفيدك.', 'Your first visit shapes everything after it. A few things help you get the most from it.')}</p>
          <div className="mt-10 rounded-[20px] border border-ivory/10 bg-ivory/[0.06] p-8">
            <div className="eyebrow text-brand-light">{tx('هات معاك', 'Bring with you')}</div>
            <ul className="mt-5 space-y-3">
              {bring.map((b, i) => (
                <li key={i} className="flex items-start gap-3"><span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand/20 text-brand-light"><Check className="h-3.5 w-3.5" /></span>{b}</li>
              ))}
            </ul>
          </div>
        </Reveal>
        <div className="min-w-0 lg:col-span-7">
          <Reveal className="relative aspect-[16/10] overflow-hidden rounded-[20px]">
            <Img src={IMAGES.consult} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/50 to-transparent" />
          </Reveal>
          <Rail className="mt-6" item="w-[78%]" grid="md:grid-cols-3 md:gap-4" dark>
            {expect.map((e, i) => (
              <div data-stagger key={i} className="rounded-[16px] border border-ivory/15 bg-ink/20 p-6">
                <span className="font-[Barlow_Semi_Condensed] text-sm font-semibold text-brand-light">0{i + 1}</span>
                <h3 className="font-display mt-3 text-xl">{e.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ivory/70">{e.d}</p>
              </div>
            ))}
          </Rail>
        </div>
      </div>
     </div>
    </section>
  )
}

/* ───────────────────────── Health notes ───────────────────────── */
export function HealthNotes() {
  const tx = useTx()
  const notes = [
    { Icon: Smile, tag: tx('الأسنان', 'Teeth'), t: tx('دقيقتين، مرتين في اليوم', 'Two minutes, twice a day'), d: tx('اغسل سنانك دقيقتين الصبح وقبل النوم بمعجون فيه فلورايد، وغيّر الفرشة كل ٣ شهور. وزور دكتور الأسنان مرة على الأقل كل سنة حتى لو مفيش ألم.', 'Brush for two minutes morning and night with a fluoride toothpaste, change your brush every three months, and see a dentist at least once a year even without pain.') },
    { Icon: Sun, tag: tx('البشرة', 'Skin'), t: tx('واقي الشمس كل يوم', 'Sunscreen, every day'), d: tx('شمس القاهرة قوية طول السنة. واقي شمس كل يوم، وتجديده لو هتقعد برا كتير، من أهم الحاجات اللي بتحمي من التصبغات.', 'Cairo sun is strong all year. Daily sunscreen, reapplied when you are outdoors for long, is one of the best protections against pigmentation.') },
    { Icon: Footprints, tag: tx('الوزن', 'Weight'), t: tx('خطوات صغيرة بتستمر', 'Small steps that last'), d: tx('التغيير اللي بيستمر بيبدأ صغير: مية أكتر، نوم كفاية، ومشي كل يوم. الأنظمة القاسية صعب تكمل عليها.', 'Lasting change starts small: more water, enough sleep and a daily walk. Harsh diets are hard to keep up.') },
  ]
  const extra = [
    { Icon: Droplets, t: tx('اشرب مية كفاية', 'Drink enough water') },
    { Icon: Moon, t: tx('نام ٧ ساعات', 'Sleep seven hours') },
    { Icon: Sparkles, t: tx('متجربش وصفات من النت على بشرتك', 'Skip internet remedies on your skin') },
    { Icon: CalendarCheck, t: tx('افتكر كشفك الدوري', 'Keep your routine check-ups') },
  ]
  return (
    <section className="bg-brand-soft py-20 md:py-36">
      <div className="mx-auto max-w-[1400px] px-6 md:px-10">
        <Reveal>
          <div className="eyebrow text-brand-deep">{tx('نصايح صحية', 'Health notes')}</div>
          <h2 className="font-display mt-4 max-w-3xl text-4xl md:text-6xl">{tx('عادات بسيطة بتفرق', 'Simple habits that make a difference')}</h2>
          <p className="mt-5 max-w-xl text-ink/70">{tx('معلومات عامة للتوعية، ومش بديل عن كشف دكتورك.', 'General guidance for awareness, not a substitute for seeing your doctor.')}</p>
        </Reveal>
        <Rail className="mt-12 md:mt-14" item="w-[84%] sm:w-[60%]">
          {notes.map(({ Icon, tag, t, d }, i) => (
            <div data-stagger key={i}>
              <SpotlightCard theme="light" spotlightColor="rgba(0,166,192,0.16)" className="h-full !rounded-[18px] !p-9" style={{ '--spotlight-card-surface': '#ffffff' } as CSSProperties}>
                <div className="flex items-center justify-between">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand/15 text-brand-deep"><Icon className="h-5 w-5" /></span>
                  <span className="rounded-full border border-ink/10 px-3 py-1 text-xs text-ink/55">{tag}</span>
                </div>
                <h3 className="font-display mt-10 text-2xl">{t}</h3>
                <p className="mt-3 leading-relaxed text-ink/60">{d}</p>
              </SpotlightCard>
            </div>
          ))}
        </Rail>
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {extra.map(({ Icon, t }, i) => (
            <div key={i} className="flex items-center gap-3 rounded-full border border-ink/10 bg-white px-5 py-3.5 text-sm text-ink/75">
              <Icon className="h-4 w-4 shrink-0 text-brand-deep" />{t}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ───────────────────────── Find us ───────────────────────── */
export function FindUs() {
  const tx = useTx()
  const { l } = useI18n()
  const { settings } = useStore()
  const wa = settings.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/\D/g, '').replace(/^0/, '20')}` : ''
  const ways = [
    { Icon: CalendarCheck, t: tx('من الموقع', 'Online'), d: tx('٣ خطوات، وحجزك بيوصلنا على طول.', 'Three steps, straight to our team.'), to: '/book' },
    { Icon: MessageCircle, t: tx('واتساب', 'WhatsApp'), d: wa ? tx('ابعتلنا وهنرد عليك بسرعة.', 'Message us and we reply quickly.') : tx('الرقم هيتعلن قريب.', 'Number announced soon.'), href: wa },
    { Icon: MapPin, t: tx('زورنا', 'Visit'), d: l(settings.address), href: settings.mapUrl },
  ]
  return (
    <section className="mx-auto max-w-[1400px] px-6 py-20 md:px-10 md:py-36">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <Reveal className="lg:col-span-6">
          <div className="eyebrow text-brand-deep">{tx('مكاننا', 'Find us')}</div>
          <h2 className="font-display mt-4 text-4xl md:text-6xl">{tx('في قلب الهضبة الوسطى', 'In the heart of El Hadaba El Wosta')}</h2>
          <p className="mt-6 max-w-lg text-ink/60">{tx('قريب من بيتك في المقطم، فمش محتاج تنزل وسط البلد عشان تلاقي دكتور تثق فيه. كل العيادات في نفس المكان، ومواعيد الدكاترة متنسقة عشان تقدر تخلّص أكتر من حاجة في زيارة واحدة.', 'Close to home in Mokattam, so there is no need to cross the city for a doctor you trust. Every clinic is under one roof, and doctors’ schedules are coordinated so you can do more in a single visit.')}</p>
          <div className="mt-8 flex items-center gap-3 text-ink/70"><Clock className="h-5 w-5 text-brand-deep" />{l(settings.hours)}</div>
        </Reveal>
        <Stagger className="grid gap-4 lg:col-span-6">
          {ways.map(({ Icon, t, d, to, href }, i) => {
            const body = (
              <>
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-ink text-brand transition group-hover:bg-brand group-hover:text-ink"><Icon className="h-6 w-6" /></span>
                <span className="flex-1">
                  <span className="font-display block text-2xl">{t}</span>
                  <span className="mt-1 block text-ink/55">{d}</span>
                </span>
                {(to || href) && <ArrowUpRight className="h-5 w-5 text-ink/40 transition group-hover:text-brand-deep rtl:-scale-x-100" />}
              </>
            )
            const cls = 'group flex items-center gap-5 rounded-[18px] border border-ink/10 bg-ivory p-6 transition hover:border-brand/50 hover:shadow-[0_20px_60px_-30px_rgba(0,120,139,0.45)]'
            return (
              <div data-stagger key={i}>
                {to ? <Link to={to} className={cls}>{body}</Link> : href ? <a href={href} target="_blank" rel="noreferrer" className={cls}>{body}</a> : <div className={cls}>{body}</div>}
              </div>
            )
          })}
        </Stagger>
      </div>
    </section>
  )
}

/* ───────────────────────── The Center page ───────────────────────── */
export function CenterPage() {
  const tx = useTx()
  const { lang, l } = useI18n()
  const { specialties, doctors } = useStore()
  const ref = useRef<HTMLElement>(null)
  const live = publishedSpecialties(specialties)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.to('[data-c-img]', { yPercent: 18, scale: 1.08, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true } })
  }, { scope: ref })

  const values = [
    { t: tx('الوضوح', 'Clarity'), d: tx('تعرف تشخيصك وخطتك وتكلفتها قبل أي خطوة. مفيش مفاجآت في الفاتورة.', 'You know your diagnosis, plan and cost before any step. No surprises on the bill.') },
    { t: tx('الاحترام', 'Respect'), d: tx('لوقتك، ولأسئلتك، ولقرارك. الدكتور بيشرح، وانت اللي بتقرر.', 'For your time, your questions and your decision. Your doctor explains; you decide.') },
    { t: tx('الأمانة', 'Honesty'), d: tx('لو الإجراء مش مناسب ليك، هنقولك. ومش بنوعد بنتايج قبل ما نشوفك.', 'If a procedure does not suit you, we will say so. We never promise results before we see you.') },
    { t: tx('القرب', 'Closeness'), d: tx('مركز من المقطم لأهل المقطم، قريب منك ومن عيلتك.', 'A center in Mokattam for Mokattam, close to you and your family.') },
  ]
  const spaces = [
    { img: IMAGES.reception, t: tx('الاستقبال', 'Reception'), d: tx('مساحة هادية ومريحة للانتظار القصير.', 'A calm, comfortable space for short waits.') },
    { img: IMAGES.lounge, t: tx('صالة الانتظار', 'Lounge'), d: tx('خصوصية وهدوء بعيد عن زحمة العيادات.', 'Privacy and quiet, away from the usual clinic bustle.') },
    { img: IMAGES.lab, t: tx('التحاليل والأشعة', 'Tests & imaging'), d: tx('الدكتور بيطلب، والنتيجة بتوصله.', 'Your doctor orders, and results come straight back.') },
  ]
  return (
    <>
      <section ref={ref} className="grain relative flex min-h-[82svh] items-end overflow-hidden bg-ink text-ivory">
        <div data-c-img className="absolute inset-0"><Img src={IMAGES.heroCorridor} alt="" className="h-full w-full object-cover opacity-55" /></div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/10" />
        <div className="relative mx-auto w-full max-w-[1400px] px-6 pb-16 pt-40 md:px-10 md:pb-24">
          <div className="eyebrow text-brand">{tx('عن المركز', 'About the center')}</div>
          <h1 className="font-display mt-5 max-w-4xl text-5xl leading-[1.02] md:text-7xl">
            <BlurText key={lang} text={tx('مركز اتبنى على فكرة بسيطة', 'A center built on a simple idea')} animateBy="words" delay={80} trigger="load" className="!m-0" />
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-ivory/70">{tx('المريض لازم يعرف خطته وسعره قبل ما يبدأ.', 'Every patient should know their plan and cost before they begin.')}</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1400px] gap-12 px-6 py-20 md:grid-cols-12 md:px-10 md:py-36">
        <Reveal className="md:col-span-5">
          <div className="eyebrow text-brand-deep">{tx('حكايتنا', 'Our story')}</div>
          <h2 className="font-display mt-4 text-4xl md:text-5xl">{tx('ليه إنستا كير؟', 'Why Insta Care?')}</h2>
        </Reveal>
        <Reveal className="space-y-6 text-lg leading-relaxed text-ink/70 md:col-span-7" delay={0.1}>
          <p>{tx('د. أحمد شكري، دكتور أسنان ومؤسس المركز، شاف نفس القصة بتتكرر: مريض بيدخل الكشف ومش عارف هيدفع كام، وبيلف على أكتر من مكان عشان تحليل أو أشعة، وبيستنى ساعات رغم إن عنده ميعاد.', 'Dr. Ahmed Shokry, dentist and founder, kept seeing the same story: patients walking into a consultation not knowing what they would pay, crossing the city for a test or an X-ray, and waiting for hours despite having an appointment.')}</p>
          <p>{tx('فقرر يبني مركز في المقطم يحل الثلاث مشاكل مرة واحدة: دكاترة في تخصصات مختلفة تحت سقف واحد، ومواعيد بتتحترم، وخطة علاج مكتوبة بسعرها قبل أي خطوة.', 'So he set out to build a center in Mokattam that solves all three at once: doctors across specialties under one roof, appointments that are respected, and a written, priced treatment plan before any step.')}</p>
          <p>{tx('بنفتح أبوابنا ١ يناير ٢٠٢٧ بعيادات الأسنان، والجلدية والتجميل، والسمنة والتخسيس، وهنضيف تخصصات تانية لما يكون عندنا الدكتور الصح ليها.', 'We open on 1 January 2027 with dentistry, dermatology & aesthetics, and weight management, and will add more specialties only when we have the right doctor for each.')}</p>
        </Reveal>
      </section>

      <section className="bg-brand-soft py-20 md:py-36">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10">
          <Reveal>
            <div className="eyebrow text-brand-deep">{tx('قيمنا', 'Our values')}</div>
            <h2 className="font-display mt-4 text-4xl md:text-6xl">{tx('أربع كلمات بنشتغل بيها', 'Four words we work by')}</h2>
          </Reveal>
          <Rail className="mt-12 md:mt-14" item="w-[78%] sm:w-[46%]" grid="md:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => (
              <div data-stagger key={i} className="rounded-[18px] bg-white p-8">
                <span className="font-[Barlow_Semi_Condensed] text-5xl font-semibold text-brand/40">0{i + 1}</span>
                <h3 className="font-display mt-8 text-2xl">{v.t}</h3>
                <p className="mt-3 leading-relaxed text-ink/60">{v.d}</p>
              </div>
            ))}
          </Rail>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 py-20 md:px-10 md:py-36">
        <Reveal>
          <div className="eyebrow text-brand-deep">{tx('المكان', 'The space')}</div>
          <h2 className="font-display mt-4 max-w-3xl text-4xl md:text-6xl">{tx('مصمم عشان ترتاح', 'Designed to put you at ease')}</h2>
        </Reveal>
        <Rail className="mt-12 md:mt-14" item="w-[80%] sm:w-[46%]">
          {spaces.map((s, i) => (
            <div data-stagger key={i} className="group">
              <div className="aspect-[4/5] overflow-hidden rounded-[18px]"><Img src={s.img} alt={s.t} className="h-full w-full object-cover transition duration-[1200ms] group-hover:scale-105" /></div>
              <h3 className="font-display mt-5 text-2xl">{s.t}</h3>
              <p className="mt-2 text-ink/60">{s.d}</p>
            </div>
          ))}
        </Rail>
      </section>

      <Standards tone="dark" />

      <section className="bg-stone">
       <div className="mx-auto max-w-[1400px] px-6 py-20 md:px-10 md:py-32">
        <div className="grid gap-6 md:grid-cols-3">
          <Reveal className="rounded-[20px] bg-ink p-10 text-ivory md:col-span-1">
            <div className="font-[Barlow_Semi_Condensed] text-7xl font-semibold text-brand">{live.length}</div>
            <p className="mt-3 text-ivory/65">{tx('عيادات متخصصة', 'specialist clinics')}</p>
          </Reveal>
          <Reveal className="rounded-[20px] bg-ivory p-10 md:col-span-2" delay={0.1}>
            <div className="eyebrow text-brand-deep">{tx('العيادات', 'Clinics')}</div>
            <div className="mt-5 flex flex-wrap gap-3">
              {live.map((s) => (
                <Link key={s.id} to={`/specialties/${s.slug}`} className="inline-flex items-center gap-2 rounded-full bg-stone/60 px-5 py-3 transition hover:bg-ink hover:text-ivory">
                  {l(s.name)} <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
                </Link>
              ))}
            </div>
            <p className="mt-6 text-ink/55">{tx(`${doctors.filter((d) => d.published).length} دكاترة في الافتتاح، وفريق استقبال ومتابعة.`, `${doctors.filter((d) => d.published).length} doctors at opening, with a reception and follow-up team.`)}</p>
          </Reveal>
        </div>
       </div>
      </section>
      <FindUs />
    </>
  )
}
