import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Flower2, Image as ImageIcon } from 'lucide-react'

export function AlbumDecoration({ className = '' }) {
  return (
    <span className={`album-decoration ${className}`} aria-hidden="true">
      <Flower2 size={18} strokeWidth={1.15} />
    </span>
  )
}

export function AlbumReveal({ as = 'div', children, className = '', ...props }) {
  const reducedMotion = useReducedMotion()
  const Element = motion[as]

  return (
    <Element
      className={className}
      initial={reducedMotion ? false : { opacity: 0.65, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: reducedMotion ? 0 : 0.58, ease: [0.21, 0.62, 0.34, 1] }}
      {...props}
    >
      {children}
    </Element>
  )
}

function PhotoImage({ src, srcSmall, sizes, alt, eager }) {
  const [tryFullSize, setTryFullSize] = useState(false)
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <span className="album-photo__placeholder" role={alt ? 'img' : undefined} aria-label={alt || undefined}>
        <ImageIcon size={26} strokeWidth={1} aria-hidden="true" />
      </span>
    )
  }

  return (
    <img
      key={tryFullSize ? 'full-size' : 'responsive'}
      src={src}
      srcSet={srcSmall && !tryFullSize ? `${srcSmall} 319w, ${src} 439w` : undefined}
      sizes={sizes}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      onError={() => srcSmall && !tryFullSize ? setTryFullSize(true) : setFailed(true)}
    />
  )
}

export function AlbumPhoto({
  src,
  srcSmall,
  sizes = '(min-width: 480px) 440px, calc(100vw - 40px)',
  alt = '',
  eager = false,
  parallax = false,
  className = '',
}) {
  return (
    <span className={`album-photo ${parallax ? 'album-photo--parallax' : ''} ${className}`}>
      <PhotoImage key={`${src}:${srcSmall}`} src={src} srcSmall={srcSmall} sizes={sizes} alt={alt} eager={eager} />
    </span>
  )
}
