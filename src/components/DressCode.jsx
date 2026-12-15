import { Heart, Sprout } from 'lucide-react'
import { AlbumReveal } from './InvitationVisuals.jsx'

const swatches = ['#DFB8B2', '#E5CEB5', '#C7CBB9', '#D3BECE']

export default function DressCode({ dressCode }) {
  if (!dressCode) return null

  return (
    <section className="album-section album-dress-code" aria-labelledby="dress-code-heading">
      <AlbumReveal className="album-dress-code__card">
        <div className="album-dress-code__heading">
          <Heart size={15} strokeWidth={1.25} aria-hidden="true" />
          <h2 className="album-handwritten" id="dress-code-heading">Dress Code</h2>
          <Sprout size={21} strokeWidth={1.25} aria-hidden="true" />
        </div>
        <p className="album-dress-code__description">{dressCode}</p>
        <div className="album-dress-code__swatches" aria-hidden="true">
          {swatches.map((color) => <span key={color} style={{ backgroundColor: color }} />)}
        </div>
      </AlbumReveal>
    </section>
  )
}
