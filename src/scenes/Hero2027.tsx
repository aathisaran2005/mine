import { useEffect, useMemo, useRef, useState } from 'react'
import { Float, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { DISPLAY_FONT } from './photoFrameResources'

interface Hero2027Props {
  year: string
  isMobile: boolean
  isActive: boolean
}

function createGlowTexture(): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  if (ctx) {
    const center = size / 2
    const gradient = ctx.createRadialGradient(center, center, 6, center, center, center)
    gradient.addColorStop(0, 'rgba(230, 194, 122, 0.36)')
    gradient.addColorStop(0.42, 'rgba(230, 194, 122, 0.14)')
    gradient.addColorStop(1, 'rgba(7, 9, 19, 0)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

export function Hero2027({ year, isMobile, isActive }: Hero2027Props) {
  const groupRef = useRef<THREE.Group>(null)
  const glowMatRef = useRef<THREE.SpriteMaterial>(null)
  const textMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const [initialActive] = useState(isActive)

  const glowTexture = useMemo(() => createGlowTexture(), [])

  useEffect(() => {
    return () => {
      glowTexture.dispose()
    }
  }, [glowTexture])

  useFrame((state, delta) => {
    const group = groupRef.current
    if (!group) return
    const dt = Math.min(delta, 0.05)

    if (isActive) {
      group.visible = true
      group.scale.setScalar(THREE.MathUtils.damp(group.scale.x, 1, 5.5, dt))
      if (glowMatRef.current) {
        glowMatRef.current.opacity = THREE.MathUtils.damp(glowMatRef.current.opacity, 0.7, 5.5, dt)
      }
      if (textMatRef.current) {
        textMatRef.current.opacity = THREE.MathUtils.damp(textMatRef.current.opacity, 1, 5.5, dt)
      }
    } else {
      const nextScale = THREE.MathUtils.damp(group.scale.x, 0, 6.5, dt)
      group.scale.setScalar(nextScale)
      if (glowMatRef.current) {
        glowMatRef.current.opacity = THREE.MathUtils.damp(glowMatRef.current.opacity, 0, 6.5, dt)
      }
      if (textMatRef.current) {
        textMatRef.current.opacity = THREE.MathUtils.damp(textMatRef.current.opacity, 0, 6.5, dt)
      }
      if (nextScale < 0.05) {
        group.visible = false
        return
      }
    }

    const targetRotY = state.pointer.x * 0.18
    const targetRotX = -state.pointer.y * 0.12
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetRotY, 4, dt)
    group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetRotX, 4, dt)
  })

  return (
    <group
      ref={groupRef}
      position={[0, isMobile ? 1.1 : 1.15, 0]}
      visible={initialActive}
      scale={initialActive ? 1 : 0.01}
    >
      <Float speed={1.2} rotationIntensity={0.06} floatIntensity={0.28}>
        <sprite
          position={[0, 0, -0.45]}
          scale={isMobile ? [5.8, 3.3, 1] : [8.4, 4.4, 1]}
        >
          <spriteMaterial
            ref={glowMatRef}
            map={glowTexture}
            transparent
            opacity={initialActive ? 0.7 : 0}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
        <Text
          font={DISPLAY_FONT}
          fontWeight={400}
          fontSize={isMobile ? 0.96 : 1.52}
          letterSpacing={0.04}
          anchorX="center"
          anchorY="middle"
        >
          {year}
          <meshStandardMaterial
            ref={textMatRef}
            color="#E6C27A"
            emissive="#E6C27A"
            emissiveIntensity={0.35}
            roughness={0.35}
            metalness={0.45}
            transparent
            opacity={initialActive ? 1 : 0}
          />
        </Text>
      </Float>
    </group>
  )
}
