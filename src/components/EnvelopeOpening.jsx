import { useEffect, useId, useRef, useState } from 'react'
import { gsap } from 'gsap'
import '../styles/envelope.css'

const dateFormat = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

export default function EnvelopeOpening({ config, onStart, onReveal, onComplete }) {
  const titleId = useId()
  const opening = useRef(null)
  const trigger = useRef(null)
  const timeline = useRef(null)
  const started = useRef(false)
  const [isOpening, setIsOpening] = useState(false)
  const { brideName, groomName, initials, weddingDate, images, messages } = config
  const date = new Date(`${weddingDate}T12:00:00Z`)
  const dateLabel = Number.isNaN(date.getTime()) ? '' : dateFormat.format(date)
  const paper = images?.paperTexture ?? '/images/paper-texture.webp'
  const flowers = images?.floralDecoration ?? '/images/floral-decoration.webp'
  const label = messages?.envelopeLabel || 'The Wedding of'
  const prompt = messages?.envelopePrompt || 'Tap to Open'

  useEffect(() => {
    const root = document.documentElement
    const body = document.body
    const rootOverflow = root.style.overflow
    const bodyOverflow = body.style.overflow
    root.style.overflow = 'hidden'
    body.style.overflow = 'hidden'
    const frame = requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }))

    return () => {
      timeline.current?.kill()
      cancelAnimationFrame(frame)
      root.style.overflow = rootOverflow
      body.style.overflow = bodyOverflow
    }
  }, [])

  function openEnvelope() {
    if (started.current) return
    started.current = true
    setIsOpening(true)
    onStart?.()

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onReveal?.()
      onComplete()
      return
    }

    const select = gsap.utils.selector(opening.current)
    const flap = select('.envelope-paper__flap')
    const letter = select('.envelope-paper__letter')

    timeline.current = gsap.timeline({ onComplete })
      .to(select('.envelope-paper__seal'), {
        x: 6, y: -10, rotation: 12, scale: 1.08, opacity: 0, duration: 0.4, ease: 'power2.in',
      }, 0)
      .to(select('.envelope-opening__prompt'), { opacity: 0, duration: 0.26 }, 0.1)
      .to(flap, { rotationX: 183, duration: 0.6, ease: 'power2.inOut' }, 0.4)
      .set(flap, { zIndex: 2, z: -3 }, 0.72)
      .to(select('.envelope-opening__heading'), { opacity: 0, duration: 0.4 }, 0.9)
      .to(letter, { yPercent: -85, duration: 0.7, ease: 'power2.inOut' }, 1)
      .set(letter, { zIndex: 7 }, 1.7)
      .to(letter, {
        yPercent: -70, z: 110, scale: 1.11, rotation: 4, duration: 0.8, ease: 'power2.inOut',
      }, 1.7)
      .to(select('.envelope-paper__shell, .envelope-paper__flap, .envelope-paper__pocket'), {
        y: 13, opacity: 0, duration: 0.47, ease: 'power2.in',
      }, 1.74)
      .call(() => onReveal?.(), [], 2)
      .to(opening.current, { opacity: 0, duration: 0.44, ease: 'power1.inOut' }, 2.06)
  }

  return (
    <aside
      className="envelope-opening"
      ref={opening}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-opening={isOpening || undefined}
      style={{ '--envelope-paper-image': paper ? `url(${JSON.stringify(paper)})` : 'none' }}
      onKeyDown={(event) => {
        if (event.key === 'Tab') {
          event.preventDefault()
          trigger.current?.focus()
        }
      }}
    >
      <div className="envelope-opening__stationery">
        <div className="envelope-opening__frame" aria-hidden="true" />
        {flowers && <>
          <img className="envelope-opening__flowers envelope-opening__flowers--top" src={flowers} alt="" width="680" height="460" onError={(event) => { event.currentTarget.hidden = true }} />
          <img className="envelope-opening__flowers envelope-opening__flowers--bottom" src={flowers} alt="" width="680" height="460" onError={(event) => { event.currentTarget.hidden = true }} />
        </>}

        <header className="envelope-opening__heading">
          <span className="envelope-opening__rule" aria-hidden="true"><i /></span>
          <p className="envelope-opening__label">{label}</p>
          <h1 id={titleId} className="envelope-opening__names">
            {groomName} <span>&amp;</span> {brideName}
          </h1>
          {dateLabel && <time className="envelope-opening__date" dateTime={weddingDate}>{dateLabel}</time>}
        </header>

        <button
          ref={trigger}
          className="envelope-opening__trigger"
          type="button"
          onClick={openEnvelope}
          aria-disabled={isOpening || undefined}
          aria-label={`${prompt} the wedding invitation`}
        >
          <span className="envelope-paper" aria-hidden="true">
            <span className="envelope-paper__stack">
              <span className="envelope-paper__shell" />
              <span className="envelope-paper__letter">
                <span className="envelope-paper__letter-border">
                  <span className="envelope-paper__letter-label">{label}</span>
                  <span className="envelope-paper__letter-names">{groomName} <i>&amp;</i> {brideName}</span>
                  {dateLabel && <span className="envelope-paper__letter-label">{dateLabel}</span>}
                </span>
              </span>
              <span className="envelope-paper__pocket">
                <span className="envelope-paper__left" />
                <span className="envelope-paper__right" />
                <span className="envelope-paper__bottom" />
              </span>
              <span className="envelope-paper__flap">
                <span className="envelope-paper__flap-front" />
                <span className="envelope-paper__flap-back" />
              </span>
              <span className="envelope-paper__seal"><span>{initials}</span></span>
            </span>
          </span>
          <span className="envelope-opening__prompt">{prompt}</span>
        </button>
      </div>
    </aside>
  )
}
