import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGateAudio } from '../hooks/useGateAudio'
import { createLinkTube, createStarGateResources, disposeStarGateResources, STAR_NODES } from './starGateHelpers'

interface StarGate3DProps {
  active: boolean
  positionZ: number
  positionY: number
  quickMode: boolean
  isMuted: boolean
  onComplete: () => void
}

export function StarGate3D({ active, positionZ, positionY, quickMode, isMuted, onComplete }: StarGate3DProps) {
  const [prevActive, setPrevActive] = useState(active)
  const [connected, setConnected] = useState<number[]>([])
  const [completed, setCompleted] = useState(false)
  if (prevActive !== active) {
    setPrevActive(active)
    if (!active) { setConnected([]); setCompleted(false) }
  }

  const outerRingRef = useRef<THREE.Mesh>(null)
  const innerRingRef = useRef<THREE.Mesh>(null)
  const shockRef = useRef<THREE.Mesh>(null)
  const dustRef = useRef<THREE.Points>(null)
  const burstRef = useRef<THREE.Points>(null)
  const draggingRef = useRef(false)
  const connectedRef = useRef<number[]>([])
  const doneRef = useRef(false)
  const shockT = useRef(0)
  const burstT = useRef(1)
  const burstOrigin = useRef(new THREE.Vector3())
  const timerRef = useRef<number | null>(null)
  const { playStarChime, playVeilOpen } = useGateAudio(isMuted)

  const res = useMemo(() => createStarGateResources(window.innerWidth < 768), [])

  const links = useMemo(() => {
    const geos: THREE.TubeGeometry[] = []
    for (let i = 1; i < connected.length; i++) {
      geos.push(createLinkTube(STAR_NODES[connected[i - 1]].pos, STAR_NODES[connected[i]].pos))
    }
    if (connected.length === STAR_NODES.length) {
      geos.push(createLinkTube(STAR_NODES[connected[2]].pos, STAR_NODES[connected[0]].pos))
    }
    return geos
  }, [connected])

  useEffect(() => () => { links.forEach((g) => g.dispose()) }, [links])
  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    disposeStarGateResources(res)
  }, [res])

  useEffect(() => {
    if (!active) {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
      draggingRef.current = false; doneRef.current = false; connectedRef.current = []
      shockT.current = 0; burstT.current = 1
    }
  }, [active])

  const finish = useCallback((delayMs: number) => {
    if (doneRef.current) return
    doneRef.current = true; shockT.current = 0.001; setCompleted(true); playVeilOpen()
    timerRef.current = window.setTimeout(onComplete, delayMs)
  }, [onComplete, playVeilOpen])

  const activate = useCallback((id: number) => {
    if (!active || doneRef.current || connectedRef.current.includes(id)) return
    const next = [...connectedRef.current, id]
    connectedRef.current = next; setConnected(next)
    const n = STAR_NODES[id].pos
    burstOrigin.current.set(n[0], n[1], n[2]); burstT.current = 0
    playStarChime(next.length - 1)
    if (quickMode || next.length === STAR_NODES.length) finish(quickMode ? 450 : 880)
  }, [active, finish, playStarChime, quickMode])

  useFrame((state, delta) => {
    if (!active) return
    const dt = Math.min(delta, 0.05)
    const boost = 1 + connectedRef.current.length * 0.65 + (doneRef.current ? 1.8 : 0)
    if (outerRingRef.current) { outerRingRef.current.rotation.z += dt * 0.14 * boost; outerRingRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.35) * 0.18 }
    if (innerRingRef.current) { innerRingRef.current.rotation.z -= dt * 0.22 * boost; innerRingRef.current.rotation.y = Math.cos(state.clock.elapsedTime * 0.4) * 0.2 }
    if (dustRef.current) dustRef.current.rotation.z += dt * 0.04
    if (burstT.current < 1 && burstRef.current) {
      burstT.current = Math.min(1, burstT.current + dt * 1.9)
      const t = burstT.current
      const attr = burstRef.current.geometry.attributes.position as THREE.BufferAttribute
      const arr = attr.array as Float32Array
      for (let i = 0; i < res.burstVel.length; i++) {
        const i3 = i * 3; const v = res.burstVel[i]
        arr[i3] = burstOrigin.current.x + v.x * t
        arr[i3 + 1] = burstOrigin.current.y + v.y * t
        arr[i3 + 2] = burstOrigin.current.z + v.z * t
      }
      attr.needsUpdate = true
      ;(burstRef.current.material as THREE.PointsMaterial).opacity = Math.pow(1 - t, 1.5) * 0.95
    }
    if (shockT.current > 0 && shockRef.current) {
      shockT.current = Math.min(1, shockT.current + dt * 1.15)
      shockRef.current.scale.setScalar(1 + shockT.current * 8.5)
      ;(shockRef.current.material as THREE.MeshBasicMaterial).opacity = Math.pow(1 - shockT.current, 1.4) * 0.9
    }
  })

  const nodes = quickMode ? [{ id: 1, pos: [0, 0.08, 0] as [number, number, number] }] : STAR_NODES
  return (
    <group visible={active} position={[0, positionY, positionZ]} onPointerUp={() => { draggingRef.current = false }}>
      <mesh ref={outerRingRef} geometry={res.outerRingGeo} material={res.ringMat} />
      <mesh ref={innerRingRef} geometry={res.innerRingGeo} material={res.innerMat} />
      <points ref={dustRef} geometry={res.dustGeo} material={res.dustMat} />
      <points ref={burstRef} geometry={res.burstGeo} material={res.burstMat} />
      <mesh ref={shockRef} geometry={res.shockGeo} material={res.shockMat} />
      {!quickMode && links.map((g, i) => <mesh key={i} geometry={g} material={res.linkMat} />)}
      {nodes.map((s) => {
        const lit = connected.includes(s.id) || completed
        return (
          <group key={s.id} position={s.pos}>
            <mesh geometry={res.crystalGeo} scale={lit ? 1.32 : 1}>
              <meshBasicMaterial color={lit ? '#FFF2C8' : '#E6C27A'} toneMapped={false} />
            </mesh>
            <mesh geometry={res.idleRingGeo} scale={lit ? 1.45 : 1}>
              <meshBasicMaterial color={lit ? '#E6C27A' : '#F5F2EB'} transparent opacity={lit ? 0.85 : 0.35} side={THREE.DoubleSide} />
            </mesh>
            <sprite material={res.haloMat} scale={lit ? [0.78, 0.78, 1] : [0.46, 0.46, 1]} />
            <mesh geometry={res.hitGeo} onPointerDown={(e) => { e.stopPropagation(); draggingRef.current = true; activate(s.id) }} onPointerEnter={(e) => { if (draggingRef.current) { e.stopPropagation(); activate(s.id) } }}>
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}
