import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Check, Layers, Sparkles } from 'lucide-react'
import BlurText from '@/components/reactbits/BlurText'
import { MeshBg, Rail } from '@/components/site/Mobile'
import { Reveal } from '@/lib/motion'
import { useI18n } from '@/i18n'
import { useStore } from '@/data/store'
import type { Package } from '@/data/types'
import { CTA } from './Home'

type Filter = 'all' | 'single' | 'mixed'

/** Packages the public can see: published, and every clinic in them switched on. */
export function useLivePackages(specialtyId?: string) {
  const { packages, specialties } = useStore()
  const live = new Set(specialties.filter((s) => s.published).map((s) => s.id))
  return packages
    .filter((p) => p.published && p.specialtyIds.length > 0 && p.specialtyIds.every((id) => live.has(id)))
    .filter((p) => !specialtyId || p.specialtyIds.includes(specialtyId))
    .sort((a, b) => a.order - b.order)
}

export function PackageCard({ p, dark = true }: { p: Package; dark?: boolean }) {
  const { l, lang } = useI18n()
  const { specialties } = useStore()
  const tx = (ar: string, en: string) => (lang === 'ar' ? ar : en)
  const mixed = p.specialtyIds.length > 1
  const name = (id: string) => l(specialties.find((s) => s.id === id)?.name)
  const fg = dark ? 'text-ivory' : 'text-ink'
  const muted = dark ? 'text-ivory/60' : 'text-ink/60'
  return (
    <article className={`group relative flex h-full flex-col overflow-hidden rounded-[24px] border p-6 transition duration-500 md:p-7 ${fg} ${
      p.featured
        ? 'border-brand/60 bg-gradient-to-br from-brand/25 via-brand/5 to-transparent'
        : dark ? 'border-ivory/10 bg-ivory/[0.03] hover:border-ivory/25' : 'border-ink/10 bg-white hover:border-ink/25'}`}>
      {p.featured && <div className="pointer-events-none absolute -end-16 -top-16 h-48 w-48 rounded-full bg-brand/30 blur-3xl" />}
      <div className="relative flex items-center justify-between gap-3">
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.7rem] font-semibold ${mixed ? 'bg-brand text-ink' : dark ? 'bg-ivory/10 text-ivory/80' : 'bg-ink/5 text-ink/70'}`}>
          {mixed ? <Layers className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
          {mixed ? tx(`${p.specialtyIds.length} عيادات في زيارة`, `${p.specialtyIds.length} clinics, one visit`) : tx('عيادة واحدة', 'Single clinic')}
        </span>
        {p.featured && <span className={`text-[0.7rem] font-semibold ${dark ? 'text-brand' : 'text-brand-deep'}`}>{tx('الأكثر طلبًا', 'Most chosen')}</span>}
      </div>
      <h3 className="font-display relative mt-6 text-3xl leading-tight">{l(p.name)}</h3>
      <p className={`relative mt-2 text-sm ${muted}`}>{l(p.tagline)}</p>
      <div className="relative mt-5 flex flex-wrap gap-1.5">
        {p.specialtyIds.map((id) => (
          <span key={id} className={`rounded-full border px-3 py-1 text-xs ${dark ? 'border-ivory/15 text-ivory/75' : 'border-ink/15 text-ink/70'}`}>{name(id)}</span>
        ))}
      </div>
      <ul className="relative mt-6 space-y-2.5 text-sm">
        {p.items.map((it, i) => (
          <li key={i} className="flex items-start gap-2.5"><Check className={`mt-0.5 h-4 w-4 shrink-0 ${dark ? 'text-brand' : 'text-brand-deep'}`} /><span>{l(it)}</span></li>
        ))}
      </ul>
      <div className="relative mt-auto pt-8">
        <div className={`flex items-end justify-between gap-3 border-t pt-5 ${dark ? 'border-ivory/10' : 'border-ink/10'}`}>
          <div>
            {p.showPrice && p.price
              ? <><div className={`text-xs ${muted}`}>{tx('سعر الباكدج', 'Package price')}</div><div className="font-[Barlow_Semi_Condensed] text-3xl font-semibold tabular-nums">{p.price.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')} <span className="text-base">{tx('ج.م', 'EGP')}</span></div></>
              : <div className={`text-sm ${muted}`}>{tx('السعر عند التأكيد', 'Price on confirmation')}</div>}
          </div>
          <Link to={`/book?p=${p.id}`} className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand px-5 py-3 text-sm font-semibold text-ink transition hover:bg-ivory active:scale-95">
            {tx('احجز الباكدج', 'Book it')}<ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
          </Link>
        </div>
      </div>
    </article>
  )
}

/** Packages block. On the home page it shows filter chips; on a specialty page pass specialtyId. */
export function PackagesSection({ specialtyId, dark = true, withLink = true }: { specialtyId?: string; dark?: boolean; withLink?: boolean }) {
  const { lang, l } = useI18n()
  const { specialties } = useStore()
  const tx = (ar: string, en: string) => (lang === 'ar' ? ar : en)
  const all = useLivePackages(specialtyId)
  const [filter, setFilter] = useState<Filter>('all')
  const hasBoth = all.some((p) => p.specialtyIds.length > 1) && all.some((p) => p.specialtyIds.length === 1)
  const list = all.filter((p) => filter === 'all' || (filter === 'mixed' ? p.specialtyIds.length > 1 : p.specialtyIds.length === 1))
  if (!all.length) return null
  const spec = specialtyId ? l(specialties.find((s) => s.id === specialtyId)?.name) : ''
  const chip = (on: boolean) => `shrink-0 rounded-full px-5 py-2.5 text-sm transition ${on ? 'bg-brand font-semibold text-ink' : dark ? 'border border-ivory/15 text-ivory/70 hover:border-brand/60' : 'border border-ink/15 text-ink/70 hover:border-brand'}`
  return (
    <section className={`relative overflow-hidden py-20 md:py-32 ${dark ? 'grain bg-ink text-ivory' : 'bg-ivory text-ink'}`}>
      {dark && <div className="pointer-events-none absolute -start-40 top-10 h-[420px] w-[520px] rounded-full bg-brand/15 blur-[120px]" />}
      <div className="relative mx-auto max-w-[1400px] px-6 md:px-10">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className={`eyebrow ${dark ? 'text-brand' : 'text-brand-deep'}`}>{tx('باكدجات', 'Packages')}</div>
            <h2 className="font-display mt-4 max-w-3xl text-4xl md:text-6xl">
              {specialtyId ? tx(`باكدجات ${spec}`, `${spec} packages`) : tx('عيادة واحدة أو كذا عيادة، في زيارة واحدة', 'One clinic or several, in one visit')}
            </h2>
          </div>
          <p className={`max-w-sm ${dark ? 'text-ivory/55' : 'text-ink/60'}`}>
            {tx('باكدجات جاهزة بتجمع الخدمات اللي بتتطلب مع بعض. لو فيها أكتر من عيادة، بنرتب المواعيد ورا بعض في نفس اليوم.', 'Ready bundles of the services people usually need together. When a package has more than one clinic, we book the times back to back on the same day.')}
          </p>
        </Reveal>
        {hasBoth && !specialtyId && (
          <div data-lenis-prevent-touch className="rail -mx-6 mt-10 flex gap-2 overflow-x-auto px-6 md:mx-0 md:px-0" role="tablist">
            {([['all', tx('الكل', 'All')], ['single', tx('عيادة واحدة', 'Single clinic')], ['mixed', tx('أكتر من عيادة', 'Mixed clinics')]] as const).map(([k, label]) => (
              <button key={k} role="tab" aria-selected={filter === k} onClick={() => setFilter(k)} className={chip(filter === k)}>{label}</button>
            ))}
          </div>
        )}
        <Rail key={filter} className="mt-10" dark={dark} item="w-[86%] sm:w-[60%]" grid={list.length >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'}>
          {list.map((p) => <PackageCard key={p.id} p={p} dark={dark} />)}
        </Rail>
        <div className={`mt-10 flex flex-col gap-4 text-sm md:flex-row md:items-center md:justify-between ${dark ? 'text-ivory/45' : 'text-ink/50'}`}>
          <p>{tx('محتوى الباكدجات وأسعارها هيتأكد قبل الافتتاح.', 'Package contents and prices will be confirmed before opening.')}</p>
          {withLink && (
            <Link to="/packages" className={`inline-flex items-center gap-2 font-semibold hover:underline ${dark ? 'text-brand' : 'text-brand-deep'}`}>
              {tx('كل الباكدجات', 'All packages')}<ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}

export function PackagesPage() {
  const { lang } = useI18n()
  const tx = (ar: string, en: string) => (lang === 'ar' ? ar : en)
  const steps = [
    { t: tx('اختار الباكدج', 'Pick a package'), d: tx('عيادة واحدة أو أكتر، حسب اللي محتاجه.', 'One clinic or more, whatever you need.') },
    { t: tx('اختار اليوم', 'Pick a day'), d: tx('بنوريك بس الأيام اللي كل دكاترة الباكدج موجودين فيها.', 'We only show days when all its doctors are in.') },
    { t: tx('مواعيد ورا بعض', 'Back-to-back times'), d: tx('بضغطة واحدة بنرتب كل عيادة بعد التانية.', 'One tap books each clinic back to back.') },
    { t: tx('تأكيد على واتساب', 'WhatsApp confirmation'), d: tx('بنكلمك نأكد المواعيد والسعر قبل الزيارة.', 'We confirm the times and price before your visit.') },
  ]
  return (
    <>
      <section className="grain relative overflow-hidden bg-ink pb-20 pt-36 text-ivory md:pb-28 md:pt-44">
        <MeshBg />
        <div className="relative mx-auto max-w-[1400px] px-6 md:px-10">
          <div className="eyebrow text-brand">{tx('باكدجات', 'Packages')}</div>
          <BlurText key={lang} text={tx('زيارة واحدة، كل اللي محتاجه', 'One visit, everything you need')} animateBy="words" delay={80} trigger="load" className="font-display mt-5 max-w-4xl text-5xl leading-[1.05] md:text-8xl" />
          <p className="mt-6 max-w-xl text-lg text-ivory/65">{tx('باكدجات لعيادة واحدة، أو بتجمع كذا عيادة في نفس اليوم بمواعيد ورا بعض، علشان توفّر وقتك ومشاويرك.', 'Packages for one clinic, or several clinics on the same day with back-to-back times, so you save time and trips.')}</p>
          <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-4">
            {steps.map((s, i) => (
              <div key={i} className="glass rounded-2xl p-4 md:p-5">
                <div className="font-[Barlow_Semi_Condensed] text-sm font-semibold text-brand">0{i + 1}</div>
                <div className="mt-2 font-semibold">{s.t}</div>
                <div className="mt-1 text-xs text-ivory/55 md:text-sm">{s.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <PackagesSection withLink={false} dark={false} />
      <CTA />
    </>
  )
}
