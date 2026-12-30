import { useEffect, useMemo } from 'react'
import { Sparkles, Stars } from '@react-three/drei'
import * as THREE from 'three'

interface MidnightSkyProps {
  isMobile: boolean
}

const SKY_VERT = `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

const SKY_FRAG = `
  varying vec3 vWorldPos;
  void main() {
    float h = normalize(vWorldPos).y;
    vec3 zenith = vec3(0.020, 0.027, 0.067);
    vec3 mid = vec3(0.055, 0.063, 0.133);
    vec3 horizon = vec3(0.122, 0.082, 0.063);
    vec3 col = mix(horizon, mid, smoothstep(-0.35, 0.12, h));
    col = mix(col, zenith, smoothstep(0.12, 0.72, h));
    gl_FragColor = vec4(col, 1.0);
  }
`

export function MidnightSky({ isMobile }: MidnightSkyProps) {
  const starCount = isMobile ? 1650 : 3000
  const sparkleCount = isMobile ? 55 : 100

  const dome = useMemo(() => {
    const geometry = new THREE.SphereGeometry(72, 24, 16)
    const material = new THREE.ShaderMaterial({
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    })
    return { geometry, material }
  }, [])

  useEffect(() => () => {
    dome.geometry.dispose()
    dome.material.dispose()
  }, [dome])

  return (
    <>
      <color attach="background" args={['#050711']} />
      <fogExp2 attach="fog" args={['#0a0c19', 0.0145]} />
      <mesh geometry={dome.geometry} material={dome.material} renderOrder={-10} />
      <ambientLight intensity={0.44} color="#aab8da" />
      <hemisphereLight args={['#1d2748', '#2a1c14', 0.36]} />
      <directionalLight position={[4, 6, 8]} intensity={1.15} color="#f7e2be" />
      <directionalLight position={[-5, 3, -6]} intensity={0.55} color="#7d96cf" />
      <Stars radius={60} depth={45} count={starCount} factor={3.2} saturation={0} fade speed={0.42} />
      <Sparkles
        count={sparkleCount}
        scale={[22, 12, 34]}
        size={isMobile ? 2.1 : 2.5}
        speed={0.18}
        opacity={0.52}
        color="#E6C27A"
        position={[0, 0, -8]}
      />
    </>
  )
}
