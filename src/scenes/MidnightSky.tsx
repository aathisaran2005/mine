import { Sparkles, Stars } from '@react-three/drei'

interface MidnightSkyProps {
  isMobile: boolean
}

export function MidnightSky({ isMobile }: MidnightSkyProps) {
  const starCount = isMobile ? 1650 : 3000
  const sparkleCount = isMobile ? 55 : 100

  return (
    <>
      <color attach="background" args={['#070913']} />
      <fog attach="fog" args={['#070913', 14, 48]} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 6, 8]} intensity={0.85} color="#f5e6c8" />
      <Stars
        radius={60}
        depth={45}
        count={starCount}
        factor={3.2}
        saturation={0}
        fade
        speed={0.45}
      />
      <Sparkles
        count={sparkleCount}
        scale={[22, 12, 34]}
        size={isMobile ? 2.2 : 2.6}
        speed={0.2}
        opacity={0.55}
        color="#E6C27A"
        position={[0, 0, -8]}
      />
    </>
  )
}
