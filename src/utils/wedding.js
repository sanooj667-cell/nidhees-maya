import { defaultWeddingConfig, isDateInput, isTimeInput } from '../config/weddingConfig.js'

function weddingTimeZone(config) {
  try {
    new Intl.DateTimeFormat('en', { timeZone: config.timeZone })
    return config.timeZone || defaultWeddingConfig.timeZone
  } catch {
    return defaultWeddingConfig.timeZone
  }
}

export function getWeddingInstant(config, time = config.weddingTime) {
  if (!isDateInput(config.weddingDate) || !isTimeInput(time)) return new Date(NaN)

  const wallTime = Date.parse(config.weddingDate + 'T' + time + ':00Z')
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: weddingTimeZone(config),
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  })
  let instant = wallTime

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const parts = Object.fromEntries(formatter.formatToParts(instant).map(({ type, value }) => [type, value]))
    const interpreted = Date.parse(parts.year.padStart(4, '0') + '-' + parts.month + '-' + parts.day + 'T' + parts.hour + ':' + parts.minute + ':' + parts.second + 'Z')
    const adjustment = wallTime - interpreted
    if (!adjustment) return new Date(instant)
    instant += adjustment
  }

  return new Date(instant)
}

export function formatWeddingDate(config, options = { day: 'numeric', month: 'long', year: 'numeric' }, locale = 'en-US') {
  if (!isDateInput(config.weddingDate)) return ''
  return new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' })
    .format(new Date(config.weddingDate + 'T12:00:00Z'))
}

export function formatTime(value) {
  if (!isTimeInput(value)) return ''
  const [hour, minute] = value.split(':')
  return (Number(hour) % 12 || 12) + ':' + minute + (Number(hour) < 12 ? ' AM' : ' PM')
}

export function isGoogleMapsUrl(value) {
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.username || url.password) return false
    if (url.hostname === 'maps.app.goo.gl') return url.pathname.length > 1
    if (url.hostname === 'goo.gl') return /^\/maps\/.+/.test(url.pathname)

    const host = /^(?:(?:www|maps)\.)?google\.(?:com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2}|cat)$/
    return host.test(url.hostname) && (url.hostname.startsWith('maps.') || /^\/maps(?:\/|$)/.test(url.pathname))
  } catch {
    return false
  }
}

const calendarDate = (date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')

function calendarText(value) {
  return String(value).replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/[;,]/g, '\\$&')
}

function foldCalendarLine(line) {
  const encoder = new TextEncoder()
  let bytes = 0
  let folded = ''

  for (const character of line) {
    const size = encoder.encode(character).length
    if (bytes + size > 75) {
      folded += '\r\n '
      bytes = 1
    }
    folded += character
    bytes += size
  }

  return folded
}

export function downloadCalendar(config) {
  const start = getWeddingInstant(config)
  if (!Number.isFinite(start.getTime())) return false
  const latest = config.schedule
    .map(({ endTime }) => endTime)
    .filter(isTimeInput)
    .sort()
    .at(-1)
  const scheduleEnd = latest ? getWeddingInstant(config, latest) : null
  const end = scheduleEnd > start ? scheduleEnd : new Date(start.getTime() + 60 * 60 * 1000)
  const location = [config.venue.name, config.venue.address].filter(Boolean).join(', ')
  const summary = config.groomName + ' & ' + config.brideName + ' | Wedding'
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Royal Ivory//Wedding Invitation//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:' + calendarDate(start) + '@' + window.location.hostname,
    'DTSTAMP:' + calendarDate(new Date()),
    'DTSTART:' + calendarDate(start),
    'DTEND:' + calendarDate(end),
    'SUMMARY:' + calendarText(summary),
    ...(location ? ['LOCATION:' + calendarText(location)] : []),
    ...(config.messages.welcome ? ['DESCRIPTION:' + calendarText(config.messages.welcome)] : []),
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ]
  const file = new Blob([lines.map(foldCalendarLine).join('\r\n')], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = 'wedding-invitation.ics'
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
  return true
}

function legacyCopy(value) {
  const focused = document.activeElement
  const input = document.createElement('textarea')
  input.value = value
  input.readOnly = true
  input.style.position = 'fixed'
  input.style.opacity = '0'
  document.body.append(input)
  input.select()
  try {
    return document.execCommand('copy')
  } finally {
    input.remove()
    focused?.focus({ preventScroll: true })
  }
}

export async function shareInvitation(config) {
  const url = new URL('/', window.location.href).href
  const title = config.groomName + ' & ' + config.brideName + ' | Wedding Invitation'

  if (navigator.share) {
    try {
      await navigator.share({ title, url })
      return 'shared'
    } catch (error) {
      if (error.name === 'AbortError') return 'cancelled'
    }
  }

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url)
      return 'copied'
    }
  } catch {
    // The browser can reserve clipboard access for a direct selection.
  }

  if (legacyCopy(url)) return 'copied'
  throw new Error('Unable to copy the invitation link.')
}
