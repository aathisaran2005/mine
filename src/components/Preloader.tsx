import { useProgress } from '@react-three/drei'

export function Preloader() {
  const { active, progress, total } = useProgress()
  const isDone = !active
  const displayPercent = total === 0 && isDone ? 100 : Math.min(100, Math.round(progress))

  return (
    <div
      aria-hidden={isDone}
      className={`safe-area-pad fixed inset-0 z-30 flex items-center justify-center bg-midnight transition-opacity duration-700 ${
        isDone ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="w-full max-w-xs text-center">
        <p className="mb-4 font-serif text-lg text-ivory/90">
          Loading our 2026 memories...
        </p>
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gold transition-all duration-300 ease-out"
            style={{ width: `${displayPercent}%` }}
          />
        </div>
        <p className="mt-3 text-xs tracking-[0.2em] text-gold/85 tabular-nums">
          {displayPercent}%
        </p>
      </div>
    </div>
  )
}
