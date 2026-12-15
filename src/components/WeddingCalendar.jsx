import { memo } from 'react'
import { Heart } from 'lucide-react'
import { formatWeddingDate } from '../utils/wedding.js'

const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export default memo(function WeddingCalendar({ config }) {
  const { weddingDate } = config
  const firstDay = new Date(`${weddingDate.slice(0, 7)}-01T00:00:00Z`)
  const lastDay = new Date(firstDay)
  lastDay.setUTCMonth(firstDay.getUTCMonth() + 1, 0)
  const daysInMonth = lastDay.getUTCDate()
  const leadingDays = (firstDay.getUTCDay() + 6) % 7
  const weekCount = Math.ceil((leadingDays + daysInMonth) / 7)
  const weddingDay = Number(weddingDate.slice(-2))
  const monthLabel = formatWeddingDate(config, { month: 'long', year: 'numeric' }, 'en-GB')

  return (
    <div className="album-wedding-calendar">
      <h3 className="album-handwritten album-wedding-calendar__title">The Big Day</h3>
      <table>
        <caption className="album-wedding-calendar__month">{monthLabel}</caption>
        <thead>
          <tr>
            {weekdays.map((weekday) => (
              <th key={weekday} scope="col" aria-label={weekday}>{weekday.slice(0, 3)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: weekCount }, (_, week) => (
            <tr key={week}>
              {weekdays.map((weekday, index) => {
                const day = week * 7 + index - leadingDays + 1
                return (
                  <td key={weekday}>
                    {day === weddingDay ? (
                      <time className="album-wedding-calendar__date" dateTime={weddingDate}>
                        <Heart size={34} strokeWidth={1.25} aria-hidden="true" />
                        <span>{day}<span className="sr-only">, wedding day</span></span>
                      </time>
                    ) : day >= 1 && day <= daysInMonth ? day : null}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
})
