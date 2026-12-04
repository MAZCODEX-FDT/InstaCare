import { useEffect, useRef, useState } from 'react'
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
  // Lenis arrives a render later; keep it in a ref so the intro timeline runs exactly once
  // (re-running it mid-way restarted the .from() tweens from half-animated values).
  const lenis = useLenis()
  const lenisRef = useRef(lenis)
  lenisRef.current = lenis
  useEffect(() => { if (!done) lenis?.stop() }, [lenis, done])

  useGSAP(() => {
    if (done) return
    const words = gsap.utils.toArray<HTMLElement>('[data-pl-word]')
    const line = ref.current!.querySelector('[data-pl-line]')
    gsap.set(words, { yPercent: 110 })
    gsap.set(line, { scaleX: 0 })
    const tl = gsap.timeline({
      paused: true,
      onComplete: () => {
        try { sessionStorage.setItem('ic:intro', '1') } catch { /* ignore */ }
        lenisRef.current?.start()
        setDone(true)
      },
    })
    tl.to(line, { scaleX: 1, duration: 1.1, ease: 'expo.inOut' })
      .to(words, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.08 }, '-=.4')
      .to(words, { yPercent: -110, duration: 0.7, ease: 'expo.in', stagger: 0.05 }, '+=.5')
      .to(ref.current, { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, '-=.25')
    // Start once the fonts and the logo are ready, so nothing pops in mid-animation (max 1.2 s wait).
    const img = ref.current!.querySelector('img')
    const imgReady = img && !img.complete ? new Promise((r) => { img.onload = img.onerror = r }) : Promise.resolve()
    let started = false
    const go = () => { if (!started) { started = true; tl.play() } }
    Promise.all([document.fonts?.ready, imgReady]).then(go)
    const t = setTimeout(go, 1200)
    return () => clearTimeout(t)
  }, { scope: ref })

  if (done) return null
  return (
    <div ref={ref} className="fixed inset-0 z-[100] grid place-items-center bg-ink text-ivory [clip-path:inset(0_0_0_0)]">
      <div className="flex flex-col items-center" dir="ltr">
        <div className="overflow-hidden"><span data-pl-word className="inline-block"><Mark className="h-20 w-20 text-ivory" /></span></div>
        <div className="mt-6 flex overflow-hidden font-[Barlow] text-5xl font-bold tracking-tight md:text-7xl">
          <span data-pl-word className="inline-block">Insta</span>
          <span data-pl-word className="inline-block text-brand">&nbsp;Care</span>
        </div>
        <div data-pl-line className="hairline mt-6 w-64 origin-center" />
        <div className="mt-4 overflow-hidden text-xs tracking-[0.4em] text-ivory/50"><span data-pl-word className="inline-block">MOKATTAM · CAIRO</span></div>
      </div>
    </div>
  )
}
