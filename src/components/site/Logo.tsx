/** Official Insta Care logo files (Brand Guidelines v1.1) live in public/brand/. */
export function Mark({ className = 'h-10 w-10', variant = 'dark' }: { className?: string; variant?: 'dark' | 'light' | 'white' }) {
  const file = { dark: 'Symbol_fullcolor-dark', light: 'Symbol_fullcolor-light', white: 'Symbol_mono-white' }[variant]
  return <img src={`${import.meta.env.BASE_URL}brand/InstaCare_${file}.svg`} alt="" aria-hidden className={`object-contain ${className}`} />
}

/** Horizontal lockup. `light` = sits on a dark background. */
export default function Logo({ light = false, className = 'h-12 w-auto md:h-14' }: { light?: boolean; className?: string }) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}brand/InstaCare_Horizontal_fullcolor-${light ? 'dark' : 'light'}.svg`}
      alt="Insta Care Clinic"
      className={className}
      width={742}
      height={248}
    />
  )
}

export function Fascia({ className = 'h-14 w-auto' }: { className?: string }) {
  return <img src={`${import.meta.env.BASE_URL}brand/InstaCare_Bilingual-Fascia_fullcolor-dark.svg`} alt="Insta Care Clinic · كلينيك إنستا كير" className={className} />
}
