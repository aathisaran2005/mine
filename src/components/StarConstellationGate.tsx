import { useCallback, useEffect, useRef, useState } from 'react'
import { useGateAudio } from '../hooks/useGateAudio'

interface StarConstellationGateProps {
  hint: string
  quickHint: string
  quickMode: boolean
  isMuted: boolean
  onComplete: () => void
  onFadeOut: () => void
}

const STARS = [
  { id: 0, x: 24, y: 42 },
  { id: 1, x: 50, y: 26 },
  { id: 2, x: 76, y: 44 },
]

export function StarConstellationGate({
  hint, quickHint, quickMode, isMuted, onComplete, onFadeOut,
}: StarConstellationGateProps) {
  const [connected, setConnected] = useState<number[]>([])
  const [done, setDone] = useState(false)
  const draggingRef = useRef(false)
  const doneRef = useRef(false)
  const connectedRef = useRef<number[]>([])
  const timerRef = useRef<number | null>(null)
  const { playStarChime, playVeilOpen } = useGateAudio(isMuted)

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
  }, [])

  const finish = useCallback((delayMs: number) => {
    if (doneRef.current) return
    doneRef.current = true
    setDone(true)
    playVeilOpen()
    onFadeOut()
    timerRef.current = window.setTimeout(onComplete, delayMs)
  }, [onComplete, onFadeOut, playVeilOpen])

  const activateStar = useCallback((id: number) => {
    if (doneRef.current || connectedRef.current.includes(id)) return
    const next = [...connectedRef.current, id]
    connectedRef.current = next
    setConnected(next)
    playStarChime(next.length - 1)
    if (next.length === STARS.length) finish(550)
  }, [finish, playStarChime])

  const hitTestStar = (clientX: number, clientY: number) => {
    const el = document.elementFromPoint(clientX, clientY)
    const idx = el?.closest?.('[data-star-id]')?.getAttribute('data-star-id')
    if (idx !== null && idx !== undefined) activateStar(Number(idx))
  }

  if (quickMode) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center">
        <button
          type="button"
          onClick={() => finish(350)}
          aria-label={quickHint}
          className="group relative flex h-24 w-24 cursor-pointer items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
        >
          <span
            className={`absolute inset-0 rounded-full border border-gold/45 transition-all duration-350 ${done ? 'scale-150 opacity-0' : 'scale-100 opacity-70 group-hover:scale-110'}`}
          />
          <span
            className={`absolute inset-3 rounded-full border border-gold/60 transition-all duration-350 ${done ? 'scale-125 opacity-0' : 'scale-100 opacity-90'}`}
          />
          <svg viewBox="0 0 32 32" className={`h-8 w-8 text-gold transition-transform duration-350 ${done ? 'scale-125' : ''}`} aria-hidden="true">
            <path fill="currentColor" d="M16 2l2.9 11.1L30 16l-11.1 2.9L16 30l-2.9-11.1L2 16l11.1-2.9z" />
          </svg>
        </button>
        <p className="mt-8 font-serif text-lg tracking-wide text-ivory/90">{quickHint}</p>
      </div>
    )
  }

  const lines = connected.slice(1).map((id, i) => ({
    a: STARS[connected[i]],
    b: STARS[id],
    key: `${connected[i]}-${id}`,
  }))
  if (connected.length === STARS.length) {
    lines.push({ a: STARS[connected[2]], b: STARS[connected[0]], key: 'close' })
  }

  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-end pb-24 sm:pb-28"
      style={{ touchAction: 'none' }}
      onPointerDown={(e) => {
        draggingRef.current = true
        hitTestStar(e.clientX, e.clientY)
      }}
      onPointerMove={(e) => {
        if (draggingRef.current) hitTestStar(e.clientX, e.clientY)
      }}
      onPointerUp={() => { draggingRef.current = false }}
      onPointerCancel={() => { draggingRef.current = false }}
    >
      <svg className="pointer-events-none fixed inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {lines.map(({ a, b, key }) => (
          <line key={key} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#E6C27A"
            strokeOpacity={done ? 0.95 : 0.78} strokeLinecap="round"
            vectorEffect="non-scaling-stroke" style={{ strokeWidth: done ? '2.5px' : '1.75px' }} />
        ))}
      </svg>

      {STARS.map((star) => {
        const active = connected.includes(star.id)
        return (
          <button
            key={star.id}
            type="button"
            data-star-id={star.id}
            aria-label={`Connect star ${star.id + 1}`}
            aria-pressed={active}
            onClick={() => activateStar(star.id)}
            style={{ left: `${star.x}%`, top: `${star.y}%` }}
            className="absolute flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
          >
            <span
              className={`absolute h-10 w-10 rounded-full border transition-all duration-500 ${active ? 'scale-125 border-gold/80 bg-gold/18' : 'scale-100 border-ivory/25 bg-ivory/[0.04]'}`}
            />
            <svg viewBox="0 0 32 32" className={`relative h-6 w-6 transition-all duration-500 ${active ? 'scale-125 text-gold drop-shadow-[0_0_12px_rgba(230,194,122,0.85)]' : 'text-ivory/85'}`} aria-hidden="true">
              <path fill="currentColor" d="M16 2l2.9 11.1L30 16l-11.1 2.9L16 30l-2.9-11.1L2 16l11.1-2.9z" />
            </svg>
          </button>
        )
      })}

      <p className="pointer-events-none max-w-xs text-center font-serif text-lg tracking-wide text-ivory/90 sm:text-xl">
        {hint}
      </p>
    </div>
  )
}
