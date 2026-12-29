import { useCallback, useEffect, useRef, useState } from 'react'
import type { AudioConfig } from '../types'

const FADE_DURATION_MS = 2000

export function useBgAudio(config: AudioConfig) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const rafRef = useRef<number | null>(null)
  const [isMuted, setIsMuted] = useState(false)

  const cancelFade = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  const startFade = useCallback((targetVolume: number) => {
    cancelFade()
    const startTime = performance.now()
    const step = (now: number) => {
      const elapsed = now - startTime
      const t = Math.min(elapsed / FADE_DURATION_MS, 1)
      if (audioRef.current) {
        audioRef.current.volume = targetVolume * t
      }
      if (t < 1) {
        rafRef.current = requestAnimationFrame(step)
      } else {
        rafRef.current = null
      }
    }
    rafRef.current = requestAnimationFrame(step)
  }, [cancelFade])

  const getOrCreateAudio = useCallback((muted: boolean) => {
    if (audioRef.current) return audioRef.current
    const audio = new Audio(config.src)
    audio.loop = config.loop
    audio.preload = 'auto'
    audio.volume = 0
    audio.muted = muted
    audio.onerror = (err) => {
      console.error(`[useBgAudio] Audio error for ${config.src}`, err)
      cancelFade()
    }
    audioRef.current = audio
    return audio
  }, [cancelFade, config.loop, config.src])

  const primeAudio = useCallback(() => {
    if (audioRef.current && !audioRef.current.paused) return
    try {
      const audio = getOrCreateAudio(true)
      const p = audio.play()
      if (p && typeof p.catch === 'function') {
        p.catch((err) => {
          console.error('[useBgAudio] primeAudio play() rejected:', err)
          cancelFade()
        })
      }
    } catch (err) {
      console.error('[useBgAudio] primeAudio failed:', err)
      cancelFade()
    }
  }, [cancelFade, getOrCreateAudio])

  const cancelAudio = useCallback(() => {
    cancelFade()
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
      audioRef.current.muted = isMuted
    }
  }, [cancelFade, isMuted])

  const startAudio = useCallback(() => {
    try {
      const audio = getOrCreateAudio(isMuted)
      audio.muted = isMuted
      const targetVolume = Math.min(Math.max(config.volume, 0), 1)

      if (audio.paused || audio.volume === 0) {
        audio.volume = 0
      }
      const playPromise = audio.play()
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (!audio.muted) startFade(targetVolume)
          })
          .catch((err) => {
            console.error('[useBgAudio] play() rejected:', err)
            cancelFade()
          })
      } else if (!audio.muted) {
        startFade(targetVolume)
      }
    } catch (err) {
      console.error('[useBgAudio] startAudio failed:', err)
      cancelFade()
    }
  }, [cancelFade, config.volume, getOrCreateAudio, isMuted, startFade])

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev
      const audio = audioRef.current
      if (audio) {
        audio.muted = next
        if (!next && audio.paused) {
          const targetVolume = Math.min(Math.max(config.volume, 0), 1)
          const p = audio.play()
          if (p && typeof p.then === 'function') {
            p.then(() => startFade(targetVolume)).catch((err) => {
              console.error('[useBgAudio] Resume play() rejected:', err)
            })
          }
        }
      }
      return next
    })
  }, [config.volume, startFade])

  useEffect(() => {
    return () => {
      cancelFade()
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.src = ''
        audioRef.current = null
      }
    }
  }, [cancelFade])

  return { primeAudio, cancelAudio, startAudio, isMuted, toggleMute }
}
