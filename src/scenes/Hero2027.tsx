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
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const c = size / 2
    const g = ctx.createRadialGradient(c, c, 6, c, c, c)
    g.addColorStop(0, 'rgba(240, 206, 138, 0.38)')
    g.addColorStop(0.42, 'rgba(216, 155, 132, 0.14)')
    g.addColorStop(1, 'rgba(7, 9, 19, 0)')
    ctx.fillStyle = g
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
  const sweepLightRef = useRef<THREE.PointLight>(null)
  const reducedMotionRef = useRef(false)
  const [initialActive] = useState(isActive)
  const glowTexture = useMemo(() => createGlowTexture(), [])

  useEffect(() => {
    reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    return () => { glowTexture.dispose() }
  }, [glowTexture])

  useFrame((state, delta) => {
    const group = groupRef.current
    if (!group) return
    const dt = Math.min(delta, 0.05)

    if (isActive) {
      group.visible = true
      group.scale.setScalar(THREE.MathUtils.damp(group.scale.x, 1, 5.5, dt))
      if (glowMatRef.current) glowMatRef.current.opacity = THREE.MathUtils.damp(glowMatRef.current.opacity, 0.72, 5.5, dt)
      if (textMatRef.current) textMatRef.current.opacity = THREE.MathUtils.damp(textMatRef.current.opacity, 1, 5.5, dt)
    } else {
      const nextScale = THREE.MathUtils.damp(group.scale.x, 0, 6.5, dt)
      group.scale.setScalar(nextScale)
      if (glowMatRef.current) glowMatRef.current.opacity = THREE.MathUtils.damp(glowMatRef.current.opacity, 0, 6.5, dt)
      if (textMatRef.current) textMatRef.current.opacity = THREE.MathUtils.damp(textMatRef.current.opacity, 0, 6.5, dt)
      if (nextScale < 0.05) { group.visible = false; return }
    }

    if (sweepLightRef.current) {
      const sx = reducedMotionRef.current ? 0.6 : Math.sin(state.clock.elapsedTime * 0.55) * (isMobile ? 2.1 : 3.2)
      sweepLightRef.current.position.x = sx
    }

    const targetRotY = state.pointer.x * 0.16
    const targetRotX = -state.pointer.y * 0.1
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
      <pointLight ref={sweepLightRef} position={[0.6, 0.55, 2.2]} intensity={3.2} distance={8} color="#fff1d2" />
      <Float speed={1.15} rotationIntensity={0.05} floatIntensity={0.24}>
        <sprite position={[0, 0, -0.45]} scale={isMobile ? [6.2, 3.5, 1] : [8.8, 4.6, 1]}>
          <spriteMaterial
            ref={glowMatRef}
            map={glowTexture}
            transparent
            opacity={initialActive ? 0.72 : 0}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
        <Text
          font={DISPLAY_FONT}
          fontWeight={400}
          fontSize={isMobile ? 0.96 : 1.52}
          letterSpacing={0.045}
          outlineWidth={0.012}
          outlineColor="#4f3714"
          outlineOpacity={0.75}
          anchorX="center"
          anchorY="middle"
        >
          {year}
          <meshStandardMaterial
            ref={textMatRef}
            color="#e9c885"
            emissive="#9e7632"
            emissiveIntensity={0.3}
            roughness={0.24}
            metalness={0.82}
            transparent
            opacity={initialActive ? 1 : 0}
          />
        </Text>
      </Float>
    </group>
  )
}
