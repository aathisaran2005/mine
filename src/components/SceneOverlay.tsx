import { useStageNavigation } from '../hooks/useStageNavigation'
import type { LetterData, MemoriesMeta, SceneStage } from '../types'
import { GalleryControls } from './GalleryControls'
import { LetterCard } from './LetterCard'

interface SceneOverlayProps {
  stage: SceneStage
  gateActive?: boolean
  onStageChange: (stage: SceneStage) => void
  meta: MemoriesMeta
  letter: LetterData
  totalMemories: number
  activeIndex: number
  isMemoryFocused: boolean
  isFlipped: boolean
  onStepMemory: (dir: -1 | 1) => void
  onToggleFlip: () => void
  onCloseMemory: () => void
}

const STAGES: { id: SceneStage; label: string }[] = [
  { id: 'hero', label: 'Intro' },
  { id: 'gallery', label: 'Memories' },
  { id: 'finale', label: '2027 Wish' },
]

export function SceneOverlay({
  stage, gateActive = false, onStageChange, meta, letter, totalMemories, activeIndex,
  isMemoryFocused, isFlipped, onStepMemory, onToggleFlip, onCloseMemory,
}: SceneOverlayProps) {
  useStageNavigation(stage, isMemoryFocused || gateActive, onStageChange)

  const isHero = stage === 'hero'
  const heroTitle = meta.partnerName ? `For ${meta.partnerName}` : meta.heroTitle
  const heroSubtitle = meta.heroNote || meta.heroSubtitle

  return (
    <div className="safe-area-pad pointer-events-none fixed inset-0 z-20 flex flex-col justify-between">
      <div className="h-11" aria-hidden="true" />

      {isHero && (
        <div className="safe-area-pad pointer-events-none fixed inset-0 flex flex-col items-center justify-end pb-24 sm:pb-28 md:pb-32">
          <div className="mx-auto flex max-w-md flex-col items-center text-center transition-all duration-700">
            <h1 className="font-serif text-3xl font-normal tracking-tight text-ivory sm:text-4xl">{heroTitle}</h1>
            <p className="mt-2.5 text-sm leading-relaxed text-ivory/80 sm:text-base">{heroSubtitle}</p>
            <button
              type="button"
              onClick={() => onStageChange('gallery')}
              className="pointer-events-auto mt-6 min-h-[44px] cursor-pointer rounded-full border border-gold/50 bg-gold/90 px-6 py-2.5 text-sm font-normal tracking-wide text-midnight transition-colors duration-300 hover:bg-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
            >
              Explore our memories
            </button>
          </div>
        </div>
      )}

      <div className="mt-auto flex flex-col items-center gap-3">
        {stage === 'gallery' && (
          <GalleryControls
            activeIndex={activeIndex}
            total={totalMemories}
            isFocused={isMemoryFocused}
            isFlipped={isFlipped}
            onStep={onStepMemory}
            onToggleFlip={onToggleFlip}
            onClose={onCloseMemory}
          />
        )}
        {stage === 'finale' && (
          <LetterCard
            letter={letter}
            year={meta.year}
            partnerName={meta.partnerName}
            onReplay={() => onStageChange('hero')}
          />
        )}
        <nav
          aria-label="Scene stages"
          className={`flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.06] p-1 backdrop-blur-md transition-opacity duration-500 ${isMemoryFocused ? 'pointer-events-none opacity-0' : 'pointer-events-auto opacity-100'}`}
        >
          {STAGES.map((item) => {
            const active = item.id === stage
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'step' : undefined}
                onClick={() => onStageChange(item.id)}
                className={`min-h-[44px] cursor-pointer rounded-full px-4 text-xs font-normal tracking-wide transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 ${active ? 'bg-gold/90 text-midnight' : 'text-ivory/80 hover:text-ivory'}`}
              >
                {item.label}
              </button>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
