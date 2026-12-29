import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { useGateAudio } from '../hooks/useGateAudio'

interface LanternLaunchGateProps {
  hint: string
  quickHint: string
  quickMode: boolean
  isMuted: boolean
  onComplete: () => void
  onFadeOut: () => void
}

export function LanternLaunchGate({
  hint, quickHint, quickMode, isMuted, onComplete, onFadeOut,
}: LanternLaunchGateProps) {
  const [dragY, setDragY] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [launched, setLaunched] = useState(false)
  const startYRef = useRef<number | null>(null)
  const movedRef = useRef(false)
  const launchedRef = useRef(false)
  const timerRef = useRef<number | null>(null)
  const { playLanternLaunch, playVeilOpen } = useGateAudio(isMuted)

  const threshold = quickMode ? 30 : 65
  const durationMs = quickMode ? 400 : 850

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
  }, [])

  const launch = useCallback(() => {
    if (launchedRef.current) return
    launchedRef.current = true
    setLaunched(true)
    playLanternLaunch()
    playVeilOpen()
    onFadeOut()
    timerRef.current = window.setTimeout(onComplete, durationMs)
  }, [durationMs, onComplete, onFadeOut, playLanternLaunch, playVeilOpen])

  const onPointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (launchedRef.current) return
    startYRef.current = e.clientY
    movedRef.current = false
    setDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (startYRef.current === null || launchedRef.current) return
    const delta = Math.max(0, startYRef.current - e.clientY)
    if (delta > 6) movedRef.current = true
    setDragY(Math.min(delta, 130))
    if (delta >= threshold) {
      startYRef.current = null
      setDragging(false)
      launch()
    }
  }

  const onPointerUp = () => {
    if (startYRef.current === null || launchedRef.current) return
    startYRef.current = null
    setDragging(false)
    if (!movedRef.current) {
      launch()
    } else {
      setDragY(0)
    }
  }

  const translateY = launched ? '-58vh' : `${-dragY}px`
  const progress = Math.min(1, dragY / threshold)

  return (
    <div className="flex h-full w-full flex-col items-center justify-end pb-20 sm:pb-24">
      <div className="relative flex flex-col items-center">
        <div
          aria-hidden="true"
          className={`mb-5 h-28 w-px bg-gradient-to-t from-gold/60 via-gold/25 to-transparent transition-opacity duration-500 ${launched ? 'opacity-0' : 'opacity-100'}`}
        />

        <button
          type="button"
          aria-label={quickMode ? quickHint : hint}
          style={{
            touchAction: 'none',
            transform: `translateY(${translateY}) scale(${launched ? 0.88 : 1 + progress * 0.04})`,
            transitionDuration: launched ? `${durationMs}ms` : dragging ? '0ms' : '300ms',
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => { startYRef.current = null; setDragging(false); setDragY(0) }}
          onClick={() => { if (!launchedRef.current && startYRef.current === null && !movedRef.current) launch() }}
          className="relative flex cursor-grab flex-col items-center rounded-3xl p-4 transition-[transform,opacity] ease-out active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -bottom-2 h-24 w-20 rounded-full bg-gold/25 blur-2xl transition-opacity duration-500 ${launched ? 'opacity-85' : 'opacity-45'}`}
          />
          <svg viewBox="0 0 80 108" className="relative h-28 w-20 drop-shadow-[0_0_24px_rgba(230,194,122,0.45)]" aria-hidden="true">
            <defs>
              <linearGradient id="lantern-glow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F5E1A4" stopOpacity="0.95" />
                <stop offset="65%" stopColor="#E6B25E" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#C97E3A" stopOpacity="0.88" />
              </linearGradient>
            </defs>
            <path d="M22 14 C16 32, 16 62, 26 84 L54 84 C64 62, 64 32, 58 14 Z" fill="url(#lantern-glow)" stroke="#F5F2EB" strokeOpacity="0.35" strokeWidth="1" />
            <ellipse cx="40" cy="14" rx="18" ry="4" fill="#B97B37" fillOpacity="0.8" />
            <ellipse cx="40" cy="84" rx="14" ry="3.5" fill="#7D4A1E" fillOpacity="0.85" />
            <ellipse cx="40" cy="70" rx="8" ry="12" fill="#FFF7DE" fillOpacity="0.65" />
            <line x1="40" y1="18" x2="40" y2="81" stroke="#F5F2EB" strokeOpacity="0.22" strokeWidth="0.9" />
            <line x1="28" y1="16" x2="31" y2="82" stroke="#F5F2EB" strokeOpacity="0.18" strokeWidth="0.7" />
            <line x1="52" y1="16" x2="49" y2="82" stroke="#F5F2EB" strokeOpacity="0.18" strokeWidth="0.7" />
            <line x1="40" y1="87" x2="40" y2="96" stroke="#E6C27A" strokeOpacity="0.75" strokeWidth="1.2" />
            <circle cx="40" cy="98" r="2.2" fill="#F5E1A4" />
          </svg>
        </button>

        <p className={`mt-6 max-w-xs text-center font-serif text-lg tracking-wide text-ivory/90 transition-opacity duration-300 sm:text-xl ${launched ? 'opacity-0' : 'opacity-100'}`}>
          {quickMode ? quickHint : hint}
        </p>
      </div>
    </div>
  )
}
