import * as THREE from 'three'

export interface StarNodeDef {
  id: number
  pos: [number, number, number]
}

export const STAR_NODES: StarNodeDef[] = [
  { id: 0, pos: [-0.76, -0.05, 0.12] },
  { id: 1, pos: [0, 0.62, -0.22] },
  { id: 2, pos: [0.76, -0.1, 0.08] },
]

function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453123
  return x - Math.floor(x)
}

function createHaloTexture(): THREE.CanvasTexture {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const c = size / 2
    const g = ctx.createRadialGradient(c, c, 0, c, c, c)
    g.addColorStop(0, 'rgba(255,250,235,1)')
    g.addColorStop(0.24, 'rgba(230,194,122,0.85)')
    g.addColorStop(0.6, 'rgba(230,194,122,0.18)')
    g.addColorStop(1, 'rgba(230,194,122,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, size, size)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

export function createLinkTube(a: [number, number, number], b: [number, number, number]): THREE.TubeGeometry {
  const va = new THREE.Vector3(a[0], a[1], a[2])
  const vb = new THREE.Vector3(b[0], b[1], b[2])
  const mid = va.clone().add(vb).multiplyScalar(0.5)
  mid.z += 0.14
  return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(va, mid, vb), 20, 0.018, 6, false)
}

export function createStarGateResources(isMobile: boolean) {
  const haloTex = createHaloTexture()
  const dustCount = isMobile ? 40 : 80
  const dustPos = new Float32Array(dustCount * 3)
  for (let i = 0; i < dustCount; i++) {
    const i3 = i * 3
    const a = seeded(i, 1) * Math.PI * 2
    const r = 0.7 + seeded(i, 2) * 1.45
    dustPos[i3] = Math.cos(a) * r
    dustPos[i3 + 1] = Math.sin(a) * r * 0.85
    dustPos[i3 + 2] = (seeded(i, 3) - 0.5) * 1.6
  }
  const dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3))
  const burstCount = 24
  const burstVel = Array.from({ length: burstCount }, (_, i) => {
    const a = (i / burstCount) * Math.PI * 2
    return new THREE.Vector3(Math.cos(a), Math.sin(a), ((i % 3) - 1) * 0.35).multiplyScalar(0.95 + (i % 4) * 0.22)
  })
  const burstGeo = new THREE.BufferGeometry()
  burstGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(burstCount * 3), 3))
  const outerRingGeo = new THREE.TorusGeometry(1.36, 0.012, 8, 96)
  const innerRingGeo = new THREE.TorusGeometry(1.06, 0.008, 8, 80)
  const shockGeo = new THREE.RingGeometry(0.18, 0.26, 64)
  const crystalGeo = new THREE.OctahedronGeometry(0.095, 0)
  const idleRingGeo = new THREE.RingGeometry(0.14, 0.165, 32)
  const hitGeo = new THREE.SphereGeometry(0.28, 10, 10)
  const ringMat = new THREE.MeshBasicMaterial({ color: '#E6C27A', transparent: true, opacity: 0.42, toneMapped: false })
  const innerMat = new THREE.MeshBasicMaterial({ color: '#d89b84', transparent: true, opacity: 0.28, toneMapped: false })
  const linkMat = new THREE.MeshBasicMaterial({ color: '#F5E4B8', transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
  const shockMat = new THREE.MeshBasicMaterial({ color: '#E6C27A', transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
  const dustMat = new THREE.PointsMaterial({ size: 0.055, map: haloTex, color: '#E6C27A', transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
  const burstMat = new THREE.PointsMaterial({ size: 0.09, map: haloTex, color: '#FFF2CC', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
  const haloMat = new THREE.SpriteMaterial({ map: haloTex, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
  return { haloTex, dustGeo, burstGeo, burstVel, outerRingGeo, innerRingGeo, shockGeo, crystalGeo, idleRingGeo, hitGeo, ringMat, innerMat, linkMat, shockMat, dustMat, burstMat, haloMat }
}

export type StarGateResources = ReturnType<typeof createStarGateResources>

export function disposeStarGateResources(res: StarGateResources): void {
  res.haloTex.dispose(); res.dustGeo.dispose(); res.burstGeo.dispose()
  res.outerRingGeo.dispose(); res.innerRingGeo.dispose(); res.shockGeo.dispose()
  res.crystalGeo.dispose(); res.idleRingGeo.dispose(); res.hitGeo.dispose()
  res.ringMat.dispose(); res.innerMat.dispose(); res.linkMat.dispose()
  res.shockMat.dispose(); res.dustMat.dispose(); res.burstMat.dispose(); res.haloMat.dispose()
}
