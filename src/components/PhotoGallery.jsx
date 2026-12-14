import { useRef, useState } from 'react'
import { Expand, X } from 'lucide-react'
import { AlbumDecoration, AlbumPhoto, AlbumReveal } from './InvitationVisuals.jsx'

export default function PhotoGallery({ config }) {
  const photos = (config.gallery ?? []).filter(({ src }) => src)
  const [selected, setSelected] = useState(null)
  const dialogRef = useRef(null)
  const triggerRef = useRef(null)

  if (photos.length === 0) return null

  function openPhoto(photo, trigger) {
    triggerRef.current = trigger
    setSelected(photo)
    dialogRef.current.showModal()
  }

  function clearPhoto() {
    setSelected(null)
    triggerRef.current?.focus()
  }

  return (
    <section className="album-section album-gallery" aria-labelledby="gallery-heading">
      <AlbumReveal className="album-section__header">
        <AlbumDecoration />
        <h2 className="album-heading" id="gallery-heading">{config.messages.galleryTitle || 'The Photo Album'}</h2>
      </AlbumReveal>
      <div className="album-gallery__photos">
        {photos.map((photo, index) => {
          const cinematic = index % 3 === 2 || photos.length === 1
          const description = photo.alt || `Photograph of ${config.groomName} and ${config.brideName}`
          return (
            <AlbumReveal key={`${photo.src}-${index}`} className={cinematic ? 'album-gallery__cinematic' : 'album-gallery__print'}>
              <button
                className="album-gallery__trigger"
                type="button"
                aria-label={`View full photo: ${description}`}
                aria-haspopup="dialog"
                onClick={(event) => openPhoto({ ...photo, alt: description }, event.currentTarget)}
              >
                <AlbumPhoto src={photo.src} srcSmall={photo.srcSmall} alt={description} sizes={cinematic ? '(min-width: 480px) 480px, 100vw' : '(min-width: 480px) 220px, 48vw'} />
                <span className="album-gallery__expand" aria-hidden="true"><Expand size={14} strokeWidth={1.45} /></span>
              </button>
            </AlbumReveal>
          )
        })}
      </div>
      <dialog
        className="album-lightbox"
        ref={dialogRef}
        aria-label="Wedding photograph"
        onClose={clearPhoto}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current.close()
        }}
      >
        <button className="album-lightbox__close" type="button" aria-label="Close photograph" onClick={() => dialogRef.current.close()}>
          <X size={22} strokeWidth={1.5} aria-hidden="true" />
        </button>
        {selected && <AlbumPhoto src={selected.src} alt={selected.alt} className="album-lightbox__photo" />}
      </dialog>
    </section>
  )
}
