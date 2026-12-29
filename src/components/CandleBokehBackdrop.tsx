interface CandleBokehBackdropProps {
  litCount: number
}

interface BokehOrb {
  x: number
  y: number
  size: number
  group: 1 | 2 | 3
  alpha: number
  delay: string
}

interface MidPillar {
  x: number
  bottom: number
  w: number
  h: number
  group: 1 | 2 | 3
}

const makeArc = (
  count: number,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  arch: number,
  minS: number,
  maxS: number,
  seed: number,
): BokehOrb[] =>
  Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1)
    const r = Math.sin((i + seed) * 12.9898) * 43758.5453
    const frac = r - Math.floor(r)
    const x = x0 + (x1 - x0) * t + (frac - 0.5) * 4.2
    const y = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * arch + (frac - 0.5) * 3.8
    const size = Math.round(minS + frac * (maxS - minS))
    const group: 1 | 2 | 3 = t < 0.36 ? 1 : t < 0.72 ? 2 : 3
    return { x, y, size, group, alpha: 0.36 + frac * 0.42, delay: `${(i % 7) * 0.45}s` }
  })

const BOKEH_ORBS: BokehOrb[] = [
  ...makeArc(21, -2, 102, 14, 34, 9, 14, 38, 1.3),
  ...makeArc(20, 2, 100, 28, 46, 11, 18, 46, 4.7),
  ...makeArc(17, 6, 96, 42, 56, 7, 16, 40, 8.1),
]

const MID_PILLARS: MidPillar[] = [
  { x: 5, bottom: 18, w: 32, h: 118, group: 1 },
  { x: 13, bottom: 24, w: 28, h: 134, group: 1 },
  { x: 19, bottom: 28, w: 24, h: 112, group: 1 },
  { x: 31, bottom: 26, w: 26, h: 128, group: 1 },
  { x: 39, bottom: 30, w: 22, h: 110, group: 1 },
  { x: 46, bottom: 32, w: 20, h: 98, group: 3 },
  { x: 56, bottom: 31, w: 22, h: 106, group: 3 },
  { x: 64, bottom: 27, w: 26, h: 126, group: 2 },
  { x: 72, bottom: 29, w: 24, h: 112, group: 2 },
  { x: 82, bottom: 24, w: 28, h: 132, group: 2 },
  { x: 90, bottom: 20, w: 32, h: 120, group: 2 },
  { x: 96, bottom: 16, w: 30, h: 104, group: 2 },
  { x: 26, bottom: 34, w: 18, h: 86, group: 3 },
  { x: 77, bottom: 35, w: 18, h: 88, group: 3 },
]

const groupOpacity = (group: 1 | 2 | 3, litCount: number): number => {
  if (litCount >= 3) return 1
  if (litCount === 2) return group === 3 ? 0.28 : 0.85
  if (litCount === 1) return group === 1 ? 0.72 : 0.14
  return 0.05
}

export function CandleBokehBackdrop({ litCount }: CandleBokehBackdropProps) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Far sweeping golden bokeh arcs */}
      {BOKEH_ORBS.map((orb, i) => (
        <span
          key={i}
          className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-1000 ${litCount >= 3 ? 'animate-bokeh-breath' : ''}`}
          style={{
            left: `${orb.x}%`,
            top: `${orb.y}%`,
            width: orb.size,
            height: orb.size,
            opacity: groupOpacity(orb.group, litCount) * orb.alpha,
            animationDelay: orb.delay,
            background:
              'radial-gradient(circle, rgba(255,244,204,0.92) 0%, rgba(255,174,69,0.52) 42%, rgba(212,110,22,0.14) 70%, transparent 100%)',
          }}
        />
      ))}

      {/* Midground soft-edged honey pillar silhouettes */}
      {MID_PILLARS.map((p, i) => {
        const op = groupOpacity(p.group, litCount)
        return (
          <div
            key={i}
            className="absolute -translate-x-1/2 transition-opacity duration-1000"
            style={{ left: `${p.x}%`, bottom: `${p.bottom}%`, width: p.w, opacity: op }}
          >
            {/* Tiny soft bokeh flame dot + bloom */}
            <div
              className="mx-auto mb-[-6px] h-7 w-7 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,250,225,0.95) 0%, rgba(255,184,78,0.55) 30%, rgba(220,118,28,0.16) 62%, transparent 100%)',
              }}
            />
            {/* Soft-edged receding wax body */}
            <div
              className="mx-auto rounded-t-[8px]"
              style={{
                width: p.w * 0.78,
                height: p.h,
                background:
                  'linear-gradient(180deg, rgba(255,220,162,0.82) 0%, rgba(206,126,44,0.58) 28%, rgba(88,44,12,0.28) 68%, transparent 100%)',
              }}
            />
          </div>
        )
      })}

      {/* Warm horizon haze blooming as candles light */}
      <div
        className="absolute inset-x-0 top-[18%] h-[58%] transition-opacity duration-1000"
        style={{
          opacity: litCount === 0 ? 0.04 : litCount === 1 ? 0.3 : litCount === 2 ? 0.58 : 0.92,
          background:
            'radial-gradient(ellipse 90% 60% at 50% 56%, rgba(255,168,62,0.22) 0%, rgba(168,82,18,0.12) 48%, transparent 80%)',
        }}
      />
    </div>
  )
}
