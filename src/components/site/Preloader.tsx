import { useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { useLenis } from 'lenis/react'
import { prefersReducedMotion } from '@/lib/motion'
import { Mark } from './Logo'

/** First-visit intro: a curtain with the mark, lifted once fonts are ready. */
export default function Preloader() {
  const ref = useRef<HTMLDivElement>(null)
  const [done, setDone] = useState(() => {
    try { return sessionStorage.getItem('ic:intro') === '1' || prefersReducedMotion() } catch { return false }
  })
  const lenis = useLenis()

  useGSAP(() => {
    if (done) return
    lenis?.stop()
    const tl = gsap.timeline({
      onComplete: () => {
        try { sessionStorage.setItem('ic:intro', '1') } catch { /* ignore */ }
        lenis?.start()
        setDone(true)
      },
    })
    tl.from('[data-pl-line]', { scaleX: 0, duration: 1.1, ease: 'expo.inOut' })
      .from('[data-pl-word]', { yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.08 }, '-=.4')
      .to('[data-pl-word]', { yPercent: -110, duration: 0.7, ease: 'expo.in', stagger: 0.05 }, '+=.35')
      .to(ref.current, { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, '-=.25')
  }, { scope: ref, dependencies: [lenis] })

  if (done) return null
  return (
    <div ref={ref} className="fixed inset-0 z-[100] grid place-items-center bg-ink text-ivory [clip-path:inset(0_0_0_0)]">
      <div className="flex flex-col items-center" dir="ltr">
        <div className="overflow-hidden"><span data-pl-word className="inline-block"><Mark className="h-20 w-20 text-ivory" /></span></div>
        <div className="mt-6 flex overflow-hidden font-[Manrope] text-5xl font-bold tracking-tight md:text-7xl">
          <span data-pl-word className="inline-block">Insta</span>
          <span data-pl-word className="inline-block text-brand">&nbsp;Care</span>
        </div>
        <div data-pl-line className="hairline mt-6 w-64 origin-center" />
        <div className="mt-4 overflow-hidden text-xs tracking-[0.4em] text-ivory/50"><span data-pl-word className="inline-block">MOKATTAM · CAIRO</span></div>
      </div>
    </div>
  )
}
