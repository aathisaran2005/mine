import { ChevronLeft, ChevronRight, RotateCw, X } from 'lucide-react'

interface GalleryControlsProps {
  activeIndex: number
  total: number
  isFocused: boolean
  isFlipped: boolean
  onStep: (dir: -1 | 1) => void
  onToggleFlip: () => void
  onClose: () => void
}

function formatCounter(index: number, total: number): string {
  const current = String(index + 1).padStart(2, '0')
  const max = String(total).padStart(2, '0')
  return `${current} / ${max}`
}

export function GalleryControls({
  activeIndex,
  total,
  isFocused,
  isFlipped,
  onStep,
  onToggleFlip,
  onClose,
}: GalleryControlsProps) {
  if (isFocused) {
    return (
      <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-gold/30 bg-white/[0.08] p-1.5 shadow-2xl backdrop-blur-md transition-opacity duration-500">
        <button
          type="button"
          onClick={() => onStep(-1)}
          aria-label="Previous memory"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-ivory/85 transition-colors duration-300 hover:bg-white/10 hover:text-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onToggleFlip}
          className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-gold/50 bg-gold/90 px-4 text-xs font-normal tracking-wide text-midnight transition-colors duration-300 hover:bg-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
        >
          <RotateCw className="h-4 w-4" aria-hidden="true" />
          <span>{isFlipped ? 'Show Photo' : 'Flip Note'}</span>
        </button>

        <button
          type="button"
          onClick={() => onStep(1)}
          aria-label="Next memory"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-ivory/85 transition-colors duration-300 hover:bg-white/10 hover:text-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close memory"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-ivory/85 transition-colors duration-300 hover:border-gold/40 hover:text-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    )
  }

  return (
    <div className="pointer-events-auto flex items-center gap-3">
      <button
        type="button"
        onClick={() => onStep(-1)}
        aria-label="Previous memory"
        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-ivory backdrop-blur-md transition-colors duration-300 hover:border-gold/50 hover:text-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
      >
        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
      </button>

      <div className="min-w-[148px] text-center">
        <p className="font-serif text-sm tracking-[0.18em] text-gold tabular-nums">
          {formatCounter(activeIndex, total)}
        </p>
        <p className="mt-0.5 text-[11px] tracking-wide text-ivory/70">
          Drag to spin • Tap a memory
        </p>
      </div>

      <button
        type="button"
        onClick={() => onStep(1)}
        aria-label="Next memory"
        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-ivory backdrop-blur-md transition-colors duration-300 hover:border-gold/50 hover:text-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
      >
        <ChevronRight className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  )
}
