import { useI18n } from '@/i18n'

/**
 * Interim mark based on the storefront sign (circle + stylised figure, sky blue on white/navy).
 * Swap for the official vector from the brand guideline when it lands (public/brand/logo.svg).
 */
export function Mark({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <circle cx="24" cy="24" r="21.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="27.5" cy="11.5" r="3.2" fill="#2BB5EC" />
      <path d="M17 13c6 3 9 8 8 14-.8 4.6-3.6 8.2-7.5 11" fill="none" stroke="#2BB5EC" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M31.5 18c-1.5 5.5-1 10.5 2 15" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

export default function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  const { lang } = useI18n()
  const fg = light ? 'text-ivory' : 'text-ink'
  return (
    <span className={`inline-flex items-center gap-3 ${fg}`} dir="ltr">
      <Mark />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-[Manrope] text-[1.3rem] font-bold tracking-tight">
            Insta <span className="text-brand">Care</span>
          </span>
          <span className={`mt-1 text-[0.62rem] ${lang === 'ar' ? 'font-[Alexandria]' : 'tracking-[0.3em] uppercase'} opacity-60`}>
            {lang === 'ar' ? 'كلينيك · المقطم' : 'Clinic · Mokattam'}
          </span>
        </span>
      )}
    </span>
  )
}
