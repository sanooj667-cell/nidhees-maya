import { useDeferredValue, useMemo, useRef, useState } from 'react'
import {
  ArrowUpRight, CalendarDays, ChevronDown, Download, Heart, Image as PhotoIcon,
  LockKeyhole, Mail, MapPin, Music2, Palette, PencilLine, Plus, Save, Shirt, Smartphone, Upload, X,
} from 'lucide-react'
import {
  defaultWeddingConfig, isDateInput, isTimeInput, loadWeddingDraft, normalizeWeddingConfig, saveWeddingDraft,
} from '../config/weddingConfig.js'
import { getLocationUrl } from '../utils/wedding.js'
import Invitation from './Invitation.jsx'
import '../styles/builder.css'

const collectionKeys = ['gallery', 'milestones', 'schedule']
let editorItemCount = 0

const themeLabels = {
  primaryBg: 'Primary background', secondaryBg: 'Secondary background', gold: 'Champagne gold',
  rose: 'Dusty rose', sage: 'Sage green', ink: 'Text', paper: 'Paper white',
}

const messageFields = [
  ['heroEyebrow', 'Opening line'], ['together', 'Family greeting'], ['announcement', 'Wedding announcement'],
  ['welcome', 'Welcome message', 'textarea'], ['envelopeLabel', 'Envelope label'], ['envelopePrompt', 'Envelope prompt'],
  ['countdownTitle', 'Countdown heading'], ['countdownToday', 'Wedding-day countdown message'],
  ['countdownAfter', 'After-wedding countdown message'], ['storyTitle', 'Love story heading'],
  ['galleryTitle', 'Gallery heading'], ['musicTitle', 'Music heading'], ['scheduleTitle', 'Schedule heading'],
  ['detailsTitle', 'Wedding details heading'],
  ['closingQuote', 'Closing quote', 'textarea'],
  ['closingWelcome', 'Closing message', 'textarea'], ['signOff', 'Sign-off'],
]

const smallerImageKeys = {
  heroImage: 'heroImageSmall', closingImage: 'closingImageSmall', src: 'srcSmall', image: 'imageSmall',
}

const scheduleIcons = {
  welcome: 'Welcome', reception: 'Reception', dinner: 'Dinner', ceremony: 'Ceremony',
  toast: 'Toast', music: 'Music', calendar: 'Calendar',
}

function makeEditorItem(item) {
  return { ...item, editorId: `item-${++editorItemCount}` }
}

function makeEditorDraft(config) {
  const draft = normalizeWeddingConfig(config)
  return {
    ...draft,
    ...Object.fromEntries(collectionKeys.map((key) => [key, draft[key].map(makeEditorItem)])),
  }
}

function prepareConfig(draft) {
  const collections = Object.fromEntries(collectionKeys.map((key) => [
    key, draft[key].map(({ editorId, ...item }) => item),
  ]))
  return normalizeWeddingConfig({ ...draft, ...collections })
}

async function readPhoto(file) {
  const objectUrl = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = objectUrl
    await image.decode()

    const scale = Math.min(1, 1440 / Math.max(image.naturalWidth, image.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
    const context = canvas.getContext('2d')
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/webp', 0.82)
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

function Field({ label, value, onChange, type = 'text', ...props }) {
  const elementProps = { value, onChange: (event) => onChange(event.target.value), ...props }
  return (
    <label className="builder-field">
      <span>{label}</span>
      {type === 'textarea' ? <textarea rows={2} {...elementProps} /> : <input type={type} {...elementProps} />}
    </label>
  )
}

function FieldList({ fields, values, onChange, className = '' }) {
  return (
    <div className={`builder-fields ${className}`}>
      {fields.map(([key, label, type]) => (
        <Field key={key} label={label} type={type} value={values[key] ?? ''} onChange={(value) => onChange(key, value)} />
      ))}
    </div>
  )
}

function EditorSection({ title, icon: Icon, initiallyOpen, children }) {
  return (
    <details className="builder-section" open={initiallyOpen}>
      <summary>
        <Icon size={19} strokeWidth={1.6} />
        <span>{title}</span>
        <ChevronDown className="builder-chevron" size={17} />
      </summary>
      <div className="builder-section-body">{children}</div>
    </details>
  )
}

function ImageField({ label, value = '', onChange }) {
  const fileInput = useRef(null)
  const [failedPreview, setFailedPreview] = useState('')
  const [error, setError] = useState('')
  const [reading, setReading] = useState(false)
  const isLocalPhoto = value.startsWith('data:image/')
  const canPreview = isLocalPhoto || /^(https?:\/\/|\/(?!\/)|\.\.?\/)/i.test(value)

  async function choosePhoto(event) {
    const [file] = event.target.files
    event.target.value = ''
    if (!file) return

    setError('')
    setReading(true)
    try {
      onChange(await readPhoto(file))
    } catch {
      setError('This image could not be opened. Try a JPEG, PNG, or WebP photo.')
    } finally {
      setReading(false)
    }
  }

  return (
    <div className="builder-image-field">
      <div className="builder-image-thumb" aria-hidden="true">
        {canPreview && value !== failedPreview
          ? <img src={value} alt="" onError={() => setFailedPreview(value)} />
          : <PhotoIcon size={22} strokeWidth={1.5} />}
      </div>
      <div className="builder-image-controls">
        <Field label={label} value={isLocalPhoto ? '' : value} onChange={onChange} type="text" disabled={reading}
          placeholder={isLocalPhoto ? 'Local photo selected' : 'Photo URL or /images path'} />
        <input ref={fileInput} type="file" accept="image/*" hidden onChange={choosePhoto} />
        <div className="builder-image-actions">
          <button type="button" className="builder-small-button" onClick={() => fileInput.current?.click()} disabled={reading}>
            <Upload size={14} /> {reading ? 'Reading photo' : 'Choose photo'}
          </button>
          {value && <button type="button" className="builder-small-button builder-text-button" onClick={() => onChange('')} disabled={reading}>Clear photo</button>}
        </div>
        {error && <p className="builder-field-error" role="alert">{error}</p>}
      </div>
    </div>
  )
}

function ItemEditor({ label, onRemove, children }) {
  return (
    <fieldset className="builder-item">
      <legend>{label}</legend>
      <button type="button" className="builder-remove" onClick={onRemove} aria-label={`Remove ${label.toLowerCase()}`} title="Remove item">
        <X size={17} />
      </button>
      {children}
    </fieldset>
  )
}

function AddItem({ children, onClick }) {
  return <button className="builder-add" type="button" onClick={onClick}><Plus size={17} />{children}</button>
}

export default function Builder() {
  const [draft, setDraft] = useState(() => makeEditorDraft(loadWeddingDraft()))
  const [dirty, setDirty] = useState(false)
  const [notice, setNotice] = useState(null)
  const [mobileView, setMobileView] = useState('edit')
  const importInput = useRef(null)
  const deferredDraft = useDeferredValue(draft)
  const preview = useMemo(() => prepareConfig(deferredDraft), [deferredDraft])
  const locationLinkInvalid = Boolean(draft.venue.mapsUrl.trim() && !getLocationUrl(draft.venue.mapsUrl))

  function edit(update) {
    setDraft(update)
    setDirty(true)
    setNotice(null)
  }

  function setField(key, value) {
    const smallImageKey = smallerImageKeys[key]
    edit((current) => ({ ...current, [key]: value, ...(smallImageKey && { [smallImageKey]: '' }) }))
  }

  function setGroupField(group, key, value) {
    edit((current) => ({ ...current, [group]: { ...current[group], [key]: value } }))
  }

  function setItemField(collection, editorId, key, value) {
    const smallImageKey = smallerImageKeys[key]
    edit((current) => ({
      ...current,
      [collection]: current[collection].map((item) => item.editorId === editorId
        ? { ...item, [key]: value, ...(smallImageKey && { [smallImageKey]: '' }) }
        : item),
    }))
  }

  function removeItem(collection, editorId) {
    edit((current) => ({ ...current, [collection]: current[collection].filter((item) => item.editorId !== editorId) }))
  }

  function addItem(collection, item) {
    const nextItem = makeEditorItem(item)
    edit((current) => ({ ...current, [collection]: [...current[collection], nextItem] }))
  }

  function saveDraft() {
    if (Object.keys(themeLabels).some((key) => !/^#[\da-f]{6}$/i.test(draft.theme[key]))) {
      setNotice({ text: 'Use six-digit hex values for each theme color before saving.', error: true })
      return
    }
    if (!isDateInput(draft.weddingDate) || !isTimeInput(draft.weddingTime)) {
      setNotice({ text: 'Choose a wedding date and time before saving.', error: true })
      return
    }
    const config = prepareConfig(draft)
    if (draft.timeZone.trim() !== config.timeZone) {
      setNotice({ text: 'Enter a time zone such as Asia/Kolkata or Europe/London.', error: true })
      return
    }

    try {
      saveWeddingDraft(config)
      setDirty(false)
      setNotice({ text: 'Draft saved in this browser.' })
    } catch {
      setNotice({ text: 'This browser could not save the draft. Export JSON to keep your configuration.', error: true })
    }
  }

  async function importConfig(event) {
    const [file] = event.target.files
    event.target.value = ''
    if (!file) return

    try {
      const parsed = JSON.parse(await file.text())
      if (!parsed || typeof parsed !== 'object' || !Object.keys(defaultWeddingConfig).some((key) => Object.hasOwn(parsed, key))) {
        throw new Error('Invalid configuration')
      }
      setDraft(makeEditorDraft(parsed))
      setDirty(true)
      setNotice({ text: 'Configuration imported. Save the draft to keep it in this browser.' })
    } catch {
      setNotice({ text: 'This file could not be imported. Choose a wedding configuration JSON file.', error: true })
    }
  }

  function exportConfig() {
    const json = JSON.stringify(prepareConfig(draft), null, 2)
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'wedding-invitation.json'
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setNotice({ text: 'Configuration exported.' })
  }

  return (
    <div className="wedding-builder">
      <header className="builder-header">
        <div className="builder-header-inner">
          <span className="builder-brand"><Mail size={17} strokeWidth={1.7} /> Invitation Studio</span>
          <a className="builder-public-link" href="/" target="_blank" rel="noopener noreferrer">Public invitation <ArrowUpRight size={15} aria-hidden="true" /></a>
        </div>
      </header>

      <main className="builder-main">
        <div className="builder-heading">
          <h1>Design your invitation</h1>
          <p><LockKeyhole size={15} strokeWidth={1.7} /> Drafts stay in this browser. Changes appear in the preview.</p>
        </div>

        <div className="builder-actions">
          <button type="button" className="builder-button" onClick={() => importInput.current?.click()}><Upload size={16} /> Import JSON</button>
          <button type="button" className="builder-button" onClick={exportConfig}><Download size={16} /> Export JSON</button>
          <button type="button" className="builder-button builder-save" onClick={saveDraft}><Save size={16} /> Save draft</button>
          <input ref={importInput} type="file" accept=".json,application/json" hidden onChange={importConfig} />
        </div>
        <p className={`builder-status${notice?.error ? ' builder-field-error' : ''}`} role="status">
          {notice?.text || (dirty ? 'Unsaved changes' : '')}
        </p>

        <div className="builder-mobile-views" aria-label="Builder view">
          <button type="button" aria-pressed={mobileView === 'edit'} onClick={() => setMobileView('edit')}><PencilLine size={16} /> Edit</button>
          <button type="button" aria-pressed={mobileView === 'preview'} onClick={() => setMobileView('preview')}><Smartphone size={16} /> Preview</button>
        </div>

        <div className="builder-layout" data-mobile-view={mobileView}>
          <div className="builder-editor">
            <EditorSection title="Couple & wedding date" icon={Heart} initiallyOpen>
              <FieldList fields={[
                ['groomName', 'Groom name'], ['brideName', 'Bride name'], ['initials', 'Couple initials'],
                ['timeZoneLabel', 'Time zone abbreviation'], ['weddingDate', 'Wedding date', 'date'],
                ['weddingTime', 'Wedding time', 'time'], ['timeZone', 'Time zone'],
              ]} values={draft} onChange={setField} className="builder-fields-paired" />
            </EditorSection>

            <EditorSection title="Photographs" icon={PhotoIcon}>
              <ImageField label="Hero photo" value={draft.heroImage} onChange={(value) => setField('heroImage', value)} />
              <ImageField label="Closing photo" value={draft.closingImage} onChange={(value) => setField('closingImage', value)} />
              {draft.gallery.map((item, index) => (
                <ItemEditor key={item.editorId} label={`Gallery photo ${index + 1}`} onRemove={() => removeItem('gallery', item.editorId)}>
                  <ImageField label="Photo source" value={item.src} onChange={(value) => setItemField('gallery', item.editorId, 'src', value)} />
                  <Field label="Image description" value={item.alt} onChange={(value) => setItemField('gallery', item.editorId, 'alt', value)} />
                </ItemEditor>
              ))}
              <AddItem onClick={() => addItem('gallery', { src: '', alt: '' })}>Add gallery photo</AddItem>
            </EditorSection>

            <EditorSection title="Love story" icon={Heart}>
              {draft.milestones.map((item, index) => (
                <ItemEditor key={item.editorId} label={`Milestone ${index + 1}`} onRemove={() => removeItem('milestones', item.editorId)}>
                  <FieldList fields={[
                    ['title', 'Title'], ['date', 'Date label'], ['caption', 'Caption', 'textarea'],
                  ]} values={item} onChange={(key, value) => setItemField('milestones', item.editorId, key, value)} />
                  <ImageField label="Milestone photo" value={item.image} onChange={(value) => setItemField('milestones', item.editorId, 'image', value)} />
                </ItemEditor>
              ))}
              <AddItem onClick={() => addItem('milestones', { title: '', date: '', caption: '', image: '' })}>Add milestone</AddItem>
            </EditorSection>

            <EditorSection title="Schedule" icon={CalendarDays}>
              {draft.schedule.map((item, index) => (
                <ItemEditor key={item.editorId} label={`Event ${index + 1}`} onRemove={() => removeItem('schedule', item.editorId)}>
                  <Field label="Event title" value={item.title} onChange={(value) => setItemField('schedule', item.editorId, 'title', value)} />
                  <FieldList fields={[
                    ['time', 'Start time', 'time'], ['endTime', 'End time (optional)', 'time'],
                  ]} values={item} onChange={(key, value) => setItemField('schedule', item.editorId, key, value)} className="builder-fields-paired" />
                  <label className="builder-field">
                    <span>Icon</span>
                    <select value={item.icon} onChange={(event) => setItemField('schedule', item.editorId, 'icon', event.target.value)}>
                      {Object.entries(scheduleIcons).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </label>
                </ItemEditor>
              ))}
              <AddItem onClick={() => addItem('schedule', { title: '', time: '', endTime: '', icon: 'calendar' })}>Add event</AddItem>
            </EditorSection>

            <EditorSection title="Venue" icon={MapPin}>
              <div className="builder-fields">
                <Field label="Venue name" value={draft.venue.name} onChange={(value) => setGroupField('venue', 'name', value)} />
                <Field label="Street address" type="textarea" value={draft.venue.address} onChange={(value) => setGroupField('venue', 'address', value)} />
                <div>
                  <Field
                    label="Location link"
                    type="url"
                    value={draft.venue.mapsUrl}
                    onChange={(value) => setGroupField('venue', 'mapsUrl', value)}
                    aria-invalid={locationLinkInvalid || undefined}
                    aria-describedby={locationLinkInvalid ? 'venue-link-error' : undefined}
                  />
                  {locationLinkInvalid && <p className="builder-field-error" id="venue-link-error">Enter a valid HTTPS location link.</p>}
                </div>
              </div>
            </EditorSection>

            <EditorSection title="Dress Code" icon={Shirt}>
              <Field label="Dress code message" value={draft.venue.dressCode} onChange={(value) => setGroupField('venue', 'dressCode', value)} />
            </EditorSection>

            <EditorSection title="Music" icon={Music2}>
              <FieldList fields={[
                ['src', 'Audio URL or /audio path'], ['title', 'Song title'], ['artist', 'Artist'],
              ]} values={draft.music} onChange={(key, value) => setGroupField('music', key, value)} />
            </EditorSection>

            <EditorSection title="Theme colors" icon={Palette}>
              <div className="builder-colors">
                {Object.entries(themeLabels).map(([key, label]) => {
                  const value = draft.theme[key]
                  const isValid = /^#[\da-f]{6}$/i.test(value)
                  const updateColor = (color) => setGroupField('theme', key, color)
                  return (
                    <div key={key} className="builder-color">
                      <input type="color" aria-label={`Pick ${label.toLowerCase()} color`} value={isValid ? value : defaultWeddingConfig.theme[key]}
                        onChange={(event) => updateColor(event.target.value)} />
                      <Field label={label} value={value} onChange={updateColor} maxLength={7} spellCheck={false} aria-invalid={!isValid} />
                    </div>
                  )
                })}
              </div>
            </EditorSection>

            <EditorSection title="Stationery images" icon={PhotoIcon}>
              <ImageField label="Paper texture" value={draft.images?.paperTexture} onChange={(value) => setGroupField('images', 'paperTexture', value)} />
              <ImageField label="Floral decoration" value={draft.images?.floralDecoration} onChange={(value) => setGroupField('images', 'floralDecoration', value)} />
            </EditorSection>

            <EditorSection title="Invitation messages" icon={PencilLine}>
              <FieldList fields={messageFields} values={draft.messages} onChange={(key, value) => setGroupField('messages', key, value)} />
            </EditorSection>
          </div>

          <aside className="builder-preview" aria-labelledby="mobile-preview-heading">
            <h2 id="mobile-preview-heading"><Smartphone size={18} strokeWidth={1.7} /> Mobile preview</h2>
            <div className="builder-preview-device">
              <div className="builder-preview-screen" tabIndex={0} role="region" aria-label="Scrollable invitation preview">
                <Invitation config={preview} preview />
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
