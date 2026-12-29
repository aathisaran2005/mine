import type { CSSProperties, PointerEvent } from 'react'

interface MatchstickVisualProps {
  isLit: boolean
  isDragging: boolean
  sparking: boolean
  x: number
  y: number
  onPointerDown: (e: PointerEvent<HTMLElement>) => void
  onPointerMove: (e: PointerEvent<HTMLElement>) => void
  onPointerUp: (e: PointerEvent<HTMLElement>) => void
}

const SPARKS = [
  { sx: '-22px', sy: '-20px', delay: '0ms' },
  { sx: '20px', sy: '-22px', delay: '20ms' },
  { sx: '-12px', sy: '-32px', delay: '35ms' },
  { sx: '15px', sy: '-29px', delay: '10ms' },
  { sx: '-28px', sy: '-6px', delay: '40ms' },
  { sx: '26px', sy: '-8px', delay: '25ms' },
  { sx: '2px', sy: '-34px', delay: '15ms' },
]

export function MatchstickVisual({
  isLit,
  isDragging,
  sparking,
  x,
  y,
  onPointerDown,
  onPointerMove,
  onPointerUp,
}: MatchstickVisualProps) {
  return (
    <div
      role="slider"
      aria-label={isLit ? 'Lit matchstick' : 'Unlit matchstick'}
      aria-valuetext={isLit ? 'Lit' : 'Unlit'}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      style={{ left: x, top: y }}
      className={`fixed z-30 flex min-h-[48px] min-w-[48px] -translate-x-1/2 -translate-y-2 touch-none flex-col items-center ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
    >
      {sparking && (
        <div aria-hidden="true" className="pointer-events-none absolute top-1 left-1/2 h-0 w-0">
          {SPARKS.map((s, i) => (
            <span
              key={i}
              style={{ '--sx': s.sx, '--sy': s.sy, animationDelay: s.delay } as CSSProperties}
              className="animate-match-spark absolute h-1.5 w-1.5 rounded-full bg-gradient-to-br from-[#FFF8DC] to-[#F28C28] shadow-[0_0_6px_rgba(255,180,70,0.9)]"
            />
          ))}
        </div>
      )}

      {isLit && (
        <>
          <span
            aria-hidden="true"
            className="animate-candle-halo pointer-events-none absolute -top-10 left-1/2 h-20 w-20 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(255,232,175,0.52) 0%, rgba(255,168,58,0.22) 45%, transparent 74%)',
            }}
          />
          <svg viewBox="0 0 24 40" aria-hidden="true" className="animate-candle-flicker pointer-events-none absolute -top-7 left-1/2 h-9 w-5">
            <path d="M12 2 C12 2 20 17 20 27 C20 33.5 16.5 38 12 38 C7.5 38 4 33.5 4 27 C4 17 12 2 12 2 Z" fill="#F29426" />
            <path d="M12 11 C12 11 16.5 22 16.5 29 C16.5 33 14.5 35.5 12 35.5 C9.5 35.5 7.5 33 7.5 29 C7.5 22 12 11 12 11 Z" fill="#FFF6D6" />
            <path d="M12 18 C12 18 14.2 25 14.2 29.5 C14.2 31.8 13.2 33.2 12 33.2 C10.8 33.2 9.8 31.8 9.8 29.5 C9.8 25 12 18 12 18 Z" fill="#FFFFFF" />
          </svg>
        </>
      )}

      <span
        className={`relative z-10 h-3 w-2.5 rounded-full border transition-colors duration-300 ${
          isLit
            ? 'border-[#FF9A42]/70 bg-[#2B201A] shadow-[0_0_8px_rgba(255,148,48,0.9)]'
            : 'border-[#B85B4F]/55 bg-gradient-to-br from-[#A63A30] via-[#8A2E26] to-[#561A15]'
        }`}
      />
      <span className="h-11 w-1.5 rounded-b-sm bg-gradient-to-r from-[#7D5632] via-[#E2C298] to-[#8C633B] shadow-[0_2px_6px_rgba(0,0,0,0.65)]" />
    </div>
  )
}
