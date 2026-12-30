import { useEffect } from 'react'
import { X } from 'lucide-react'
import type { GatesConfig } from '../types'

interface StageGateProps {
  targetStage: 'gallery' | 'finale' | null
  gates: GatesConfig
  quickMode: boolean
  onCancel: () => void
}

export function StageGate({ targetStage, gates, quickMode, onCancel }: StageGateProps) {
  useEffect(() => {
    if (!targetStage) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onCancel, targetStage])

  if (!targetStage) return null

  const hint = targetStage === 'gallery'
    ? (quickMode ? gates.starsQuickHint : gates.starsHint)
    : (quickMode ? gates.lanternQuickHint : gates.lanternHint)

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label={hint}
      className="safe-area-pad pointer-events-none fixed inset-0 z-30 flex flex-col items-center justify-between"
    >
      <button
        type="button"
        onClick={onCancel}
        aria-label="Stay on current scene"
        style={{
          top: 'max(1rem, env(safe-area-inset-top))',
          left: 'max(1rem, env(safe-area-inset-left))',
        }}
        className="glass-pill pointer-events-auto fixed z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-ivory/90 transition-transform duration-200 hover:border-gold/45 hover:text-gold active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>

      <div className="h-11" aria-hidden="true" />

      <div className="lux-enter mb-6 flex max-w-xs flex-col items-center text-center sm:mb-10">
        <div className="hairline-gold mb-2.5 w-20" aria-hidden="true" />
        <p className="glass-pill rounded-full px-5 py-2.5 font-serif text-sm font-normal tracking-wide text-ivory/95 sm:text-base">
          {hint}
        </p>
      </div>
    </div>
  )
}
