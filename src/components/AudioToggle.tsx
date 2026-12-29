import { Volume2, VolumeX } from 'lucide-react'

interface AudioToggleProps {
  isMuted: boolean
  onToggle: () => void
}

export function AudioToggle({ isMuted, onToggle }: AudioToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isMuted ? 'Unmute background music' : 'Mute background music'}
      aria-pressed={isMuted}
      style={{
        top: 'max(1rem, env(safe-area-inset-top))',
        right: 'max(1rem, env(safe-area-inset-right))',
      }}
      className="fixed z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-ivory backdrop-blur-md transition-all duration-300 hover:border-gold/50 hover:text-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
    >
      {isMuted ? (
        <VolumeX className="h-5 w-5" aria-hidden="true" />
      ) : (
        <Volume2 className="h-5 w-5" aria-hidden="true" />
      )}
    </button>
  )
}
