import { useRef, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { prefersReducedMotion } from '@/lib/motion'

/** 3D tilt-to-flat card on scroll (pattern from 21st.dev "Container Scroll Animation"). */
export default function ContainerScroll({ header, children }: { header: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    const st = { trigger: ref.current, start: 'top 85%', end: 'center 55%', scrub: 1 }
    gsap.fromTo('[data-card]', { rotateX: 24, scale: 0.9, y: 40 }, { rotateX: 0, scale: 1, y: 0, ease: 'none', scrollTrigger: st })
    gsap.fromTo('[data-head]', { y: 0 }, { y: -60, ease: 'none', scrollTrigger: st })
  }, { scope: ref })
  return (
    <div ref={ref} className="relative mx-auto max-w-[1200px] px-4 [perspective:1200px]">
      <div data-head className="mx-auto max-w-3xl text-center">{header}</div>
      <div data-card className="mx-auto mt-12 origin-top rounded-[18px] border-[6px] border-ink/90 bg-ink p-2 shadow-[0_60px_120px_-40px_rgba(34,40,49,.6)] md:p-3">
        <div className="overflow-hidden rounded-[12px]">{children}</div>
      </div>
    </div>
  )
}
