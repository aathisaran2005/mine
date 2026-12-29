import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import type { GatesConfig } from '../types'
import { LanternLaunchGate } from './LanternLaunchGate'
import { StarConstellationGate } from './StarConstellationGate'

interface StageGateProps {
  targetStage: 'gallery' | 'finale' | null
  gates: GatesConfig
  quickMode: boolean
  isMuted: boolean
  onComplete: () => void
  onCancel: () => void
}

function StageGatePanel({
  targetStage, gates, quickMode, isMuted, onComplete, onCancel,
}: Omit<StageGateProps, 'targetStage'> & { targetStage: 'gallery' | 'finale' }) {
  const [visible, setVisible] = useState(false)
  const [fadingOut, setFadingOut] = useState(false)

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setVisible(true))
    return () => window.cancelAnimationFrame(id)
  }, [])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={targetStage === 'gallery' ? gates.starsHint : gates.lanternHint}
      className={`safe-area-pad pointer-events-auto fixed inset-0 z-30 bg-[#070913]/82 backdrop-blur-md transition-opacity duration-500 ${visible && !fadingOut ? 'opacity-100' : 'opacity-0'}`}
    >
      <button
        type="button"
        onClick={onCancel}
        aria-label="Stay on current scene"
        style={{
          top: 'max(1rem, env(safe-area-inset-top))',
          left: 'max(1rem, env(safe-area-inset-left))',
        }}
        className="fixed z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-ivory backdrop-blur-md transition-colors duration-300 hover:border-gold/50 hover:text-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>

      {targetStage === 'gallery' ? (
        <StarConstellationGate
          hint={gates.starsHint}
          quickHint={gates.starsQuickHint}
          quickMode={quickMode}
          isMuted={isMuted}
          onFadeOut={() => setFadingOut(true)}
          onComplete={onComplete}
        />
      ) : (
        <LanternLaunchGate
          hint={gates.lanternHint}
          quickHint={gates.lanternQuickHint}
          quickMode={quickMode}
          isMuted={isMuted}
          onFadeOut={() => setFadingOut(true)}
          onComplete={onComplete}
        />
      )}
    </div>
  )
}

export function StageGate(props: StageGateProps) {
  if (!props.targetStage) return null
  return <StageGatePanel key={props.targetStage} {...props} targetStage={props.targetStage} />
}
