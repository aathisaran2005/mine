import { useCallback, useEffect, useRef, useState } from 'react'
import type { AudioConfig } from '../types'

const FADE_DURATION_MS = 2000

export function useBgAudio(config: AudioConfig) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const rafRef = useRef<number | null>(null)
  const isMutedRef = useRef(false)
  const hasUnlockedRef = useRef(false)
  const needsGestureRetryRef = useRef(false)
  const [isMuted, setIsMuted] = useState(false)

  const targetVolume = Math.min(Math.max(config.volume, 0), 1)

  const cancelFade = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  const startFade = useCallback((toVolume: number) => {
    cancelFade()
    const startTime = performance.now()
    const startVol = audioRef.current ? audioRef.current.volume : 0
    const step = (now: number) => {
      const t = Math.min((now - startTime) / FADE_DURATION_MS, 1)
      if (audioRef.current) {
        audioRef.current.volume = startVol + (toVolume - startVol) * t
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
    audio.setAttribute('playsinline', '')
    audio.onerror = (err) => {
      console.error(`[useBgAudio] Audio error for ${config.src}`, err)
      cancelFade()
    }
    audioRef.current = audio
    return audio
  }, [cancelFade, config.loop, config.src])

  const attemptPlay = useCallback((audio: HTMLAudioElement, fadeIn: boolean) => {
    try {
      const p = audio.play()
      if (p && typeof p.then === 'function') {
        p.then(() => {
          needsGestureRetryRef.current = false
          if (fadeIn && !audio.muted) startFade(targetVolume)
        }).catch(() => {
          needsGestureRetryRef.current = true
          cancelFade()
        })
      } else if (fadeIn && !audio.muted) {
        needsGestureRetryRef.current = false
        startFade(targetVolume)
      }
    } catch {
      needsGestureRetryRef.current = true
      cancelFade()
    }
  }, [cancelFade, startFade, targetVolume])

  const primeAudio = useCallback(() => {
    const audio = getOrCreateAudio(true)
    if (!audio.paused) return
    audio.muted = true
    audio.volume = 0
    attemptPlay(audio, false)
  }, [attemptPlay, getOrCreateAudio])

  const cancelAudio = useCallback(() => {
    hasUnlockedRef.current = false
    needsGestureRetryRef.current = false
    cancelFade()
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
      audioRef.current.muted = isMutedRef.current
    }
  }, [cancelFade])

  const startAudio = useCallback(() => {
    hasUnlockedRef.current = true
    const audio = getOrCreateAudio(isMutedRef.current)
    audio.muted = isMutedRef.current
    if (isMutedRef.current) return
    if (!audio.paused) {
      startFade(targetVolume)
      return
    }
    audio.volume = 0
    attemptPlay(audio, true)
  }, [attemptPlay, getOrCreateAudio, startFade, targetVolume])

  const toggleMute = useCallback(() => {
    const next = !isMutedRef.current
    isMutedRef.current = next
    setIsMuted(next)
    const audio = audioRef.current
    if (!audio) return
    audio.muted = next
    if (next) {
      cancelFade()
      return
    }
    if (audio.paused) {
      attemptPlay(audio, true)
    } else if (audio.volume < targetVolume) {
      startFade(targetVolume)
    }
  }, [attemptPlay, cancelFade, startFade, targetVolume])

  useEffect(() => {
    const onGesture = () => {
      if (!hasUnlockedRef.current || !needsGestureRetryRef.current || isMutedRef.current) return
      const audio = audioRef.current
      if (!audio || !audio.paused) return
      audio.muted = false
      attemptPlay(audio, true)
    }
    window.addEventListener('touchend', onGesture, { passive: true })
    window.addEventListener('pointerdown', onGesture, { passive: true })
    return () => {
      window.removeEventListener('touchend', onGesture)
      window.removeEventListener('pointerdown', onGesture)
    }
  }, [attemptPlay])

  useEffect(() => () => {
    cancelFade()
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.src = ''
      audioRef.current = null
    }
  }, [cancelFade])

  return { primeAudio, cancelAudio, startAudio, isMuted, toggleMute }
}
