import { AlbumDecoration, AlbumPhoto, AlbumReveal } from './InvitationVisuals.jsx'

export default function LoveStory({ config }) {
  const milestones = config.milestones ?? []
  if (milestones.length === 0) return null

  return (
    <section className="album-section album-story" aria-labelledby="love-story-heading">
      <AlbumReveal className="album-section__header">
        <AlbumDecoration />
        <h2 className="album-heading" id="love-story-heading">{config.messages.storyTitle || 'Our Love Story'}</h2>
      </AlbumReveal>
      <ol className="album-story__timeline">
        {milestones.map((milestone, index) => (
          <AlbumReveal as="li" className="album-story__milestone" key={index}>
            <div className="album-story__copy">
              <p className="album-label">{milestone.date}</p>
              <h3>{milestone.title}</h3>
              <p className="album-handwritten">{milestone.caption}</p>
            </div>
            {milestone.image && <div className="album-story__print">
              <AlbumPhoto
                src={milestone.image}
                srcSmall={milestone.imageSmall}
                alt={milestone.alt || milestone.title}
                sizes="(min-width: 480px) 280px, 62vw"
                parallax
              />
            </div>}
          </AlbumReveal>
        ))}
      </ol>
    </section>
  )
}
