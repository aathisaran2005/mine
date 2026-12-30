import { Suspense, useCallback, useState } from 'react'
import { AudioToggle } from './components/AudioToggle'
import { CandleIntroGate } from './components/CandleIntroGate'
import { PasscodeGate } from './components/PasscodeGate'
import { Preloader } from './components/Preloader'
import { SceneOverlay } from './components/SceneOverlay'
import { StageGate } from './components/StageGate'
import { StardustTrail } from './components/StardustTrail'
import rawData from './data/memories.json'
import { useBgAudio } from './hooks/useBgAudio'
import { useGalleryControls } from './hooks/useGalleryControls'
import { useStageGate } from './hooks/useStageGate'
import { Experience } from './scenes/Experience'
import type { MemoriesData, SceneStage } from './types'

const data = rawData as MemoriesData

function App() {
  const [introDone, setIntroDone] = useState(false)
  const [unlocked, setUnlocked] = useState(false)
  const [stage, setStage] = useState<SceneStage>('hero')
  const { primeAudio, cancelAudio, startAudio, isMuted, toggleMute } = useBgAudio(data.audio)
  const gallery = useGalleryControls(data.memories, stage)

  const { closeMemory } = gallery

  const handleStageChange = useCallback((next: SceneStage) => {
    if (next !== 'gallery') closeMemory()
    setStage(next)
  }, [closeMemory])

  const gate = useStageGate(stage, handleStageChange)

  if (!introDone) {
    return (
      <>
        <CandleIntroGate
          intro={data.intro}
          isMuted={isMuted}
          onComplete={() => setIntroDone(true)}
        />
        <AudioToggle isMuted={isMuted} onToggle={toggleMute} />
      </>
    )
  }

  if (!unlocked) {
    return (
      <>
        <PasscodeGate
          meta={data.meta}
          onPrimeAudio={primeAudio}
          onCancelAudio={cancelAudio}
          onStartAudio={startAudio}
          onUnlock={() => setUnlocked(true)}
        />
        <AudioToggle isMuted={isMuted} onToggle={toggleMute} />
      </>
    )
  }

  return (
    <main className="relative h-full w-full overflow-hidden bg-midnight transition-opacity duration-700">
      <Suspense fallback={null}>
        <Experience
          stage={stage}
          pendingGate={gate.pendingStage}
          gateQuickMode={gate.isQuickMode}
          onGateComplete={gate.completeGate}
          year={data.meta.year}
          memories={data.memories}
          isMuted={isMuted}
          selectedId={gallery.selectedId}
          isFlipped={gallery.isFlipped}
          activeIndex={gallery.activeIndex}
          spiralIndexRef={gallery.spiralIndexRef}
          velocityRef={gallery.velocityRef}
          didDragRef={gallery.didDragRef}
          onActiveIndexChange={gallery.setActiveIndex}
          onSelectMemory={gallery.selectMemory}
          onToggleFlip={gallery.toggleFlip}
        />
      </Suspense>
      <SceneOverlay
        stage={stage}
        gateActive={gate.pendingStage !== null}
        onStageChange={gate.requestStage}
        meta={data.meta}
        letter={data.letter}
        totalMemories={data.memories.length}
        activeIndex={gallery.activeIndex}
        isMemoryFocused={gallery.selectedId !== null}
        isFlipped={gallery.isFlipped}
        onStepMemory={gallery.stepMemory}
        onToggleFlip={gallery.toggleFlip}
        onCloseMemory={gallery.closeMemory}
      />
      {data.gates && (
        <StageGate
          targetStage={gate.pendingStage}
          gates={data.gates}
          quickMode={gate.isQuickMode}
          onCancel={gate.cancelGate}
        />
      )}
      <StardustTrail />
      <AudioToggle isMuted={isMuted} onToggle={toggleMute} />
      <Preloader />
    </main>
  )
}

export default App
