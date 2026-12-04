import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import type { Specialty } from '@/data/types'
import { useI18n } from '@/i18n'
import Img from './Img'
import { Rail } from './Mobile'

/** Interactive image accordion (pattern from 21st.dev "Interactive Image Accordion"). */
export default function ImageAccordion({ items }: { items: Specialty[] }) {
  const [active, setActive] = useState(0)
  const { l, t } = useI18n()
  return (
    <>
      {/* Desktop: horizontal expanding panels */}
      <div className="hidden h-[620px] gap-3 lg:flex">
        {items.map((s, i) => {
          const on = i === active
          return (
            <Link
              key={s.id}
              to={`/specialties/${s.slug}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className="group relative overflow-hidden rounded-[16px] transition-[flex-grow] duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)]"
              style={{ flexGrow: on ? 7 : 1, flexBasis: 0 }}
            >
              <Img src={s.image} alt={l(s.name)} className={`absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(.22,1,.36,1)] ${on ? 'scale-100' : 'scale-125'}`} />
              <div className={`absolute inset-0 transition-colors duration-700 ${on ? 'bg-gradient-to-t from-ink/90 via-ink/30 to-transparent' : 'bg-ink/55'}`} />
              <div className="absolute inset-0 flex flex-col justify-end p-7 text-ivory">
                <div className={`pointer-events-none absolute inset-0 flex items-end justify-center pb-8 transition-opacity duration-500 ${on ? 'opacity-0' : 'opacity-100'}`}>
                  <span className="font-display whitespace-nowrap text-xl [writing-mode:vertical-rl]">{l(s.name)}</span>
                </div>
                <div className={`transition-all duration-700 ${on ? 'translate-y-0 opacity-100 delay-200' : 'translate-y-6 opacity-0'}`}>
                  <div className="eyebrow text-brand">{String(s.order).padStart(2, '0')}</div>
                  <h3 className="font-display mt-2 text-4xl">{l(s.name)}</h3>
                  <p className="mt-3 max-w-md text-ivory/75">{l(s.tagline)}</p>
                  <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-ivory/30 px-5 py-2.5 text-sm backdrop-blur transition group-hover:border-brand group-hover:text-brand">
                    {t('view')} <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
                  </span>
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      {/* Phones / tablets: tall swipe cards */}
      <Rail className="px-2 lg:hidden" item="w-[80%] sm:w-[46%]" grid="md:grid-cols-2">
        {items.map((s) => (
          <Link key={s.id} to={`/specialties/${s.slug}`} className="group relative block h-[62svh] max-h-[560px] min-h-[420px] overflow-hidden rounded-[28px]">
            <Img src={s.image} alt={l(s.name)} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-ivory">
              <div className="eyebrow text-brand">{String(s.order).padStart(2, '0')}</div>
              <h3 className="font-display mt-1 text-3xl">{l(s.name)}</h3>
              <p className="mt-1 text-sm text-ivory/70">{l(s.tagline)}</p>
              <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-ivory/10 px-4 py-2 text-sm backdrop-blur">{t('view')} <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" /></span>
            </div>
            <span className="absolute end-5 top-5 font-[Barlow_Semi_Condensed] text-6xl font-semibold text-ivory/15">{String(s.order).padStart(2, '0')}</span>
          </Link>
        ))}
      </Rail>
    </>
  )
}
