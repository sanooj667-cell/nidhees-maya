import { CalendarDays, GlassWater, HandHeart, Heart, Music2, Sparkles, Utensils } from 'lucide-react'
import { formatTime, formatWeddingDate, getWeddingInstant } from '../utils/wedding.js'
import { AlbumDecoration, AlbumReveal } from './InvitationVisuals.jsx'

const eventIcons = {
  welcome: HandHeart,
  reception: Heart,
  dinner: Utensils,
  ceremony: Sparkles,
  toast: GlassWater,
  music: Music2,
  calendar: CalendarDays,
}

function weddingTimeZone(config) {
  if (config.timeZoneLabel) return config.timeZoneLabel
  if (config.timeZone === 'Asia/Kolkata' || config.timeZone === 'Asia/Calcutta') return 'IST'

  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: config.timeZone,
      timeZoneName: 'short',
    }).formatToParts(getWeddingInstant(config)).find(({ type }) => type === 'timeZoneName')?.value
  } catch {
    return ''
  }
}

export default function WeddingSchedule({ config }) {
  const entries = config.schedule ?? []
  if (entries.length === 0) return null

  const date = formatWeddingDate(config, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const zone = weddingTimeZone(config)

  return (
    <section className="album-section album-schedule" aria-labelledby="schedule-heading">
      <AlbumReveal className="album-section__header">
        <AlbumDecoration />
        <h2 className="album-heading" id="schedule-heading">{config.messages.scheduleTitle || 'Schedule of Events'}</h2>
        {date && <p className="album-schedule__date"><time dateTime={config.weddingDate}>{date}</time></p>}
      </AlbumReveal>
      <ol className="album-schedule__timeline">
        {entries.map((entry, index) => {
          const Icon = Object.hasOwn(eventIcons, entry.icon) ? eventIcons[entry.icon] : CalendarDays
          const start = formatTime(entry.time)
          const end = entry.endTime ? formatTime(entry.endTime) : ''

          return (
            <AlbumReveal as="li" key={index} className="album-schedule__event">
              <span className="album-schedule__icon" aria-hidden="true"><Icon size={20} strokeWidth={1.3} /></span>
              <div>
                {start && <p className="album-label album-schedule__time">
                  <time dateTime={entry.time}>{start}</time>
                  {end && <> to <time dateTime={entry.endTime}>{end}</time></>}
                  {zone && <> <span>{zone}</span></>}
                </p>}
                <h3>{entry.title}</h3>
              </div>
            </AlbumReveal>
          )
        })}
      </ol>
    </section>
  )
}
