import { defaultTheme } from './themeConfig.js'

const image = (name) => '/images/' + name + '.webp'
const small = (name) => image(name + '-small')
export const draftStorageKey = 'royal-ivory-wedding-draft-v1'

export const defaultWeddingConfig = {
  groomName: 'Nidheesh',
  brideName: 'Maya',
  initials: 'N & M',
  weddingDate: '2027-01-10',
  weddingTime: '16:00',
  timeZone: 'Asia/Kolkata',
  timeZoneLabel: 'IST',
  images: {
    paperTexture: image('paper-texture'),
    floralDecoration: image('floral-decoration'),
  },
  heroImage: image('couple-hero'),
  heroImageSmall: small('couple-hero'),
  closingImage: image('closing'),
  closingImageSmall: small('closing'),
  gallery: [
    { src: image('first-meet'), srcSmall: small('first-meet'), alt: 'The couple taking a selfie together' },
    { src: image('couple-hero'), srcSmall: small('couple-hero'), alt: 'A close-up of joined hands and an engagement ring' },
    { src: image('became-a-couple'), srcSmall: small('became-a-couple'), alt: 'The couple smiling together by a shopping mall railing' },
  ],
  milestones: [
    { title: 'The First Meeting', date: 'July 2024', caption: 'Every beautiful story begins somewhere.', image: image('first-meet'), imageSmall: small('first-meet') },
    { title: 'We Became a Couple', date: 'December 2024', caption: 'From two separate paths to one beautiful journey.', image: image('became-a-couple-rose'), imageSmall: small('became-a-couple-rose') },
    { title: 'The Engagement', date: 'November 2025', caption: 'A promise of forever.', image: image('engagement-portrait'), imageSmall: small('engagement-portrait') },
    { title: 'Our Forever Begins', date: 'January 10, 2027', caption: 'The beginning of our happily ever after.', image: image('our-forever-begins'), imageSmall: small('our-forever-begins') },
  ],
  schedule: [
    { time: '16:00', endTime: '', title: 'Guest Arrival & Welcome', icon: 'welcome' },
    { time: '17:00', endTime: '', title: 'Wedding Reception', icon: 'reception' },
    { time: '18:00', endTime: '20:00', title: 'Dinner', icon: 'dinner' },
  ],
  venue: {
    name: '',
    address: '',
    mapsUrl: 'https://maps.app.goo.gl/V6BQcxFwJHSsQz72A?g_st=iw',
    dressCode: 'Wear your favorite color',
  },
  music: { src: '', title: '', artist: '' },
  theme: defaultTheme,
  messages: {
    envelopeLabel: 'A wedding invitation',
    envelopePrompt: 'Tap to open',
    heroEyebrow: 'A love story worth celebrating',
    together: 'Together with our families',
    announcement: 'We’re getting married!',
    welcome: 'We can’t wait to celebrate this special day with you.',
    countdownTitle: 'Countdown to Our Big Day',
    countdownToday: 'Today is our big day!',
    countdownAfter: 'Thank you for celebrating our wedding with us.',
    storyTitle: 'Our Love Story',
    galleryTitle: 'In Frames',
    musicTitle: 'Our Love Song',
    scheduleTitle: 'Schedule of Events',
    detailsTitle: 'Wedding Details',
    closingQuote: 'Two hearts. One journey. A lifetime together.',
    closingWelcome: 'We can’t wait to celebrate with you.',
    signOff: 'With Love,',
  },
}

const string = (value, fallback = '') => typeof value === 'string' ? value.trim() : fallback

function objectStrings(value, defaults) {
  return Object.fromEntries(Object.entries(defaults).map(([key, fallback]) => [key, string(value?.[key], fallback)]))
}

function mediaUrl(value, type, fallback = '') {
  if (typeof value !== 'string') return fallback
  const candidate = value.trim()

  if (candidate.startsWith('data:')) {
    const subtype = type === 'image'
      ? 'png|jpe?g|gif|webp|avif|svg\\+xml|bmp|x-icon|heic|heif'
      : 'mpeg|mp3|mp4|aac|wav|wave|x-wav|ogg|opus|webm|flac|x-m4a'
    return new RegExp('^data:' + type + '/(?:' + subtype + ');base64,[a-z0-9+/=]+$', 'i').test(candidate)
      ? candidate
      : ''
  }

  if (/[\u0000-\u001f]/.test(candidate)) return ''
  if (/^\.\.?\//.test(candidate)) {
    const relative = new URL(candidate, 'https://invitation.invalid/')
    return relative.pathname + relative.search + relative.hash
  }
  if (/^(?:https?:\/\/|\/(?!\/))/i.test(candidate)) return candidate
  return ''
}

export function isDateInput(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value + 'T00:00:00Z')
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(value)
}

export function isTimeInput(value) {
  return typeof value === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)
}

function normalizeTimeZone(value) {
  const timeZone = string(value) || defaultWeddingConfig.timeZone
  try {
    new Intl.DateTimeFormat('en', { timeZone })
    return timeZone
  } catch {
    return defaultWeddingConfig.timeZone
  }
}

function normalizeCollection(value, fallback, normalizeItem) {
  const items = Array.isArray(value) ? value : fallback
  return items.filter((item) => item && typeof item === 'object').map(normalizeItem)
}

function defaultCompanion(items, field, companion, src) {
  return items.find((item) => item[field] === src)?.[companion] || ''
}

export function normalizeWeddingConfig(config) {
  const defaults = defaultWeddingConfig
  if (!config || typeof config !== 'object' || Array.isArray(config)) return structuredClone(defaults)

  const heroImage = mediaUrl(config.heroImage, 'image', defaults.heroImage)
  const closingImage = mediaUrl(config.closingImage, 'image', defaults.closingImage)
  const timeZone = normalizeTimeZone(config.timeZone)
  const usesIndianTime = timeZone === 'Asia/Kolkata' || timeZone === 'Asia/Calcutta'

  return {
    groomName: string(config.groomName, defaults.groomName),
    brideName: string(config.brideName, defaults.brideName),
    initials: string(config.initials, defaults.initials),
    weddingDate: isDateInput(config.weddingDate) ? config.weddingDate : defaults.weddingDate,
    weddingTime: isTimeInput(config.weddingTime) ? config.weddingTime : defaults.weddingTime,
    timeZone,
    timeZoneLabel: string(config.timeZoneLabel, usesIndianTime ? defaults.timeZoneLabel : ''),
    images: {
      paperTexture: mediaUrl(config.images?.paperTexture, 'image', defaults.images.paperTexture),
      floralDecoration: mediaUrl(config.images?.floralDecoration, 'image', defaults.images.floralDecoration),
    },
    heroImage,
    heroImageSmall: mediaUrl(config.heroImageSmall, 'image', heroImage === defaults.heroImage ? defaults.heroImageSmall : ''),
    closingImage,
    closingImageSmall: mediaUrl(config.closingImageSmall, 'image', closingImage === defaults.closingImage ? defaults.closingImageSmall : ''),
    gallery: normalizeCollection(config.gallery, defaults.gallery, (item) => {
      const src = mediaUrl(item.src, 'image')
      return {
        src,
        srcSmall: mediaUrl(item.srcSmall, 'image', defaultCompanion(defaults.gallery, 'src', 'srcSmall', src)),
        alt: string(item.alt),
      }
    }),
    milestones: normalizeCollection(config.milestones, defaults.milestones, (item) => {
      const src = mediaUrl(item.image, 'image')
      return {
        title: string(item.title),
        date: string(item.date),
        caption: string(item.caption),
        image: src,
        imageSmall: mediaUrl(item.imageSmall, 'image', defaultCompanion(defaults.milestones, 'image', 'imageSmall', src)),
      }
    }),
    schedule: normalizeCollection(config.schedule, defaults.schedule, (item) => ({
      time: isTimeInput(item.time) ? item.time : '',
      endTime: isTimeInput(item.endTime) ? item.endTime : '',
      title: string(item.title),
      icon: string(item.icon),
    })),
    venue: objectStrings(config.venue, defaults.venue),
    music: { ...objectStrings(config.music, defaults.music), src: mediaUrl(config.music?.src, 'audio') },
    theme: Object.fromEntries(Object.entries(defaultTheme).map(([key, fallback]) => [
      key,
      typeof config.theme?.[key] === 'string' && /^#[\da-f]{6}$/i.test(config.theme[key]) ? config.theme[key] : fallback,
    ])),
    messages: objectStrings(config.messages, defaults.messages),
  }
}

export function loadWeddingDraft() {
  try {
    const saved = localStorage.getItem(draftStorageKey)
    return normalizeWeddingConfig(saved ? JSON.parse(saved) : null)
  } catch {
    return normalizeWeddingConfig(null)
  }
}

export function saveWeddingDraft(config) {
  const normalized = normalizeWeddingConfig(config)
  localStorage.setItem(draftStorageKey, JSON.stringify(normalized))
  return normalized
}
