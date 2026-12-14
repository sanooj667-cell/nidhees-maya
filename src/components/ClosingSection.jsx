import { useState } from 'react'
import { Share2 } from 'lucide-react'
import { shareInvitation } from '../utils/wedding.js'
import { AlbumDecoration, AlbumPhoto, AlbumReveal } from './InvitationVisuals.jsx'

export default function ClosingSection({ config, preview = false }) {
  const [shareResult, setShareResult] = useState('')
  const { groomName, brideName, closingImage, closingImageSmall, weddingDate, messages } = config
  const couple = `${groomName} & ${brideName}`
  const date = /^\d{4}-\d{2}-\d{2}$/.test(weddingDate) ? weddingDate.split('-').reverse().join('.') : ''

  async function share() {
    setShareResult('')
    try {
      const result = await shareInvitation(config)
      if (result === 'copied') setShareResult('Invitation link copied.')
    } catch (error) {
      if (error.name !== 'AbortError') setShareResult('The link couldn’t be copied. Please try again.')
    }
  }

  return (
    <footer className="album-closing" aria-labelledby="closing-heading">
      <AlbumReveal className="album-closing__photograph">
        <AlbumPhoto
          src={closingImage}
          srcSmall={closingImageSmall}
          alt={config.closingImageAlt || `A photograph of ${couple}`}
          sizes="(min-width: 480px) 480px, 100vw"
          parallax
        />
      </AlbumReveal>
      <div className="album-closing__letter">
        <div className="album-closing__floral" aria-hidden="true" />
        <AlbumReveal className="album-closing__content">
          <AlbumDecoration />
          <h2 className="album-heading" id="closing-heading">{messages.closingQuote}</h2>
          <p className="album-closing__welcome">{messages.closingWelcome}</p>
          <p className="album-label album-closing__sign-off">{messages.signOff}</p>
          <p className="album-handwritten album-closing__names">{couple}</p>
          {date && <p className="album-closing__date"><time dateTime={weddingDate}>{date}</time></p>}
          {!preview && <>
            <button className="album-action" type="button" onClick={share}>
              <Share2 size={17} strokeWidth={1.55} aria-hidden="true" /> Share Invitation
            </button>
            <p className="album-action-status" role="status">{shareResult}</p>
          </>}
        </AlbumReveal>
      </div>
    </footer>
  )
}
