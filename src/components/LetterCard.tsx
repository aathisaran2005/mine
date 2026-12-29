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
      <div className="pointer-events-none flex flex-col items-center gap-2 transition-opacity duration-700">
        {partnerName && (
          <p className="mb-1 text-center font-serif text-lg font-normal tracking-wide text-gold/95 sm:text-xl">
            Happy {year}, {partnerName}
          </p>
        )}
        <p className="text-[11px] tracking-[0.18em] text-ivory/75 uppercase">
          Tap the sky for fireworks · Double-tap for magic
        </p>
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMinimized(false)}
            className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-gold/45 bg-white/[0.08] px-5 text-xs font-normal tracking-wide text-gold backdrop-blur-md transition-colors duration-300 hover:bg-white/[0.14] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Read Letter</span>
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 text-xs font-normal tracking-wide text-ivory/85 backdrop-blur-md transition-colors duration-300 hover:border-gold/40 hover:text-ivory focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Replay</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="pointer-events-auto mx-auto mb-3 w-full max-w-md rounded-2xl border border-gold/30 bg-white/[0.06] p-6 shadow-2xl backdrop-blur-md transition-all duration-700 sm:p-7">
      <div className="mb-4 text-center">
        <p className="text-[11px] font-normal tracking-[0.16em] text-gold uppercase">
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

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 border-t border-white/10 pt-4">
        <button
          type="button"
          onClick={() => setMinimized(true)}
          className="flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-gold/50 bg-gold/90 px-4 text-xs font-normal tracking-wide text-midnight transition-colors duration-300 hover:bg-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>Watch Fireworks</span>
        </button>
        <button
          type="button"
          onClick={onReplay}
          className="flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 text-xs font-normal tracking-wide text-ivory/90 transition-colors duration-300 hover:border-gold/45 hover:text-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Replay Memories</span>
        </button>
      </div>
    </div>
  )
}
