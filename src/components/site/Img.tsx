import { useState, type ImgHTMLAttributes } from 'react'

/** Image with a branded gradient fallback when a URL is missing or fails to load. */
export default function Img({ src, alt = '', className = '', ...rest }: ImgHTMLAttributes<HTMLImageElement>) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-[radial-gradient(120%_90%_at_20%_10%,#0077b6_0%,#16324f_35%,#0e1b2c_100%)] ${className}`}
      />
    )
  }
  return <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(true)} className={className} {...rest} />
}
