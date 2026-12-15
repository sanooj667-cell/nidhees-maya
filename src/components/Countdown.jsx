import { useEffect, useMemo, useState } from 'react'
import { getWeddingInstant } from '../utils/wedding.js'
import { AlbumDecoration, AlbumReveal } from './InvitationVisuals.jsx'
import WeddingCalendar from './WeddingCalendar.jsx'

function dateFormatter(timeZone) {
  const options = { day: 'numeric', month: 'numeric', year: 'numeric', timeZone }
  try {
    return new Intl.DateTimeFormat('en-GB', options)
  } catch {
    return new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'Asia/Kolkata' })
  }
}

export default function Countdown({ config }) {
  const [now, setNow] = useState(Date.now)
  const target = useMemo(() => getWeddingInstant(config), [config])
  const weddingDay = useMemo(() => dateFormatter(config.timeZone), [config.timeZone])

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  if (!Number.isFinite(target?.getTime())) return null

  const seconds = Math.max(0, Math.ceil((target.getTime() - now) / 1000))
  const units = [
    ['Days', Math.floor(seconds / 86400)],
    ['Hours', Math.floor((seconds % 86400) / 3600)],
    ['Minutes', Math.floor((seconds % 3600) / 60)],
    ['Seconds', seconds % 60],
  ]
  const isWeddingDay = weddingDay.format(now) === weddingDay.format(target)

  return (
    <section id="countdown" className="album-section album-countdown" aria-labelledby="countdown-heading">
      <AlbumReveal className="album-countdown__content">
        <AlbumDecoration />
        <h2 className="album-heading" id="countdown-heading">{config.messages.countdownTitle || 'Countdown to Our Big Day'}</h2>
        {seconds > 0 ? (
          <dl className="album-countdown__units" aria-label="Time until the wedding">
            {units.map(([label, value]) => <div key={label}>
              <dt>{label}</dt>
              <dd className={value >= 1000 ? 'album-countdown__long-number' : undefined}>{String(value).padStart(2, '0')}</dd>
            </div>)}
          </dl>
        ) : (
          <p className="album-handwritten album-countdown__message" role="status">
            {isWeddingDay
              ? config.messages.countdownToday || 'Today is our big day!'
              : config.messages.countdownAfter || 'Here’s to a lifetime of love and happiness!'}
          </p>
        )}
        <WeddingCalendar config={config} />
      </AlbumReveal>
    </section>
  )
}
