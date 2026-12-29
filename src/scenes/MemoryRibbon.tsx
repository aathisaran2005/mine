import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface MemoryRibbonProps {
  count: number
  radius: number
  heightStep: number
  angleStep: number
  isMobile: boolean
}

function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453123
  return x - Math.floor(x)
}

function createDustTexture(): THREE.CanvasTexture {
  const size = 32
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const c = size / 2
    const g = ctx.createRadialGradient(c, c, 0, c, c, c)
    g.addColorStop(0, 'rgba(245,242,235,1)'); g.addColorStop(0.4, 'rgba(230,194,122,0.7)'); g.addColorStop(1, 'rgba(230,194,122,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, size, size)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

export function MemoryRibbon({ count, radius, heightStep, angleStep, isMobile }: MemoryRibbonProps) {
  const dustRef = useRef<THREE.Points>(null)

  const resources = useMemo(() => {
    const curvePoints: THREE.Vector3[] = []
    const ribbonRadius = radius * 0.92
    const steps = Math.max(count * 3, 24)
    const maxIndex = Math.max(count - 1, 1)

    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * maxIndex
      const angle = t * angleStep
      const wave = Math.sin(t * 1.15) * 0.08
      curvePoints.push(
        new THREE.Vector3(
          Math.sin(angle) * (ribbonRadius + wave),
          -t * heightStep - 0.14 + Math.cos(t * 0.9) * 0.05,
          Math.cos(angle) * (ribbonRadius + wave),
        ),
      )
    }

    const curve = new THREE.CatmullRomCurve3(curvePoints)
    const tubeGeo = new THREE.TubeGeometry(curve, isMobile ? 120 : 180, isMobile ? 0.012 : 0.014, 6, false)
    const tubeMat = new THREE.MeshBasicMaterial({
      color: '#E6C27A',
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    })

    const dustCount = isMobile ? 80 : 140
    const positions = new Float32Array(dustCount * 3)
    const totalHeight = maxIndex * heightStep
    for (let i = 0; i < dustCount; i++) {
      const i3 = i * 3
      const a = seeded(i, 1) * Math.PI * 2
      const r = radius * (0.55 + seeded(i, 2) * 0.85)
      positions[i3] = Math.sin(a) * r
      positions[i3 + 1] = 0.9 - seeded(i, 3) * (totalHeight + 1.8)
      positions[i3 + 2] = Math.cos(a) * r
    }

    const dustGeo = new THREE.BufferGeometry()
    dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const dustTex = createDustTexture()
    const dustMat = new THREE.PointsMaterial({
      size: isMobile ? 0.085 : 0.1,
      map: dustTex,
      color: '#E6C27A',
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
      toneMapped: false,
    })

    return { tubeGeo, tubeMat, dustGeo, dustMat, dustTex }
  }, [count, radius, heightStep, angleStep, isMobile])

  useEffect(() => () => {
    resources.tubeGeo.dispose(); resources.tubeMat.dispose()
    resources.dustGeo.dispose(); resources.dustMat.dispose(); resources.dustTex.dispose()
  }, [resources])

  useFrame((state, delta) => {
    const dust = dustRef.current
    if (!dust) return
    dust.rotation.y += Math.min(delta, 0.05) * 0.035
    dust.position.y = Math.sin(state.clock.elapsedTime * 0.35) * 0.12
  })

  return (
    <group>
      <mesh geometry={resources.tubeGeo} material={resources.tubeMat} renderOrder={0} />
      <points ref={dustRef} geometry={resources.dustGeo} material={resources.dustMat} />
    </group>
  )
}
