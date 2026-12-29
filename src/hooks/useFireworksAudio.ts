import { useCallback, useEffect, useRef } from 'react'

export function useFireworksAudio(isMuted: boolean) {
  const ctxRef = useRef<AudioContext | null>(null)
  const mutedRef = useRef(isMuted)

  useEffect(() => {
    mutedRef.current = isMuted
  }, [isMuted])

  const ensureCtx = useCallback((): AudioContext | null => {
    try {
      if (typeof window === 'undefined') return null
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctor) return null
      if (!ctxRef.current || ctxRef.current.state === 'closed') ctxRef.current = new Ctor()
      if (ctxRef.current.state === 'suspended') ctxRef.current.resume().catch(() => {})
      return ctxRef.current
    } catch {
      return null
    }
  }, [])

  const playBurst = useCallback(() => {
    const ctx = ensureCtx()
    if (!ctx || mutedRef.current) return
    const now = ctx.currentTime

    const len = Math.floor(ctx.sampleRate * 0.42)
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const ch = buf.getChannelData(0)
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1

    const src = ctx.createBufferSource()
    src.buffer = buf
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(520, now)
    filter.frequency.exponentialRampToValueAtTime(160, now + 0.4)
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.085, now + 0.018)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42)
    src.connect(filter).connect(gain).connect(ctx.destination)
    src.start(now)
    src.stop(now + 0.44)

    const shimmer = ctx.createOscillator()
    const sGain = ctx.createGain()
    shimmer.type = 'sine'
    shimmer.frequency.setValueAtTime(140, now)
    shimmer.frequency.exponentialRampToValueAtTime(58, now + 0.22)
    sGain.gain.setValueAtTime(0.0001, now)
    sGain.gain.exponentialRampToValueAtTime(0.055, now + 0.015)
    sGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24)
    shimmer.connect(sGain).connect(ctx.destination)
    shimmer.start(now)
    shimmer.stop(now + 0.25)
  }, [ensureCtx])

  useEffect(() => () => {
    try {
      if (ctxRef.current && ctxRef.current.state !== 'closed') ctxRef.current.close().catch(() => {})
    } catch {}
    ctxRef.current = null
  }, [])

  return { playBurst }
}
