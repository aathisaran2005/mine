import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { useGateAudio } from '../hooks/useGateAudio'
import { createLanternResources, disposeLanternResources } from './lanternTexture'

interface LanternGate3DProps {
  active: boolean
  positionZ: number
  positionY: number
  quickMode: boolean
  isMuted: boolean
  onComplete: () => void
}

const THRESHOLD = 0.78

export function LanternGate3D({ active, positionZ, positionY, quickMode, isMuted, onComplete }: LanternGate3DProps) {
  const lanternRef = useRef<THREE.Group>(null)
  const bodyRef = useRef<THREE.Mesh>(null)
  const flameRef = useRef<THREE.Mesh>(null)
  const embersRef = useRef<THREE.Points>(null)
  const draggingRef = useRef(false)
  const movedRef = useRef(false)
  const startYRef = useRef(0)
  const liftRef = useRef(0)
  const targetLiftRef = useRef(0)
  const tiltRef = useRef(0)
  const launchedRef = useRef(false)
  const launchT = useRef(0)
  const timerRef = useRef<number | null>(null)
  const { playLanternLaunch, playVeilOpen } = useGateAudio(isMuted)

  const res = useMemo(() => createLanternResources(window.innerWidth < 768), [])

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    disposeLanternResources(res)
  }, [res])

  useEffect(() => {
    if (!active) {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
      draggingRef.current = false; movedRef.current = false; launchedRef.current = false
      liftRef.current = 0; targetLiftRef.current = 0; tiltRef.current = 0; launchT.current = 0
    }
  }, [active])

  const triggerLaunch = useCallback(() => {
    if (launchedRef.current) return
    launchedRef.current = true; draggingRef.current = false
    playLanternLaunch(); playVeilOpen()
    timerRef.current = window.setTimeout(onComplete, quickMode ? 520 : 980)
  }, [onComplete, playLanternLaunch, playVeilOpen, quickMode])

  useFrame((state, delta) => {
    if (!active || !lanternRef.current || !bodyRef.current || !embersRef.current) return
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    const bodyMat = bodyRef.current.material as THREE.MeshBasicMaterial
    if (launchedRef.current) {
      launchT.current = Math.min(1, launchT.current + dt * (quickMode ? 1.85 : 1.05))
      const e = launchT.current
      lanternRef.current.position.y = liftRef.current + e * e * 3.8
      lanternRef.current.position.x = Math.sin(e * Math.PI * 2.2) * 0.24 * e
      lanternRef.current.position.z = -e * 4.2
      lanternRef.current.scale.setScalar(1 - e * 0.58)
      bodyMat.opacity = Math.max(0.15, 0.96 - e * 0.72)
    } else {
      liftRef.current = THREE.MathUtils.damp(liftRef.current, targetLiftRef.current, draggingRef.current ? 11 : 4.5, dt)
      tiltRef.current = THREE.MathUtils.damp(tiltRef.current, draggingRef.current ? 0.07 : 0, 6, dt)
      lanternRef.current.position.y = -0.25 + liftRef.current + Math.sin(t * 1.4) * 0.035
      lanternRef.current.position.x = Math.sin(t * 0.9) * 0.03
      lanternRef.current.position.z = 0
      lanternRef.current.rotation.z = Math.sin(t * 1.1) * 0.03 + tiltRef.current
      lanternRef.current.scale.setScalar(1 + Math.min(1, liftRef.current / THRESHOLD) * 0.06)
      bodyMat.opacity = 0.96
    }
    const charge = launchedRef.current ? 1 : Math.min(1, liftRef.current / THRESHOLD)
    bodyMat.color.setRGB(Math.min(1.25, 1 + charge * 0.28), Math.min(1.1, 0.88 + charge * 0.2), Math.min(1, 0.68 + charge * 0.16))
    if (flameRef.current) {
      flameRef.current.scale.set(0.92 + Math.sin(t * 14) * 0.08 + charge * 0.22, 0.9 + Math.cos(t * 11) * 0.14 + charge * 0.35, 1)
    }
    const attr = embersRef.current.geometry.attributes.position as THREE.BufferAttribute
    const arr = attr.array as Float32Array
    const speedBoost = 1 + charge * 1.4
    for (let i = 0; i < res.emberSeeds.length; i++) {
      const s = res.emberSeeds[i]; const i3 = i * 3
      const phase = (s.offset + t * s.speed * 0.55 * speedBoost) % 1
      arr[i3] = Math.cos(s.angle + phase * 3.1) * (s.radius + phase * 0.2)
      arr[i3 + 1] = -0.45 + phase * (0.95 + charge * 0.6)
      arr[i3 + 2] = Math.sin(s.angle + phase * 3.1) * s.radius
    }
    attr.needsUpdate = true
    ;(embersRef.current.material as THREE.PointsMaterial).opacity = 0.45 + charge * 0.48
  })

  const onDown = (e: ThreeEvent<PointerEvent>) => {
    if (!active || launchedRef.current) return
    e.stopPropagation(); draggingRef.current = true; movedRef.current = false; startYRef.current = e.point.y
  }
  const onMove = (e: ThreeEvent<PointerEvent>) => {
    if (!draggingRef.current || launchedRef.current) return
    e.stopPropagation()
    const dy = Math.max(0, e.point.y - startYRef.current)
    if (dy > 0.06) movedRef.current = true
    targetLiftRef.current = Math.min(1.3, dy * 1.05)
    if (targetLiftRef.current >= (quickMode ? 0.35 : THRESHOLD)) triggerLaunch()
  }
  const onUp = () => {
    if (!draggingRef.current || launchedRef.current) return
    draggingRef.current = false
    if (!movedRef.current) triggerLaunch()
    else targetLiftRef.current = 0
  }

  return (
    <group visible={active} position={[0, positionY, positionZ]}>
      <group ref={lanternRef} position={[0, -0.25, 0]}>
        <mesh ref={bodyRef} geometry={res.bodyGeo} material={res.bodyMat} />
        <mesh geometry={res.ringGeo} material={res.wireMat} position={[0, -0.44, 0]} rotation={[Math.PI / 2, 0, 0]} />
        <mesh geometry={res.wireGeo} material={res.wireMat} position={[0, -0.44, 0]} rotation={[0, 0, Math.PI / 2]} />
        <mesh geometry={res.wireGeo} material={res.wireMat} position={[0, -0.44, 0]} rotation={[Math.PI / 2, 0, 0]} />
        <mesh ref={flameRef} geometry={res.flameGeo} material={res.flameMat} position={[0, -0.34, 0]} />
        <points ref={embersRef} geometry={res.emberGeo} material={res.emberMat} />
      </group>
      {active && (
        <mesh geometry={res.hitGeo} position={[0, 0, 0.25]} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp}>
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
    </group>
  )
}
