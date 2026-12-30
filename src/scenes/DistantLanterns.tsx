import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface DistantLanternsProps {
  active: boolean
  isMobile: boolean
}

interface LanternSeed {
  x: number
  y0: number
  z: number
  speed: number
  swayAmp: number
  swayFreq: number
  phase: number
  scale: number
}

const MIN_Y = -9
const MAX_Y = 12
const SPAN_Y = MAX_Y - MIN_Y

function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 78.233 + salt * 193.7) * 43758.5453123
  return x - Math.floor(x)
}

export function DistantLanterns({ active, isMobile }: DistantLanternsProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const { geometry, material, seeds } = useMemo(() => {
    const count = isMobile ? 8 : 12
    const spreadX = isMobile ? 7.5 : 14
    const geo = new THREE.CapsuleGeometry(0.18, 0.24, 4, 8)
    const mat = new THREE.MeshBasicMaterial({
      color: '#F2B872',
      transparent: true,
      opacity: 0.68,
      fog: true,
      toneMapped: false,
    })

    const list: LanternSeed[] = Array.from({ length: count }, (_, i) => ({
      x: ((i + 0.5) / count - 0.5) * 2 * spreadX + (seeded(i, 1) - 0.5) * 1.6,
      y0: seeded(i, 2) * SPAN_Y,
      z: -34 - seeded(i, 3) * 10,
      speed: 0.22 + seeded(i, 4) * 0.24,
      swayAmp: 0.25 + seeded(i, 5) * 0.35,
      swayFreq: 0.35 + seeded(i, 6) * 0.35,
      phase: seeded(i, 7) * Math.PI * 2,
      scale: 0.75 + seeded(i, 8) * 0.65,
    }))

    return { geometry: geo, material: mat, seeds: list }
  }, [isMobile])

  useEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    const warm = new THREE.Color('#F2B872')
    const gold = new THREE.Color('#E6C27A')
    seeds.forEach((_, i) => mesh.setColorAt(i, i % 2 === 0 ? warm : gold))
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    return () => {
      geometry.dispose()
      material.dispose()
    }
  }, [geometry, material, seeds])

  useFrame((state) => {
    if (!active) return
    const mesh = meshRef.current
    if (!mesh) return
    const t = state.clock.elapsedTime

    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i]
      const y = MIN_Y + ((s.y0 + t * s.speed) % SPAN_Y)
      const x = s.x + Math.sin(t * s.swayFreq + s.phase) * s.swayAmp
      dummy.position.set(x, y, s.z)
      dummy.rotation.set(0, Math.sin(t * 0.25 + s.phase) * 0.2, Math.cos(t * 0.3 + s.phase) * 0.08)
      const pulse = s.scale * (0.94 + Math.sin(t * 1.4 + s.phase) * 0.06)
      dummy.scale.set(pulse, pulse * 1.15, pulse)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  return (
    <group visible={active}>
      <instancedMesh ref={meshRef} args={[geometry, material, seeds.length]} frustumCulled={false} />
    </group>
  )
}
