import { useState } from 'react'
import { RotateCcw, Sparkles, BookOpen } from 'lucide-react'
import type { LetterData } from '../types'

interface LetterCardProps {
  letter: LetterData
  year: string
  partnerName?: string
  onReplay: () => void
}

export function LetterCard({
  letter,
  year,
  partnerName,
  onReplay,
}: LetterCardProps) {
  const [minimized, setMinimized] = useState(false)

  if (minimized) {
    return (
      <div className="lux-enter pointer-events-none flex flex-col items-center gap-2.5">
        {partnerName && (
          <p className="mb-0.5 text-center font-serif text-lg font-normal tracking-wide text-gold drop-shadow-[0_2px_14px_rgba(230,194,122,0.3)] sm:text-xl">
            Happy {year}, {partnerName}
          </p>
        )}
        <p className="text-[11px] tracking-[0.16em] text-ivory/78 uppercase drop-shadow-[0_1px_8px_rgba(0,0,0,0.6)]">
          Tap the sky for fireworks · Double-tap for magic
        </p>
        <div className="glass-pill pointer-events-auto flex items-center gap-2 rounded-full p-1.5">
          <button
            type="button"
            onClick={() => setMinimized(false)}
            className="btn-champagne flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full px-5 text-xs font-normal tracking-wide focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Read Letter</span>
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="btn-ghost-glass flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full px-4 text-xs font-normal tracking-wide focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Replay</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="glass-smoked lux-enter pointer-events-auto mx-auto mb-3 w-full max-w-md rounded-3xl p-6 sm:p-7">
      <div className="hairline-gold mb-4" aria-hidden="true" />
      <div className="mb-4 text-center">
        <p className="text-[11px] font-normal tracking-[0.2em] text-gold uppercase">
          Happy New Year {year}
        </p>
        <h2 className="mt-1.5 font-serif text-2xl font-normal tracking-tight text-ivory sm:text-3xl">
          {letter.greeting}
        </h2>
      </div>

      <div
        data-letter-scroll="true"
        className="max-h-[48vh] space-y-3.5 overflow-y-auto overscroll-contain pr-2 text-sm leading-[1.75] text-ivory/90 sm:text-[15px]"
      >
        {letter.body.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
        <div className="pt-2 text-right">
          <p className="text-ivory/80">{letter.closing}</p>
          <p className="mt-1 font-serif text-lg text-gold">{letter.signature}</p>
        </div>
      </div>

      <div className="hairline-gold mt-5 mb-4" aria-hidden="true" />
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => setMinimized(true)}
          className="btn-champagne flex min-h-[46px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full px-4 text-xs font-normal tracking-wide focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>Watch Fireworks</span>
        </button>
        <button
          type="button"
          onClick={onReplay}
          className="btn-ghost-glass flex min-h-[46px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full px-4 text-xs font-normal tracking-wide focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Replay Memories</span>
        </button>
      </div>
    </div>
  )
}
