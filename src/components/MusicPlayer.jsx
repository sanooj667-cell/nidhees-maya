import { Music2, Pause, Play, Volume2, VolumeX } from 'lucide-react'
import '../styles/music.css'

function playbackTime(seconds) {
  const time = Math.floor(seconds)
  return Math.floor(time / 60) + ':' + String(time % 60).padStart(2, '0')
}

export function FloatingMusicControl({ player }) {
  const playingAudibly = player.playing && !player.muted
  const Icon = playingAudibly ? Volume2 : VolumeX
  const label = playingAudibly ? 'Mute music' : player.playing ? 'Unmute music' : 'Play music'

  return (
    <div className="floating-music-position">
      <button className="floating-music" type="button" aria-label={label} onClick={player.toggleSound}>
        <Icon size={19} strokeWidth={1.6} aria-hidden="true" />
      </button>
    </div>
  )
}

export default function MusicPlayer({ config, player }) {
  const PlayIcon = player.playing ? Pause : Play
  const sectionTitle = config.messages.musicTitle || 'Our Love Song'

  return (
    <section className="wedding-music" aria-labelledby="wedding-music-title">
      <Music2 size={19} strokeWidth={1.4} aria-hidden="true" />
      <h2 id="wedding-music-title">{sectionTitle}</h2>
      <div className="wedding-music__panel">
        <button
          className="wedding-music__toggle"
          type="button"
          aria-label={player.playing ? 'Pause song' : 'Play song'}
          onClick={player.togglePlay}
        >
          <PlayIcon size={19} fill="currentColor" strokeWidth={1.25} aria-hidden="true" />
        </button>
        <div className="wedding-music__track">
          <p>{config.music.title || sectionTitle}</p>
          {config.music.artist && <span>{config.music.artist}</span>}
          <input
            className="wedding-music__progress"
            type="range"
            min={0}
            max={player.duration || 1}
            step={0.1}
            value={player.currentTime}
            disabled={!player.duration}
            aria-label="Song position"
            aria-valuetext={playbackTime(player.currentTime)}
            onChange={(event) => player.seek(event.currentTarget.valueAsNumber)}
          />
          <div className="wedding-music__time">
            <span aria-label="Elapsed">{playbackTime(player.currentTime)}</span>
            <span aria-label="Duration">{playbackTime(player.duration)}</span>
          </div>
        </div>
      </div>
    </section>
  )
}
