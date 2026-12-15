import { useState } from 'react'
import { CalendarPlus } from 'lucide-react'
import { downloadCalendar, getWeddingInstant } from '../utils/wedding.js'
import { AlbumDecoration, AlbumReveal } from './InvitationVisuals.jsx'

export default function WeddingDetails({ config }) {
  const [calendarError, setCalendarError] = useState(false)
  const hasDate = Number.isFinite(getWeddingInstant(config)?.getTime())

  if (!hasDate) return null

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
        <div className="album-details__actions">
          <button className="album-action" type="button" onClick={addToCalendar}>
            <CalendarPlus size={17} strokeWidth={1.55} aria-hidden="true" /> Add to Calendar
          </button>
        </div>
        {calendarError && <p className="album-action-status" role="status">The calendar file couldn’t be downloaded. Please try again.</p>}
      </AlbumReveal>
    </section>
  )
}
