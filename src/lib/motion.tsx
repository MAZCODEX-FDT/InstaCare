import { useEffect, useRef, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { ReactLenis, type LenisRef } from 'lenis/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

// Register once for the whole app (React Bits components rely on this too).
gsap.registerPlugin(ScrollTrigger, useGSAP)

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Lenis smooth scroll driven by the GSAP ticker so ScrollTrigger stays in sync.
 * One loop driver only (autoRaf off).
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<LenisRef>(null)
  const { pathname } = useLocation()

  useEffect(() => {
    const update = (t: number) => lenisRef.current?.lenis?.raf(t * 1000)
    gsap.ticker.add(update)
    gsap.ticker.lagSmoothing(0)
    const lenis = lenisRef.current?.lenis
    lenis?.on('scroll', ScrollTrigger.update)
    return () => {
      gsap.ticker.remove(update)
      lenis?.off('scroll', ScrollTrigger.update)
    }
  }, [])

  // Route change: jump to top and re-measure triggers
  useEffect(() => {
    lenisRef.current?.lenis?.scrollTo(0, { immediate: true, force: true })
    window.scrollTo(0, 0)
    const id = setTimeout(() => ScrollTrigger.refresh(), 120)
    return () => clearTimeout(id)
  }, [pathname])

  useEffect(() => {
    // fonts shift layout; refresh pinned sections after they load
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
  }, [])

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{
        autoRaf: false,
        lerp: 0.09,
        anchors: { offset: -90 },
        allowNestedScroll: true,
        autoToggle: true,
        stopInertiaOnNavigate: true,
      }}
    >
      {children}
    </ReactLenis>
  )
}

/** Fade/rise children into view. */
export function Reveal({ children, className = '', delay = 0, y = 40 }: { children: ReactNode; className?: string; delay?: number; y?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.from(ref.current, {
      y, opacity: 0, duration: 1.2, delay, ease: 'expo.out',
      scrollTrigger: { trigger: ref.current, start: 'top 88%', once: true },
    })
  }, { scope: ref })
  return <div ref={ref} className={className}>{children}</div>
}

/** Staggers direct children marked with [data-stagger]. */
export function Stagger({ children, className = '', as: Tag = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'ul' }) {
  const ref = useRef<HTMLDivElement & HTMLUListElement>(null)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.from('[data-stagger]', {
      y: 50, opacity: 0, duration: 1.1, stagger: 0.09, ease: 'expo.out',
      scrollTrigger: { trigger: ref.current, start: 'top 85%', once: true },
    })
  }, { scope: ref })
  return <Tag ref={ref} className={className}>{children}</Tag>
}
