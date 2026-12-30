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

  if (gateActive) return null

  const isHero = stage === 'hero'
  const heroTitle = meta.partnerName ? `For ${meta.partnerName}` : meta.heroTitle
  const heroSubtitle = meta.heroNote || meta.heroSubtitle

  return (
    <div
      className={`safe-area-pad pointer-events-none fixed inset-0 z-20 flex flex-col justify-between ${
        isHero ? 'bg-[radial-gradient(ellipse_at_50%_92%,rgba(7,9,19,0.68),transparent_56%)]' : ''
      }`}
    >
      <div className="h-11 shrink-0" aria-hidden="true" />

      <div className="mt-auto flex w-full flex-col items-center gap-3.5 sm:gap-4">
        {isHero && (
          <div className="lux-enter mx-auto mb-3 flex max-w-md flex-col items-center text-center sm:mb-5">
            <div className="hairline-gold mb-3 w-20" aria-hidden="true" />
            <h1 className="font-serif text-3xl font-normal tracking-tight text-ivory drop-shadow-[0_4px_20px_rgba(0,0,0,0.65)] sm:text-4xl">
              {heroTitle}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-ivory/82 drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)] sm:text-base">
              {heroSubtitle}
            </p>
            <button
              type="button"
              onClick={() => onStageChange('gallery')}
              className="btn-champagne pointer-events-auto mt-5 min-h-[46px] cursor-pointer rounded-full px-7 py-2.5 text-sm font-normal tracking-wide focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
            >
              Explore our memories
            </button>
          </div>
        )}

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
          className={`glass-pill flex max-w-full items-center gap-1 rounded-full p-1.5 transition-opacity duration-500 ${
            isMemoryFocused ? 'pointer-events-none opacity-0' : 'pointer-events-auto opacity-100'
          }`}
        >
          {STAGES.map((item) => {
            const active = item.id === stage
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'step' : undefined}
                onClick={() => onStageChange(item.id)}
                className={`min-h-[44px] cursor-pointer whitespace-nowrap rounded-full px-3.5 text-xs font-normal tracking-wide transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 sm:px-4 ${
                  active ? 'btn-champagne' : 'text-ivory/78 hover:text-ivory'
                }`}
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
