import { useCallback, useEffect, useRef } from 'react'

const STAR_NOTES = [523.25, 659.25, 783.99]
const VEIL_CHORD = [392, 493.88, 587.33, 783.99]

function playTone(
  ctx: AudioContext, type: OscillatorType, freq: number,
  start: number, peak: number, attack: number, dur: number, endFreq?: number,
) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, start + dur * 0.8)
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(peak, start + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur)
  osc.connect(gain).connect(ctx.destination)
  osc.start(start)
  osc.stop(start + dur + 0.02)
}

export function useGateAudio(isMuted: boolean) {
  const ctxRef = useRef<AudioContext | null>(null)
  const mutedRef = useRef(isMuted)

  useEffect(() => { mutedRef.current = isMuted }, [isMuted])

  const ensureCtx = useCallback((): AudioContext | null => {
    try {
      if (typeof window === 'undefined') return null
      const Ctor = window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctor) return null
      if (!ctxRef.current || ctxRef.current.state === 'closed') ctxRef.current = new Ctor()
      if (ctxRef.current.state === 'suspended') ctxRef.current.resume().catch(() => {})
      return ctxRef.current
    } catch { return null }
  }, [])

  const playStarChime = useCallback((step: number) => {
    const ctx = ensureCtx()
    if (!ctx || mutedRef.current) return
    playTone(ctx, 'sine', STAR_NOTES[step % STAR_NOTES.length], ctx.currentTime, 0.11, 0.025, 0.9)
  }, [ensureCtx])

  const playLanternLaunch = useCallback(() => {
    const ctx = ensureCtx()
    if (!ctx || mutedRef.current) return
    const now = ctx.currentTime
    const len = Math.floor(ctx.sampleRate * 0.55)
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const ch = buf.getChannelData(0)
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1
    const src = ctx.createBufferSource()
    src.buffer = buf
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(280, now)
    filter.frequency.exponentialRampToValueAtTime(900, now + 0.5)
    filter.Q.setValueAtTime(1.1, now)
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.14)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55)
    src.connect(filter).connect(gain).connect(ctx.destination)
    src.start(now)
    src.stop(now + 0.56)
    playTone(ctx, 'triangle', 261.63, now, 0.065, 0.18, 0.9, 523.25)
  }, [ensureCtx])

  const playVeilOpen = useCallback(() => {
    const ctx = ensureCtx()
    if (!ctx || mutedRef.current) return
    const now = ctx.currentTime
    VEIL_CHORD.forEach((f, i) => playTone(ctx, i % 2 === 0 ? 'sine' : 'triangle', f, now + i * 0.045, 0.05, 0.12, 1.2))
  }, [ensureCtx])

  useEffect(() => () => {
    try {
      if (ctxRef.current && ctxRef.current.state !== 'closed') ctxRef.current.close().catch(() => {})
    } catch {}
    ctxRef.current = null
  }, [])

  return { playStarChime, playLanternLaunch, playVeilOpen }
}
