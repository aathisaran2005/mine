import { useCallback, useEffect, useRef } from 'react'

const CHIME_FREQS = [392, 493.88, 587.33]
const REVEAL_FREQS = [392, 493.88, 587.33, 783.99]

export function useCandleAudio(isMuted: boolean) {
  const ctxRef = useRef<AudioContext | null>(null)
  const mutedRef = useRef(isMuted)

  useEffect(() => {
    mutedRef.current = isMuted
  }, [isMuted])

  const ensureContext = useCallback((): AudioContext | null => {
    try {
      if (typeof window === 'undefined') return null
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext
      if (!Ctor) return null
      if (!ctxRef.current || ctxRef.current.state === 'closed') {
        ctxRef.current = new Ctor()
      }
      if (ctxRef.current.state === 'suspended') {
        ctxRef.current.resume().catch(() => {})
      }
      return ctxRef.current
    } catch {
      return null
    }
  }, [])

  const playNoise = useCallback(
    (ctx: AudioContext, duration: number, freq: number, q: number, peak: number) => {
      const len = Math.floor(ctx.sampleRate * duration)
      const buf = ctx.createBuffer(1, len, ctx.sampleRate)
      const data = buf.getChannelData(0)
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1

      const src = ctx.createBufferSource()
      src.buffer = buf
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.setValueAtTime(freq, ctx.currentTime)
      filter.Q.setValueAtTime(q, ctx.currentTime)

      const gain = ctx.createGain()
      const now = ctx.currentTime
      gain.gain.setValueAtTime(0.001, now)
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
      src.connect(filter).connect(gain).connect(ctx.destination)
      src.start(now)
      src.stop(now + duration)
    },
    [],
  )

  const playStrike = useCallback(() => {
    const ctx = ensureContext()
    if (ctx && !mutedRef.current) playNoise(ctx, 0.14, 2400, 1.4, 0.22)
  }, [ensureContext, playNoise])

  const playIgnite = useCallback(
    (index: number) => {
      const ctx = ensureContext()
      if (!ctx || mutedRef.current) return
      playNoise(ctx, 0.24, 520, 0.8, 0.1)
      const now = ctx.currentTime
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(CHIME_FREQS[index % CHIME_FREQS.length], now)
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(0.09, now + 0.04)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.75)
      osc.connect(gain).connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.76)
    },
    [ensureContext, playNoise],
  )

  const playReveal = useCallback(() => {
    const ctx = ensureContext()
    if (!ctx || mutedRef.current) return
    const now = ctx.currentTime
    REVEAL_FREQS.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = i % 2 === 0 ? 'sine' : 'triangle'
      osc.frequency.setValueAtTime(freq, now + i * 0.05)
      gain.gain.setValueAtTime(0.0001, now + i * 0.05)
      gain.gain.exponentialRampToValueAtTime(0.055, now + i * 0.05 + 0.12)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.25)
      osc.connect(gain).connect(ctx.destination)
      osc.start(now + i * 0.05)
      osc.stop(now + 1.3)
    })
  }, [ensureContext])

  useEffect(() => {
    return () => {
      try {
        if (ctxRef.current && ctxRef.current.state !== 'closed') {
          ctxRef.current.close().catch(() => {})
        }
      } catch {}
      ctxRef.current = null
    }
  }, [])

  return { playStrike, playIgnite, playReveal }
}
