import { ArrowUpRight, MapPin } from 'lucide-react'
import { getLocationUrl } from '../utils/wedding.js'
import { AlbumDecoration, AlbumReveal } from './InvitationVisuals.jsx'

export default function Venue({ venue }) {
  const { name, address, mapsUrl } = venue ?? {}
  const locationUrl = getLocationUrl(mapsUrl)

  return (
    <section className="album-section album-details" aria-labelledby="venue-heading">
      <AlbumReveal className="album-details__card">
        <AlbumDecoration />
        <h2 className="album-heading" id="venue-heading">Venue</h2>
        {(name || address) && <div className="album-details__item">
          <MapPin size={19} strokeWidth={1.4} aria-hidden="true" />
          <div>
            {name && <h3>{name}</h3>}
            {address && <address>{address}</address>}
          </div>
        </div>}
        <div className="album-details__actions">
          {locationUrl ? (
            <a href={locationUrl} className="album-action" target="_blank" rel="noreferrer">
              <MapPin size={16} strokeWidth={1.55} aria-hidden="true" />
              Location
              <ArrowUpRight size={15} strokeWidth={1.5} aria-hidden="true" />
            </a>
          ) : (
            <button type="button" className="album-action" disabled>
              <MapPin size={16} strokeWidth={1.55} aria-hidden="true" />
              Location
            </button>
          )}
        </div>
        {!name && !address && !locationUrl && <p className="album-venue__status">Venue details to be announced.</p>}
      </AlbumReveal>
    </section>
  )
}
