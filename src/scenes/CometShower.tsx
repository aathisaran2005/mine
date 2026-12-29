import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface CometShowerProps {
  isActive: boolean
  isMobile: boolean
}

interface CometState {
  active: boolean; delay: number; age: number; duration: number
  x0: number; y0: number; z: number; vx: number; vy: number; tailLen: number
}

interface CometPool {
  lineGeom: THREE.BufferGeometry; pointGeom: THREE.BufferGeometry
  linePos: Float32Array; lineCol: Float32Array
  pointPos: Float32Array; pointCol: Float32Array
  slots: CometState[]
}

const HEAD_R = 1.0, HEAD_G = 0.94, HEAD_B = 0.82
const rand = (min: number, max: number) => min + Math.random() * (max - min)

function createGlowTexture(): THREE.CanvasTexture {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const c = size / 2
    const g = ctx.createRadialGradient(c, c, 0, c, c, c)
    g.addColorStop(0, 'rgba(255,248,225,1)')
    g.addColorStop(0.28, 'rgba(230,194,122,0.75)')
    g.addColorStop(0.65, 'rgba(230,194,122,0.18)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, size, size)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function resetSlot(slot: CometState, isMobile: boolean, delay: number) {
  const dir = Math.random() < 0.75 ? -1 : 1
  const angle = (rand(28, 42) * Math.PI) / 180
  const speed = rand(3.2, 5.4)
  slot.active = false; slot.delay = delay; slot.age = 0; slot.duration = rand(1.6, 2.7)
  slot.x0 = dir < 0 ? rand(-1.5, isMobile ? 4.8 : 11.5) : rand(isMobile ? -4.8 : -11.5, 1.5)
  slot.y0 = rand(3.8, 7.2); slot.z = rand(-9, -4)
  slot.vx = Math.cos(angle) * speed * dir; slot.vy = -Math.sin(angle) * speed
  slot.tailLen = rand(1.6, 3.4)
}

function zeroPool(pool: CometPool) {
  pool.linePos.fill(0); pool.lineCol.fill(0); pool.pointPos.fill(0); pool.pointCol.fill(0)
  pool.lineGeom.attributes.position.needsUpdate = true; pool.lineGeom.attributes.color.needsUpdate = true
  pool.pointGeom.attributes.position.needsUpdate = true; pool.pointGeom.attributes.color.needsUpdate = true
}

export function CometShower({ isActive, isMobile }: CometShowerProps) {
  const count = isMobile ? 4 : 7
  const groupRef = useRef<THREE.Group>(null)
  const poolRef = useRef<CometPool | null>(null)
  const wasActiveRef = useRef(false)

  useEffect(() => {
    const group = groupRef.current
    if (!group) return
    const linePos = new Float32Array(count * 6), lineCol = new Float32Array(count * 6)
    const pointPos = new Float32Array(count * 3), pointCol = new Float32Array(count * 3)
    const lineGeom = new THREE.BufferGeometry()
    lineGeom.setAttribute('position', new THREE.BufferAttribute(linePos, 3))
    lineGeom.setAttribute('color', new THREE.BufferAttribute(lineCol, 3))
    const lineMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })
    const lines = new THREE.LineSegments(lineGeom, lineMat)
    lines.frustumCulled = false

    const pointGeom = new THREE.BufferGeometry()
    pointGeom.setAttribute('position', new THREE.BufferAttribute(pointPos, 3))
    pointGeom.setAttribute('color', new THREE.BufferAttribute(pointCol, 3))
    const glowTex = createGlowTexture()
    const pointMat = new THREE.PointsMaterial({ map: glowTex, size: isMobile ? 0.42 : 0.52, sizeAttenuation: true, vertexColors: true, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false })
    const points = new THREE.Points(pointGeom, pointMat)
    points.frustumCulled = false

    const slots: CometState[] = Array.from({ length: count }, (_, i) => {
      const s: CometState = { active: false, delay: 0, age: 0, duration: 2, x0: 0, y0: 0, z: -6, vx: 0, vy: 0, tailLen: 2 }
      resetSlot(s, isMobile, i < 2 ? rand(0.2, 0.7) : rand(0.9, 2.8) + i * 0.35)
      return s
    })
    poolRef.current = { lineGeom, pointGeom, linePos, lineCol, pointPos, pointCol, slots }
    group.add(lines, points)
    return () => {
      group.remove(lines, points)
      poolRef.current = null
      lineGeom.dispose(); lineMat.dispose(); pointGeom.dispose(); pointMat.dispose(); glowTex.dispose()
    }
  }, [count, isMobile])

  useFrame((_, delta) => {
    const p = poolRef.current
    if (!p) return
    if (!isActive) {
      if (wasActiveRef.current) {
        zeroPool(p)
        p.slots.forEach((s, i) => resetSlot(s, isMobile, i < 2 ? rand(0.2, 0.7) : rand(0.9, 2.8) + i * 0.35))
        wasActiveRef.current = false
      }
      return
    }
    wasActiveRef.current = true
    const dt = Math.min(delta, 0.05)
    for (let i = 0; i < p.slots.length; i++) {
      const s = p.slots[i], li = i * 6, pi = i * 3
      if (!s.active) {
        s.delay -= dt
        if (s.delay <= 0) s.active = true
        p.lineCol[li] = p.lineCol[li + 1] = p.lineCol[li + 2] = 0
        p.lineCol[li + 3] = p.lineCol[li + 4] = p.lineCol[li + 5] = 0
        p.pointCol[pi] = p.pointCol[pi + 1] = p.pointCol[pi + 2] = 0
        continue
      }
      s.age += dt
      const t = s.age / s.duration
      if (t >= 1) { resetSlot(s, isMobile, rand(0.9, 2.8)); continue }
      const alpha = Math.sin(Math.PI * t), hx = s.x0 + s.vx * s.age, hy = s.y0 + s.vy * s.age
      const invLen = 1 / Math.hypot(s.vx, s.vy), tx = hx - s.vx * invLen * s.tailLen, ty = hy - s.vy * invLen * s.tailLen
      p.linePos[li] = hx; p.linePos[li + 1] = hy; p.linePos[li + 2] = s.z
      p.linePos[li + 3] = tx; p.linePos[li + 4] = ty; p.linePos[li + 5] = s.z
      p.lineCol[li] = HEAD_R * alpha; p.lineCol[li + 1] = HEAD_G * alpha; p.lineCol[li + 2] = HEAD_B * alpha
      p.lineCol[li + 3] = 0; p.lineCol[li + 4] = 0; p.lineCol[li + 5] = 0
      p.pointPos[pi] = hx; p.pointPos[pi + 1] = hy; p.pointPos[pi + 2] = s.z
      p.pointCol[pi] = HEAD_R * alpha; p.pointCol[pi + 1] = HEAD_G * alpha; p.pointCol[pi + 2] = HEAD_B * alpha
    }
    p.lineGeom.attributes.position.needsUpdate = true
    p.lineGeom.attributes.color.needsUpdate = true
    p.pointGeom.attributes.position.needsUpdate = true
    p.pointGeom.attributes.color.needsUpdate = true
  })

  return <group ref={groupRef} visible={isActive} />
}
