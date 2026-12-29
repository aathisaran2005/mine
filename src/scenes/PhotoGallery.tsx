import { useEffect, useRef, useState, type MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { MemoryItem } from '../types'
import { MemoryRibbon } from './MemoryRibbon'
import { PhotoFrame } from './PhotoFrame'
import {
  getPhotoFrameResources,
  releasePhotoFrameResources,
  retainPhotoFrameResources,
} from './photoFrameResources'

interface PhotoGalleryProps {
  memories: MemoryItem[]
  isMobile: boolean
  isActive: boolean
  selectedId: string | null
  isFlipped: boolean
  activeIndex: number
  spiralIndexRef: MutableRefObject<number>
  velocityRef: MutableRefObject<number>
  didDragRef: MutableRefObject<boolean>
  onActiveIndexChange: (index: number) => void
  onSelect: (id: string) => void
  onToggleFlip: () => void
}

const CARDS_PER_TURN = 11
const GALLERY_Z = -11.5
const ANGLE_STEP = (Math.PI * 2) / CARDS_PER_TURN

export function PhotoGallery({
  memories,
  isMobile,
  isActive,
  selectedId,
  isFlipped,
  activeIndex,
  spiralIndexRef,
  velocityRef,
  didDragRef,
  onActiveIndexChange,
  onSelect,
  onToggleFlip,
}: PhotoGalleryProps) {
  const groupRef = useRef<THREE.Group>(null)
  const [initialActive] = useState(isActive)
  const lastReportedRef = useRef(activeIndex)
  const [resources] = useState(() => getPhotoFrameResources())

  const radius = isMobile ? 2.35 : 3.3
  const heightStep = isMobile ? 0.11 : 0.135
  const maxIndex = Math.max(memories.length - 1, 0)

  useEffect(() => {
    lastReportedRef.current = activeIndex
  }, [activeIndex])

  useEffect(() => {
    retainPhotoFrameResources()
    return () => {
      document.body.style.cursor = ''
      releasePhotoFrameResources()
    }
  }, [])

  useFrame((_, delta) => {
    const group = groupRef.current
    if (!group) return
    const dt = Math.min(delta, 0.05)

    if (isActive) {
      group.visible = true
      const nextScale = THREE.MathUtils.damp(group.scale.x, 1, 6, dt)
      group.scale.setScalar(nextScale)
    } else {
      const nextScale = THREE.MathUtils.damp(group.scale.x, 0, 7, dt)
      group.scale.setScalar(nextScale)
      if (nextScale < 0.05) {
        group.visible = false
        return
      }
    }

    if (selectedId === null && Math.abs(velocityRef.current) > 0.01) {
      spiralIndexRef.current += velocityRef.current * dt
      velocityRef.current *= Math.exp(-5.5 * dt)

      if (spiralIndexRef.current < 0) {
        spiralIndexRef.current = 0
        velocityRef.current = 0
      } else if (spiralIndexRef.current > maxIndex) {
        spiralIndexRef.current = maxIndex
        velocityRef.current = 0
      }
    }

    const rounded = Math.round(spiralIndexRef.current)
    if (rounded !== lastReportedRef.current) {
      lastReportedRef.current = rounded
      onActiveIndexChange(rounded)
    }

    const targetRotY = -spiralIndexRef.current * ANGLE_STEP
    const targetY = spiralIndexRef.current * heightStep

    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetRotY, 5.5, dt)
    group.position.y = THREE.MathUtils.damp(group.position.y, targetY, 5.5, dt)
  })

  return (
    <group
      ref={groupRef}
      position={[0, 0, GALLERY_Z]}
      visible={initialActive}
      scale={initialActive ? 1 : 0.01}
    >
      <MemoryRibbon count={memories.length} radius={radius} heightStep={heightStep} angleStep={ANGLE_STEP} isMobile={isMobile} />
      {memories.map((memory, index) => {
        const isSelected = memory.id === selectedId
        const showFrontLabel = isSelected || Math.abs(index - activeIndex) <= 3

        return (
          <PhotoFrame
            key={memory.id}
            memory={memory}
            index={index}
            angle={index * ANGLE_STEP}
            radius={radius}
            yPos={-index * heightStep}
            isMobile={isMobile}
            isSelected={isSelected}
            hasSelection={selectedId !== null}
            isFlipped={isFlipped}
            showFrontLabel={showFrontLabel}
            interactive={isActive}
            didDragRef={didDragRef}
            resources={resources}
            onSelect={onSelect}
            onToggleFlip={onToggleFlip}
          />
        )
      })}
    </group>
  )
}
