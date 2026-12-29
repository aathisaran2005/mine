import type { RefObject } from 'react'

export type CandleHeight = 'short' | 'medium' | 'tall'

interface CandleGraphicProps {
  label: string
  isLit: boolean
  height?: CandleHeight
  widthScale?: number
  meltTilt?: number
  wickRef?: RefObject<HTMLDivElement | null>
}

const DIMS: Record<CandleHeight, { w: number; h: number }> = {
  short: { w: 58, h: 100 },
  medium: { w: 62, h: 132 },
  tall: { w: 68, h: 164 },
}

export function CandleGraphic({
  label,
  isLit,
  height = 'medium',
  widthScale = 1,
  meltTilt = 0,
  wickRef,
}: CandleGraphicProps) {
  const { w: baseW, h } = DIMS[height]
  const w = Math.round(baseW * widthScale)

  return (
    <div className="relative flex flex-col items-center select-none" style={{ width: w }}>
      {/* Flame seat & wick hit-target */}
      <div className="relative h-14 w-full">
        <div
          ref={wickRef}
          className="absolute bottom-[-2px] left-1/2 z-20 h-5 w-5 -translate-x-1/2"
        />

        {/* Wide multi-stop warm radial bloom halo */}
        <div
          aria-hidden="true"
          className={`animate-candle-halo pointer-events-none absolute -top-14 left-1/2 h-44 w-44 rounded-full transition-opacity duration-700 ${isLit ? 'opacity-100' : 'opacity-0'}`}
          style={{
            background:
              'radial-gradient(circle, rgba(255,228,170,0.46) 0%, rgba(255,180,75,0.28) 28%, rgba(212,110,24,0.12) 52%, transparent 76%)',
          }}
        />

        {/* Tall crisp white-hot flame edged with warm amber */}
        <svg
          viewBox="0 0 28 54"
          aria-hidden="true"
          className={`animate-candle-flicker pointer-events-none absolute bottom-1 left-1/2 h-[54px] w-7 transition-opacity duration-500 ${isLit ? 'opacity-100' : 'opacity-0'}`}
        >
          <path d="M14 2 C14 2 24 22 24 35 C24 44.5 19.6 51 14 51 C8.4 51 4 44.5 4 35 C4 22 14 2 14 2 Z" fill="#E87615" opacity="0.88" />
          <path d="M14 6 C14 6 21.2 24 21.2 35.5 C21.2 43.2 18 48.5 14 48.5 C10 48.5 6.8 43.2 6.8 35.5 C6.8 24 14 6 14 6 Z" fill="#FFA83D" opacity="0.95" />
          <path d="M14 14 C14 14 18.2 28 18.2 36.8 C18.2 42.4 16.4 46 14 46 C11.6 46 9.8 42.4 9.8 36.8 C9.8 28 14 14 14 14 Z" fill="#FFF6D6" />
          <path d="M14 21 C14 21 16.4 31 16.4 37 C16.4 40.6 15.3 43.2 14 43.2 C12.7 43.2 11.6 40.6 11.6 37 C11.6 31 14 21 14 21 Z" fill="#FFFFFF" />
        </svg>

        {/* Tiny braided dark wick */}
        <span
          className="absolute bottom-[-5px] left-1/2 h-3.5 w-[2px] -translate-x-1/2 rounded-full"
          style={{
            background: isLit
              ? 'linear-gradient(180deg, #FF9E42 0%, #3A220F 45%, #1E1108 100%)'
              : 'linear-gradient(180deg, rgba(190,145,96,0.45) 0%, #1C120B 70%)',
          }}
        />
      </div>

      {/* Organic wax pillar body melting seamlessly into darkness */}
      <div
        className="relative w-full overflow-hidden rounded-t-[10px] transition-all duration-700"
        style={{
          height: h,
          background: isLit
            ? 'linear-gradient(180deg, #FFDCA3 0%, #F2AF58 14%, #C97E30 38%, #5C2F0E 70%, #080301 94%, #040201 100%)'
            : 'linear-gradient(180deg, #2D1B0D 0%, #1B1008 28%, #0E0804 68%, #040201 100%)',
        }}
      >
        {/* Horizontal cylindrical shading */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: isLit
              ? 'linear-gradient(90deg, rgba(8,3,1,0.62) 0%, rgba(18,8,2,0.14) 24%, rgba(255,224,165,0.22) 50%, rgba(18,8,2,0.18) 76%, rgba(8,3,1,0.68) 100%)'
              : 'linear-gradient(90deg, rgba(4,2,1,0.78) 0%, rgba(255,205,140,0.06) 50%, rgba(4,2,1,0.82) 100%)',
          }}
        />
        {/* Recessed melted crater top pool */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 left-1/2 h-6 w-[104%] -translate-x-1/2 rounded-[50%]"
          style={{
            transform: `translateX(-50%) rotate(${meltTilt}deg)`,
            background: isLit
              ? 'radial-gradient(ellipse at 50% 62%, #B4631A 0%, #F8C471 58%, #FFE7BD 86%, rgba(255,220,163,0.4) 100%)'
              : 'radial-gradient(ellipse at 50% 62%, #120B06 0%, #24160B 66%, rgba(218,165,98,0.24) 94%, transparent 100%)',
            boxShadow: isLit ? '0 3px 14px rgba(255,190,90,0.45)' : '0 1px 0 rgba(218,165,98,0.14)',
          }}
        />
      </div>

      {/* Subtle label integrated into shadowed base */}
      <span
        className={`pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 font-serif text-xs font-normal tracking-[0.14em] whitespace-nowrap text-ivory/90 transition-all duration-700 sm:text-sm ${isLit ? 'translate-y-0 opacity-95' : 'translate-y-1 opacity-0'}`}
      >
        {label}
      </span>
    </div>
  )
}
