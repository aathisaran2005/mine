import { useProgress } from '@react-three/drei'

export function Preloader() {
  const { active, progress, total } = useProgress()
  const isDone = !active
  const displayPercent = total === 0 && isDone ? 100 : Math.min(100, Math.round(progress))

  return (
    <div
      aria-hidden={isDone}
      className={`safe-area-pad fixed inset-0 z-30 flex items-center justify-center bg-[radial-gradient(circle_at_center,rgba(24,28,50,0.92),#070913_72%)] transition-opacity duration-700 ${
        isDone ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="glass-smoked w-full max-w-xs rounded-2xl px-6 py-7 text-center">
        <div className="hairline-gold mb-5" aria-hidden="true" />
        <p className="mb-4 font-serif text-lg font-normal text-ivory/95">
          Loading our 2026 memories
        </p>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10 shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#c9994a] via-gold to-[#f5e6c4] transition-[width] duration-300 ease-out"
            style={{ width: `${displayPercent}%` }}
          />
        </div>
        <p className="mt-3.5 text-xs tracking-[0.2em] text-gold/90 tabular-nums">
          {displayPercent}%
        </p>
      </div>
    </div>
  )
}
