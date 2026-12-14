import { useState } from 'react'
import { ArrowUpRight, CalendarPlus, MapPin, Shirt } from 'lucide-react'
import { downloadCalendar, getWeddingInstant, isGoogleMapsUrl } from '../utils/wedding.js'
import { AlbumDecoration, AlbumReveal } from './InvitationVisuals.jsx'

export default function WeddingDetails({ config }) {
  const [calendarError, setCalendarError] = useState(false)
  const { name, address, mapsUrl, dressCode } = config.venue ?? {}
  const hasDate = Number.isFinite(getWeddingInstant(config)?.getTime())
  const validDirections = isGoogleMapsUrl(mapsUrl)

  if (!hasDate && !name && !address && !mapsUrl && !dressCode) return null

  async function addToCalendar() {
    try {
      const added = await downloadCalendar(config)
      setCalendarError(added === false)
    } catch {
      setCalendarError(true)
    }
  }

  return (
    <section className="album-section album-details" aria-labelledby="wedding-details-heading">
      <AlbumReveal className="album-details__card">
        <AlbumDecoration />
        <h2 className="album-heading" id="wedding-details-heading">{config.messages.detailsTitle || 'Wedding Details'}</h2>
        {(name || address) && <div className="album-details__item">
          <MapPin size={19} strokeWidth={1.4} aria-hidden="true" />
          <div>
            <h3>{name || 'Venue'}</h3>
            {address && <address>{address}</address>}
          </div>
        </div>}
        {dressCode && <div className="album-details__item">
          <Shirt size={19} strokeWidth={1.4} aria-hidden="true" />
          <div><h3>Dress Code</h3><p>{dressCode}</p></div>
        </div>}
        <div className="album-details__actions">
          {validDirections && <a href={mapsUrl} className="album-action" target="_blank" rel="noreferrer">
            <MapPin size={16} strokeWidth={1.55} aria-hidden="true" />
            Get Directions
            <ArrowUpRight size={15} strokeWidth={1.5} aria-hidden="true" />
          </a>}
          {mapsUrl && !validDirections && <button type="button" className="album-action" disabled>
            <MapPin size={16} strokeWidth={1.55} aria-hidden="true" /> Get Directions
          </button>}
          {hasDate && <button className="album-action" type="button" onClick={addToCalendar}>
            <CalendarPlus size={17} strokeWidth={1.55} aria-hidden="true" /> Add to Calendar
          </button>}
        </div>
        {calendarError && <p className="album-action-status" role="status">The calendar file couldn’t be downloaded. Please try again.</p>}
      </AlbumReveal>
    </section>
  )
}
