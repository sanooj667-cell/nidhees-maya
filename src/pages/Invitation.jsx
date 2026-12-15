import { useEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import EnvelopeOpening from '../components/EnvelopeOpening.jsx'
import HeroSection from '../components/HeroSection.jsx'
import Countdown from '../components/Countdown.jsx'
import LoveStory from '../components/LoveStory.jsx'
import PhotoGallery from '../components/PhotoGallery.jsx'
import MusicPlayer, { FloatingMusicControl } from '../components/MusicPlayer.jsx'
import WeddingSchedule from '../components/WeddingSchedule.jsx'
import Venue from '../components/Venue.jsx'
import DressCode from '../components/DressCode.jsx'
import WeddingDetails from '../components/WeddingDetails.jsx'
import ClosingSection from '../components/ClosingSection.jsx'
import { themeVariables } from '../config/themeConfig.js'
import { useWeddingMusic } from '../hooks/useWeddingMusic.js'
import '../styles/invitation.css'

function imageVariable(url) {
  return url ? 'url(' + JSON.stringify(url) + ')' : 'none'
}

function InvitationContents({ config, preview }) {
  const [opened, setOpened] = useState(preview)
  const [revealing, setRevealing] = useState(preview)
  const player = useWeddingMusic(config.music.src)
  const showMusic = Boolean(config.music.src && !player.unavailable)
  const Content = preview ? 'div' : 'main'

  useEffect(() => {
    if (!opened || preview) return
    const frame = window.requestAnimationFrame(() => {
      document.getElementById('invitation-heading')?.focus({ preventScroll: true })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [opened, preview])

  function startOpening() {
    player.start()
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  return (
    <div
      className={'invitation-frame relative mx-auto w-full max-w-[480px]' + (preview ? ' invitation-frame--preview' : '')}
      style={{
        ...themeVariables(config.theme),
        '--wedding-paper-texture': imageVariable(config.images?.paperTexture),
        '--wedding-floral-decoration': imageVariable(config.images?.floralDecoration),
      }}
    >
      {config.music.src && <audio key={config.music.src} ref={player.audio} src={config.music.src} preload="metadata" {...player.events} />}
      <Content className="invitation-content" inert={!opened || undefined}>
        <HeroSection config={config} active={revealing || opened} />
        <Countdown config={config} />
        <LoveStory config={config} />
        <PhotoGallery config={config} />
        {showMusic && <MusicPlayer config={config} player={player} />}
        <WeddingSchedule config={config} />
        <Venue venue={config.venue} />
        <DressCode dressCode={config.venue?.dressCode} />
        <WeddingDetails config={config} />
        <ClosingSection config={config} preview={preview} />
      </Content>
      {opened && showMusic && !preview && <FloatingMusicControl player={player} />}
      {!opened && (
        <EnvelopeOpening
          config={config}
          onStart={startOpening}
          onReveal={() => setRevealing(true)}
          onComplete={() => setOpened(true)}
        />
      )}
    </div>
  )
}

export default function Invitation({ config, preview = false }) {
  return (
    <MotionConfig reducedMotion="user">
      <InvitationContents config={config} preview={preview} />
    </MotionConfig>
  )
}
