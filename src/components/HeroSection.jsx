import { motion, useReducedMotion } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import { defaultWeddingConfig } from '../config/weddingConfig.js'
import { formatWeddingDate, getWeddingInstant } from '../utils/wedding.js'
import { AlbumDecoration, AlbumPhoto } from './InvitationVisuals.jsx'

const reveal = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.54, ease: [0.22, 0.61, 0.36, 1] } },
}

export default function HeroSection({ config, active = true }) {
  const { messages, groomName, brideName, heroImage, heroImageSmall } = config
  const reducedMotion = useReducedMotion()
  const variants = reducedMotion ? {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0 } },
  } : reveal
  const date = formatWeddingDate(config, { day: 'numeric', month: 'long', year: 'numeric' }, 'en-GB')
  const hasCountdown = Number.isFinite(getWeddingInstant(config)?.getTime())
  const couple = `${groomName} & ${brideName}`
  const photoAlt = config.heroImageAlt || (heroImage === defaultWeddingConfig.heroImage
    ? 'Close-up of the couple holding hands, showing an engagement ring'
    : `Portrait of ${couple}`)

  return (
    <section className="album-hero" aria-labelledby="invitation-heading" data-active={active || undefined}>
      <div className="album-hero__frame" aria-hidden="true" />
      <div className="album-hero__floral" aria-hidden="true" />
      <motion.div
        className="album-hero__content"
        initial={reducedMotion ? false : 'hidden'}
        animate={active ? 'visible' : 'hidden'}
        variants={{ visible: { transition: { staggerChildren: reducedMotion ? 0 : 0.095 } } }}
      >
        <motion.div variants={variants}>
          <AlbumDecoration />
          <p className="album-hero__eyebrow">{messages.heroEyebrow}</p>
        </motion.div>
        <motion.div className="album-hero__name-block" variants={variants}>
          <p className="album-label">{messages.together}</p>
          <h1 id="invitation-heading" className="album-hero__names" aria-label={couple} tabIndex={-1}>
            <span>{groomName}</span>
            <span className="album-hero__ampersand" aria-hidden="true">&amp;</span>
            <span>{brideName}</span>
          </h1>
          {date && <p className="album-hero__date"><time dateTime={config.weddingDate}>{date}</time></p>}
        </motion.div>
        <motion.figure className="album-hero__portrait" variants={variants}>
          <AlbumPhoto src={heroImage} srcSmall={heroImageSmall} alt={photoAlt} eager />
        </motion.figure>
        <motion.div className="album-hero__message" variants={variants}>
          <p className="album-handwritten">{messages.announcement}</p>
          <p>{messages.welcome}</p>
        </motion.div>
      </motion.div>
      {hasCountdown && <a className="album-hero__scroll" href="#countdown" aria-label="Scroll to the wedding countdown">
        <ArrowDown size={17} strokeWidth={1.25} aria-hidden="true" />
      </a>}
    </section>
  )
}
