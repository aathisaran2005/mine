import { useEffect, useRef, useState, type MutableRefObject } from 'react'
import { Text } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import type { MemoryItem } from '../types'
import { BACK_TEXT_Z, BACK_Z, computeContainSize, FRAME_LAYOUTS, getOrientation, LABEL_Z, PHOTO_Z } from './photoFrameLayout'
import { DISPLAY_FONT, type PhotoFrameResources } from './photoFrameResources'

interface PhotoFrameProps {
  memory: MemoryItem
  index: number
  angle: number
  radius: number
  yPos: number
  isMobile: boolean
  isSelected: boolean
  hasSelection: boolean
  isFlipped: boolean
  showFrontLabel: boolean
  interactive: boolean
  didDragRef: MutableRefObject<boolean>
  resources: PhotoFrameResources
  onSelect: (id: string) => void
  onToggleFlip: () => void
}

interface LoadedPhoto {
  tex: THREE.Texture
  aspect: number
}

export function PhotoFrame({
  memory,
  angle,
  radius,
  yPos,
  isMobile,
  isSelected,
  hasSelection,
  isFlipped,
  showFrontLabel,
  interactive,
  didDragRef,
  resources,
  onSelect,
  onToggleFlip,
}: PhotoFrameProps) {
  const slotRef = useRef<THREE.Group>(null)
  const flipRef = useRef<THREE.Group>(null)
  const [photo, setPhoto] = useState<LoadedPhoto | null>(null)

  useEffect(() => {
    let active = true
    let loadedTex: THREE.Texture | null = null
    new THREE.TextureLoader().load(
      memory.image,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace
        tex.repeat.set(1, 1)
        tex.offset.set(0, 0)
        tex.needsUpdate = true
        const img = tex.image as { width?: number; height?: number } | undefined
        const aspect = img?.width && img?.height ? img.width / img.height : 1
        if (!active) return tex.dispose()
        loadedTex = tex
        setPhoto({ tex, aspect })
      },
      undefined,
      (err) => { console.error(`[PhotoFrame] Failed to load texture: ${memory.image}`, err); if (active) setPhoto(null) },
    )
    return () => { active = false; if (loadedTex) loadedTex.dispose() }
  }, [memory.image])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const slot = slotRef.current
    const flip = flipRef.current
    if (!slot || !flip) return
    const baseScale = isMobile ? 0.64 : 0.82
    const targetScale = isSelected ? (isMobile ? 1.12 : 1.18) : hasSelection ? baseScale * 0.78 : baseScale
    const targetR = radius + (isSelected ? (isMobile ? 0.55 : 0.45) : hasSelection ? -0.35 : 0)
    slot.position.x = THREE.MathUtils.damp(slot.position.x, Math.sin(angle) * targetR, 6, dt)
    slot.position.z = THREE.MathUtils.damp(slot.position.z, Math.cos(angle) * targetR, 6, dt)
    slot.position.y = THREE.MathUtils.damp(slot.position.y, yPos, 6, dt)
    slot.scale.setScalar(THREE.MathUtils.damp(slot.scale.x, targetScale, 6, dt))
    flip.rotation.y = THREE.MathUtils.damp(flip.rotation.y, isSelected && isFlipped ? Math.PI : 0, 6.5, dt)
  })

  const orientation = getOrientation(photo?.aspect ?? 0.5625)
  const layout = FRAME_LAYOUTS[orientation]
  const geom = resources.layouts[orientation]
  const [photoW, photoH] = computeContainSize(photo?.aspect ?? 0.5625, layout.innerW, layout.innerH)
  const backMaxW = layout.frameW - 0.2
  const fontProps = { font: DISPLAY_FONT, fontWeight: 400 } as const

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (!interactive || didDragRef.current) return
    if (isSelected) onToggleFlip()
    else onSelect(memory.id)
  }

  return (
    <group ref={slotRef} position={[Math.sin(angle) * radius, yPos, Math.cos(angle) * radius]} rotation={[0, angle, 0]} scale={isMobile ? 0.64 : 0.82}>
      <group
        ref={flipRef}
        onClick={handleClick}
        onPointerOver={(e) => {
          if (!interactive) return
          e.stopPropagation()
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => { document.body.style.cursor = '' }}
      >
        <mesh geometry={geom.borderGeometry} material={resources.borderMaterial} />
        <mesh geometry={geom.frameGeometry} material={resources.frameMaterial} />
        {isSelected && (
          <sprite material={resources.haloMaterial} position={[0, 0, -0.08]} scale={[layout.frameW * 1.95, layout.frameH * 1.85, 1]} />
        )}
        {photo ? (
          <mesh key={photo.tex.uuid} geometry={resources.photoGeometry} position={[0, layout.photoOffsetY, PHOTO_Z]} scale={[photoW, photoH, 1]}>
            <meshBasicMaterial map={photo.tex} toneMapped={false} side={THREE.FrontSide} />
          </mesh>
        ) : (
          <mesh geometry={resources.photoGeometry} material={resources.fallbackMaterial} position={[0, layout.photoOffsetY, PHOTO_Z]} scale={[layout.innerW, layout.innerW, 1]} />
        )}
        {showFrontLabel && (
          <group position={[0, layout.labelOffsetY, LABEL_Z]}>
            <Text {...fontProps} fontSize={orientation === 'portrait' ? 0.038 : 0.042} maxWidth={layout.frameW - 0.14} textAlign="center" anchorX="center" anchorY="middle" color="#F5F2EB" position={[0, 0, 0]}>{memory.title}</Text>
          </group>
        )}
        <mesh geometry={geom.backGeometry} material={resources.backMaterial} position={[0, 0, BACK_Z]} rotation={[0, Math.PI, 0]} />
        {isSelected && (
          <group position={[0, 0, BACK_TEXT_Z]} rotation={[0, Math.PI, 0]}>
            <Text {...fontProps} fontSize={0.048} color="#E6C27A" maxWidth={backMaxW} textAlign="center" anchorX="center" anchorY="middle" position={[0, layout.frameH * 0.16, 0]}>{memory.title}</Text>
            <Text {...fontProps} fontSize={0.036} lineHeight={1.42} color="#F5F2EB" maxWidth={backMaxW} textAlign="center" anchorX="center" anchorY="middle" position={[0, -layout.frameH * 0.05, 0]}>{memory.note}</Text>
          </group>
        )}
      </group>
    </group>
  )
}
