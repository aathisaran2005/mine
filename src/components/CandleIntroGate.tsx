import { useCallback, useEffect, useRef, useState } from 'react'
import { useCandleAudio } from '../hooks/useCandleAudio'
import { useMatchDrag } from '../hooks/useMatchDrag'
import type { IntroConfig } from '../types'
import { CandleBokehBackdrop } from './CandleBokehBackdrop'
import { CandleGraphic, type CandleHeight } from './CandleGraphic'
import { MatchstickVisual } from './MatchstickVisual'

interface CandleIntroGateProps {
  intro?: IntroConfig
  isMuted: boolean
  onComplete: () => void
}

const CANDLE_SLOTS: { left: string; bottom: string; height: CandleHeight; widthScale: number; meltTilt: number }[] = [
  { left: 'calc(50% - min(26vw, 138px))', bottom: '158px', height: 'medium', widthScale: 0.96, meltTilt: -2 },
  { left: '50%', bottom: '172px', height: 'tall', widthScale: 1.08, meltTilt: 1 },
  { left: 'calc(50% + min(26vw, 138px))', bottom: '148px', height: 'short', widthScale: 0.98, meltTilt: 2.5 },
]

const DEFAULT_INTRO: IntroConfig = {
  strikeHint: 'Strike the match',
  lightHint: 'Light the 3 candles',
  candleLabels: ['2026', 'Memories', 'Us'],
}

export function CandleIntroGate({ intro = DEFAULT_INTRO, isMuted, onComplete }: CandleIntroGateProps) {
  const [revealing, setRevealing] = useState(false)
  const sectionRef = useRef<HTMLElement | null>(null)
  const timerRef = useRef<number | null>(null)
  const { playStrike, playIgnite, playReveal } = useCandleAudio(isMuted)

  const handleAllLit = useCallback(() => {
    playReveal()
    setRevealing(true)
    timerRef.current = window.setTimeout(onComplete, 1250)
  }, [onComplete, playReveal])

  useEffect(() => () => { if (timerRef.current !== null) window.clearTimeout(timerRef.current) }, [])

  const {
    isLit, isDragging, sparking, litCandles, pos,
    strikerRef, wickRefs, igniteMatch, handlePointerDown, handlePointerMove, handlePointerUp,
  } = useMatchDrag({ onStrike: playStrike, onIgniteCandle: playIgnite, onAllLit: handleAllLit })

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    el.style.setProperty('--mx', `${pos.x}px`)
    el.style.setProperty('--my', `${pos.y}px`)
  }, [pos.x, pos.y])

  const litCount = litCandles.filter(Boolean).length

  return (
    <section
      ref={sectionRef}
      aria-label="Candle lighting ritual"
      className="safe-area-pad relative h-full w-full overflow-hidden bg-[#040201] select-none"
      style={{ backgroundImage: 'linear-gradient(180deg, #040201 0%, #060302 64%, #0C0502 100%)' }}
    >
      {/* Dense sweeping golden bokeh + receding midground candles */}
      <CandleBokehBackdrop litCount={litCount} />

      {/* 3 interactive hero pillar candles */}
      {CANDLE_SLOTS.map((slot, i) => (
        <div
          key={intro.candleLabels[i] ?? i}
          style={{ left: slot.left, bottom: slot.bottom }}
          className={`pointer-events-none fixed -translate-x-1/2 ${litCandles[i] ? 'z-25' : 'z-10'}`}
        >
          <CandleGraphic
            label={intro.candleLabels[i] ?? DEFAULT_INTRO.candleLabels[i]}
            isLit={litCandles[i]}
            height={slot.height}
            widthScale={slot.widthScale}
            meltTilt={slot.meltTilt}
            wickRef={wickRefs[i]}
          />
        </div>
      ))}

      {/* Smooth layered radial darkness veil driven by --mx/--my */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 transition-opacity duration-1000"
        style={{
          opacity: revealing || litCount === 3 ? 0.08 : litCount > 0 ? 0.52 : isLit ? 0.86 : 0.78,
          background: isLit
            ? 'radial-gradient(circle 240px at var(--mx, 50%) var(--my, 82%), rgba(255,180,75,0.16) 0%, rgba(36,18,6,0.56) 46%, rgba(4,2,1,0.95) 84%)'
            : 'radial-gradient(ellipse 80% 60% at 50% 62%, rgba(26,14,6,0.22) 0%, rgba(4,2,1,0.92) 78%)',
        }}
      />

      {/* Slim textured matchbox striker strip */}
      <div className="fixed inset-x-0 bottom-20 z-30 flex flex-col items-center">
        <div
          ref={strikerRef}
          onClick={() => !isLit && igniteMatch()}
          role="button"
          tabIndex={0}
          aria-label="Match striker strip"
          onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !isLit) igniteMatch() }}
          className="flex h-11 w-40 cursor-pointer items-center justify-center rounded-sm border border-gold/25 bg-[#130b06]/90 shadow-[0_6px_20px_rgba(0,0,0,0.75)]"
        >
          <div className="h-3.5 w-32 rounded-[2px] border border-gold/20 bg-[repeating-linear-gradient(125deg,rgba(155,98,42,0.4)_0_2px,rgba(24,14,6,0.92)_2px_5px)]" />
        </div>
      </div>

      <MatchstickVisual
        isLit={isLit}
        isDragging={isDragging}
        sparking={sparking}
        x={pos.x}
        y={pos.y}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      />

      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex flex-col items-center gap-1 text-center">
        <p className="font-serif text-xs font-normal tracking-[0.18em] text-ivory/80 uppercase transition-opacity duration-700">
          {isLit ? intro.lightHint : intro.strikeHint}
        </p>
        <p className="font-serif text-[11px] font-normal tracking-[0.2em] text-gold/75">{litCount} / 3</p>
      </div>

      <div aria-hidden="true" className={`pointer-events-none fixed inset-0 z-35 bg-radial from-gold/25 via-gold/10 to-midnight transition-opacity duration-1000 ${revealing ? 'opacity-100' : 'opacity-0'}`} />
    </section>
  )
}
