import { useEffect, useRef, useState } from 'react'

function positiveDuration(value) {
  return Number.isFinite(value) && value > 0 ? value : 0
}

export function useWeddingMusic(src) {
  const audio = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [failedSource, setFailedSource] = useState(null)
  const unavailable = failedSource === src

  useEffect(() => {
    setPlaying(false)
    setMuted(false)
    setCurrentTime(0)
    setDuration(0)
    setFailedSource(null)
  }, [src])

  async function start() {
    if (!audio.current || unavailable) return
    try {
      await audio.current.play()
    } catch {
      // The play button remains available if the browser rejects autoplay.
    }
  }

  function togglePlay() {
    if (!audio.current) return
    if (audio.current.paused) start()
    else audio.current.pause()
  }

  function toggleSound() {
    if (!audio.current) return
    if (audio.current.paused) {
      audio.current.muted = false
      start()
    } else {
      audio.current.muted = !audio.current.muted
    }
  }

  function seek(value) {
    if (!audio.current || !duration || !Number.isFinite(value)) return
    audio.current.currentTime = Math.max(0, Math.min(value, duration))
    setCurrentTime(audio.current.currentTime)
  }

  const events = {
    onPlay: () => setPlaying(true),
    onPause: () => setPlaying(false),
    onEnded: () => setPlaying(false),
    onTimeUpdate: (event) => setCurrentTime(event.currentTarget.currentTime),
    onDurationChange: (event) => setDuration(positiveDuration(event.currentTarget.duration)),
    onVolumeChange: (event) => setMuted(event.currentTarget.muted),
    onError: () => {
      setPlaying(false)
      setFailedSource(src)
    },
  }

  return { audio, events, start, togglePlay, toggleSound, seek, playing, muted, currentTime, duration, unavailable }
}
