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
      <div className="glass-pill lux-enter pointer-events-auto flex items-center gap-1.5 rounded-full p-1.5">
        <button
          type="button"
          onClick={() => onStep(-1)}
          aria-label="Previous memory"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-ivory/85 transition-colors duration-200 hover:bg-white/10 hover:text-gold active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onToggleFlip}
          className="btn-champagne flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full px-4 text-xs font-normal tracking-wide focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
        >
          <RotateCw className="h-4 w-4" aria-hidden="true" />
          <span>{isFlipped ? 'Show Photo' : 'Flip Note'}</span>
        </button>

        <button
          type="button"
          onClick={() => onStep(1)}
          aria-label="Next memory"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-ivory/85 transition-colors duration-200 hover:bg-white/10 hover:text-gold active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close memory"
          className="btn-ghost-glass flex h-11 w-11 cursor-pointer items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    )
  }

  return (
    <div className="pointer-events-auto flex items-center gap-2.5">
      <button
        type="button"
        onClick={() => onStep(-1)}
        aria-label="Previous memory"
        className="glass-pill flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-ivory/90 transition-transform duration-200 hover:border-gold/45 hover:text-gold active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
      >
        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
      </button>

      <div className="glass-pill min-w-[154px] rounded-full px-4 py-1.5 text-center">
        <p className="font-serif text-sm tracking-[0.18em] text-gold tabular-nums">
          {formatCounter(activeIndex, total)}
        </p>
        <p className="text-[11px] tracking-wide text-ivory/72">
          Drag to spin · Tap a memory
        </p>
      </div>

      <button
        type="button"
        onClick={() => onStep(1)}
        aria-label="Next memory"
        className="glass-pill flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-ivory/90 transition-transform duration-200 hover:border-gold/45 hover:text-gold active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
      >
        <ChevronRight className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  )
}
