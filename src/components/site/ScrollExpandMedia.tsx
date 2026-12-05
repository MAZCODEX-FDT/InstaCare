import { useRef, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import Img from './Img'
import { prefersReducedMotion } from '@/lib/motion'

/**
 * Scroll-driven media expansion (pattern from 21st.dev "Scroll media expansion hero"),
 * rebuilt on GSAP ScrollTrigger + Lenis: the framed image grows to full-bleed while
 * the two halves of the title slide apart.
 */
export default function ScrollExpandMedia({ src, titleStart, titleEnd, eyebrow, children }: {
  src: string; titleStart: string; titleEnd: string; eyebrow?: string; children?: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    const mm = gsap.matchMedia()
    mm.add('(min-width: 768px)', () => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: ref.current, start: 'top top', end: '+=140%', scrub: 1, pin: true, anticipatePin: 1 },
      })
      tl.fromTo('[data-media]', { clipPath: 'inset(22% 30% 22% 30% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none' }, 0)
        .fromTo('[data-media] img, [data-media] [role=img]', { scale: 1.35 }, { scale: 1, ease: 'none' }, 0)
        .to('[data-t-start]', { xPercent: -60, opacity: 0, ease: 'none' }, 0)
        .to('[data-t-end]', { xPercent: 60, opacity: 0, ease: 'none' }, 0)
        .fromTo('[data-overlay]', { opacity: 0 }, { opacity: 1, ease: 'none' }, 0.55)
        .fromTo('[data-body]', { y: 60, opacity: 0 }, { y: 0, opacity: 1, ease: 'none' }, 0.6)
    })
    mm.add('(max-width: 767px)', () => {
      gsap.fromTo('[data-media]', { clipPath: 'inset(8% 8% 8% 8% round 24px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top 80%', end: 'top 10%', scrub: true },
      })
    })
  }, { scope: ref })

  return (
    <section ref={ref} className="relative h-[100svh] overflow-hidden bg-ink">
      <div data-media className="absolute inset-0 [clip-path:inset(0)]">
        <Img src={src} alt="" className="h-full w-full object-cover" />
        <div data-overlay className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-ink/10 md:opacity-0 motion-reduce:md:opacity-100" />
      </div>
      <div className="pointer-events-none absolute inset-0 hidden items-center justify-center md:flex motion-reduce:md:hidden" dir="ltr">
        <div className="flex w-full justify-between px-10 font-display text-[7vw] leading-none text-ivory">
          <span data-t-start>{titleStart}</span>
          <span data-t-end className="italic text-brand">{titleEnd}</span>
        </div>
      </div>
      <div data-body className="absolute inset-x-0 bottom-0 mx-auto max-w-[1400px] px-6 pb-14 text-ivory md:px-10 md:pb-20">
        {eyebrow && <div className="eyebrow text-brand">{eyebrow}</div>}
        {children}
      </div>
    </section>
  )
}
