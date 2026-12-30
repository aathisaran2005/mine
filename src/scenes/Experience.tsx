import type { MutableRefObject } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useIsMobile } from '../hooks/useIsMobile'
import type { MemoryItem, SceneStage } from '../types'
import { CometShower } from './CometShower'
import { DistantLanterns } from './DistantLanterns'
import { FireworksScene } from './FireworksScene'
import { Hero2027 } from './Hero2027'
import { LanternGate3D } from './LanternGate3D'
import { MidnightSky } from './MidnightSky'
import { PhotoGallery } from './PhotoGallery'
import { StarGate3D } from './StarGate3D'

interface ExperienceProps {
  stage: SceneStage
  pendingGate: 'gallery' | 'finale' | null
  gateQuickMode: boolean
  onGateComplete: () => void
  year: string
  memories: MemoryItem[]
  isMuted: boolean
  selectedId: string | null
  isFlipped: boolean
  activeIndex: number
  spiralIndexRef: MutableRefObject<number>
  velocityRef: MutableRefObject<number>
  didDragRef: MutableRefObject<boolean>
  onActiveIndexChange: (index: number) => void
  onSelectMemory: (id: string) => void
  onToggleFlip: () => void
}

const STAGE_CAMERA_TARGETS: Record<SceneStage, { y: number; z: number }> = {
  hero: { y: 0.1, z: 7 },
  gallery: { y: 0, z: -6 },
  finale: { y: 0.35, z: -18 },
}

function CameraRig({ stage, gateActive }: { stage: SceneStage; gateActive: boolean }) {
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const target = STAGE_CAMERA_TARGETS[stage]
    const px = gateActive ? 0 : (stage === 'gallery' ? 0.12 : 0.34)
    const py = gateActive ? 0 : (stage === 'gallery' ? 0.08 : 0.18)
    const targetX = state.pointer.x * px
    const targetY = target.y + state.pointer.y * py
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, targetX, 2.4, dt)
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, targetY, 2.8, dt)
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, target.z, 3.2, dt)
  })

  return null
}

export function Experience({
  stage,
  pendingGate,
  gateQuickMode,
  onGateComplete,
  year,
  memories,
  isMuted,
  selectedId,
  isFlipped,
  activeIndex,
  spiralIndexRef,
  velocityRef,
  didDragRef,
  onActiveIndexChange,
  onSelectMemory,
  onToggleFlip,
}: ExperienceProps) {
  const isMobile = useIsMobile()
  const camTarget = STAGE_CAMERA_TARGETS[stage]
  const gateZ = camTarget.z - 5.2

  return (
    <div
      className="fixed inset-0 z-0 h-full w-full bg-midnight"
      style={{ touchAction: pendingGate ? 'none' : 'auto' }}
    >
      <Canvas
        dpr={[1, 1.5]}
        shadows={false}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        camera={{ position: [0, 0.1, 7], fov: 45 }}
      >
        <CameraRig stage={stage} gateActive={pendingGate !== null} />
        <MidnightSky isMobile={isMobile} />
        <CometShower isActive={stage === 'hero' && pendingGate === null} isMobile={isMobile} />
        <Hero2027 year={year} isMobile={isMobile} isActive={stage === 'hero' && pendingGate === null} />
        <PhotoGallery
          memories={memories}
          isMobile={isMobile}
          isActive={stage === 'gallery' && pendingGate === null}
          selectedId={selectedId}
          isFlipped={isFlipped}
          activeIndex={activeIndex}
          spiralIndexRef={spiralIndexRef}
          velocityRef={velocityRef}
          didDragRef={didDragRef}
          onActiveIndexChange={onActiveIndexChange}
          onSelect={onSelectMemory}
          onToggleFlip={onToggleFlip}
        />
        <DistantLanterns active={stage === 'finale' && pendingGate === null} isMobile={isMobile} />
        <FireworksScene active={stage === 'finale' && pendingGate === null} isMobile={isMobile} isMuted={isMuted} />
        <StarGate3D
          active={pendingGate === 'gallery'}
          positionY={camTarget.y}
          positionZ={gateZ}
          quickMode={gateQuickMode}
          isMuted={isMuted}
          onComplete={onGateComplete}
        />
        <LanternGate3D
          active={pendingGate === 'finale'}
          positionY={camTarget.y}
          positionZ={gateZ}
          quickMode={gateQuickMode}
          isMuted={isMuted}
          onComplete={onGateComplete}
        />
      </Canvas>
    </div>
  )
}
