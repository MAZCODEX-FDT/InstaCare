import { useState, type ImgHTMLAttributes } from 'react'

/** Image with a branded gradient fallback when a URL is missing or fails to load. */
export default function Img({ src, alt = '', className = '', ...rest }: ImgHTMLAttributes<HTMLImageElement>) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-[radial-gradient(120%_90%_at_20%_10%,#00788b_0%,#283b48_35%,#222831_100%)] ${className}`}
      />
    )
  }
  return <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(true)} className={className} {...rest} />
}
