import { useEffect, useMemo, useRef } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useFireworksAudio } from '../hooks/useFireworksAudio'
import {
  clearFireworksPool,
  createFireworksPool,
  disposeFireworksPool,
  FIREWORKS_Z,
  stepFireworksPool,
  triggerFireworkBurst,
  type BurstShape,
} from './fireworksPool'

interface FireworksSceneProps {
  active: boolean
  isMobile: boolean
  isMuted: boolean
}

const AUTO_LAUNCH_INTERVAL = 3.2
const AUTO_SHAPES: BurstShape[] = ['sphere', 'sphere', 'heart', 'letterP']

export function FireworksScene({ active, isMobile, isMuted }: FireworksSceneProps) {
  const timerRef = useRef(2.5)
  const shapeIndexRef = useRef(0)
  const lastTapRef = useRef(0)
  const specialToggleRef = useRef(0)
  const pool = useMemo(() => createFireworksPool(isMobile), [isMobile])
  const { playBurst } = useFireworksAudio(isMuted)

  useEffect(() => () => disposeFireworksPool(pool), [pool])

  useEffect(() => {
    if (!active) {
      clearFireworksPool(pool)
      timerRef.current = 2.5
      shapeIndexRef.current = 0
    }
  }, [active, pool])

  useFrame((_, delta) => {
    if (!active) return
    const dt = Math.min(delta, 0.05)
    timerRef.current += dt
    if (timerRef.current >= AUTO_LAUNCH_INTERVAL) {
      timerRef.current = 0
      const shape = AUTO_SHAPES[shapeIndexRef.current % AUTO_SHAPES.length]
      shapeIndexRef.current += 1
      const spreadX = isMobile ? 2.6 : 6.8
      triggerFireworkBurst(
        pool,
        (Math.random() - 0.5) * 2 * spreadX,
        0.8 + Math.random() * 2.5,
        FIREWORKS_Z + (Math.random() - 0.5) * 1.4,
        isMobile,
        shape,
      )
    }
    stepFireworksPool(pool, dt)
  })

  const handleSkyTap = (e: ThreeEvent<PointerEvent>) => {
    if (!active) return
    e.stopPropagation()
    const now = performance.now()
    let shape: BurstShape = 'sphere'
    if (now - lastTapRef.current < 320) {
      shape = specialToggleRef.current % 2 === 0 ? 'heart' : 'letterP'
      specialToggleRef.current += 1
      lastTapRef.current = 0
    } else {
      lastTapRef.current = now
    }
    triggerFireworkBurst(pool, e.point.x, e.point.y, FIREWORKS_Z, isMobile, shape)
    playBurst()
  }

  return (
    <group visible={active}>
      <points geometry={pool.geometry} material={pool.material} frustumCulled={false} />
      {active && (
        <mesh position={[0, 0.3, FIREWORKS_Z]} onPointerDown={handleSkyTap}>
          <planeGeometry args={[44, 28]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
    </group>
  )
}
