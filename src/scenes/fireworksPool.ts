import * as THREE from 'three'

export type BurstShape = 'sphere' | 'heart' | 'letterP'

export const BURST_SLOTS = 4
export const FIREWORKS_Z = -26.5

const PALETTE = [
  new THREE.Color('#E6C27A'),
  new THREE.Color('#F5F2EB'),
  new THREE.Color('#E8A0A8'),
  new THREE.Color('#F2B872'),
]

export interface FireworksPool {
  geometry: THREE.BufferGeometry
  material: THREE.PointsMaterial
  texture: THREE.CanvasTexture
  sparksPerBurst: number
  totalSparks: number
  nextSlot: number
  positions: Float32Array
  colors: Float32Array
  baseColors: Float32Array
  velocities: Float32Array
  ages: Float32Array
  maxAges: Float32Array
  alive: Uint8Array
}

function createSparkTexture(): THREE.CanvasTexture {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const c = size / 2
    const g = ctx.createRadialGradient(c, c, 0, c, c, c)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.28, 'rgba(255,255,255,0.8)')
    g.addColorStop(0.65, 'rgba(255,255,255,0.2)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, size, size)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

function sampleShapeVelocity(shape: BurstShape, i: number, total: number, isMobile: boolean): [number, number, number] {
  if (shape === 'heart') {
    const t = (i / total) * Math.PI * 2
    const scale = isMobile ? 3.2 : 4.2
    const hx = (16 * Math.sin(t) ** 3) / 16
    const hy = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16 + 0.14
    const jitter = 0.08
    const rotY = 0.16
    const x = hx * Math.cos(rotY) * scale + (Math.random() - 0.5) * jitter * scale
    const y = hy * scale + (Math.random() - 0.5) * jitter * scale
    const z = hx * Math.sin(rotY) * scale + (Math.random() - 0.5) * 0.45
    return [x, y, z]
  }

  if (shape === 'letterP') {
    const scale = isMobile ? 3.1 : 4.0
    const u = i / total
    let px = 0
    let py = 0
    if (u < 0.42) {
      const f = u / 0.42
      px = -0.42
      py = -0.95 + f * 1.9
    } else if (u < 0.56) {
      const f = (u - 0.42) / 0.14
      px = -0.42 + f * 0.5
      py = 0.95
    } else if (u < 0.86) {
      const f = (u - 0.56) / 0.3
      const a = Math.PI / 2 - f * Math.PI
      px = 0.08 + Math.cos(a) * 0.5
      py = 0.45 + Math.sin(a) * 0.5
    } else {
      const f = (u - 0.86) / 0.14
      px = 0.08 - f * 0.5
      py = -0.05
    }
    const j = 0.06 * scale
    return [px * scale + (Math.random() - 0.5) * j, py * scale + (Math.random() - 0.5) * j, (Math.random() - 0.5) * 0.35]
  }

  const theta = Math.random() * Math.PI * 2
  const cosPhi = Math.random() * 2 - 1
  const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi))
  const speed = (isMobile ? 2.0 : 2.6) + Math.random() * (isMobile ? 2.2 : 2.6)
  return [sinPhi * Math.cos(theta) * speed, cosPhi * speed, sinPhi * Math.sin(theta) * speed * 0.45]
}

export function createFireworksPool(isMobile: boolean): FireworksPool {
  const sparksPerBurst = isMobile ? 65 : 120
  const totalSparks = BURST_SLOTS * sparksPerBurst
  const positions = new Float32Array(totalSparks * 3)
  const colors = new Float32Array(totalSparks * 3)
  const baseColors = new Float32Array(totalSparks * 3)
  const velocities = new Float32Array(totalSparks * 3)
  const ages = new Float32Array(totalSparks)
  const maxAges = new Float32Array(totalSparks)
  const alive = new Uint8Array(totalSparks)
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  const texture = createSparkTexture()
  const material = new THREE.PointsMaterial({
    size: isMobile ? 0.34 : 0.38,
    map: texture,
    vertexColors: true,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
    toneMapped: false,
  })
  return {
    geometry, material, texture, sparksPerBurst, totalSparks,
    nextSlot: 0, positions, colors, baseColors, velocities, ages, maxAges, alive,
  }
}

export function triggerFireworkBurst(
  pool: FireworksPool,
  x: number,
  y: number,
  z: number,
  isMobile: boolean,
  shape: BurstShape = 'sphere',
): void {
  const start = (pool.nextSlot % BURST_SLOTS) * pool.sparksPerBurst
  pool.nextSlot = (pool.nextSlot + 1) % BURST_SLOTS
  const c1 = PALETTE[Math.floor(Math.random() * PALETTE.length)]
  const c2 = PALETTE[Math.floor(Math.random() * PALETTE.length)]

  for (let i = 0; i < pool.sparksPerBurst; i++) {
    const idx = start + i
    const i3 = idx * 3
    const [vx, vy, vz] = sampleShapeVelocity(shape, i, pool.sparksPerBurst, isMobile)
    const col = Math.random() < 0.72 ? c1 : c2
    pool.positions[i3] = x
    pool.positions[i3 + 1] = y
    pool.positions[i3 + 2] = z
    pool.velocities[i3] = vx
    pool.velocities[i3 + 1] = vy
    pool.velocities[i3 + 2] = vz
    pool.baseColors[i3] = pool.colors[i3] = col.r
    pool.baseColors[i3 + 1] = pool.colors[i3 + 1] = col.g
    pool.baseColors[i3 + 2] = pool.colors[i3 + 2] = col.b
    pool.ages[idx] = 0
    pool.maxAges[idx] = (shape === 'sphere' ? 1.6 : 2.0) + Math.random() * 0.9
    pool.alive[idx] = 1
  }
}

export function stepFireworksPool(pool: FireworksPool, dt: number): void {
  const drag = Math.exp(-1.75 * dt)
  let dirty = false
  for (let i = 0; i < pool.totalSparks; i++) {
    if (!pool.alive[i]) continue
    dirty = true
    const i3 = i * 3
    const nextAge = pool.ages[i] + dt
    if (nextAge >= pool.maxAges[i]) {
      pool.alive[i] = 0
      pool.colors[i3] = pool.colors[i3 + 1] = pool.colors[i3 + 2] = 0
      continue
    }
    pool.ages[i] = nextAge
    pool.velocities[i3] *= drag
    pool.velocities[i3 + 1] = pool.velocities[i3 + 1] * drag - (1.05 * dt)
    pool.velocities[i3 + 2] *= drag
    pool.positions[i3] += pool.velocities[i3] * dt
    pool.positions[i3 + 1] += pool.velocities[i3 + 1] * dt
    pool.positions[i3 + 2] += pool.velocities[i3 + 2] * dt
    const fade = Math.pow(1 - nextAge / pool.maxAges[i], 1.4)
    pool.colors[i3] = pool.baseColors[i3] * fade
    pool.colors[i3 + 1] = pool.baseColors[i3 + 1] * fade
    pool.colors[i3 + 2] = pool.baseColors[i3 + 2] * fade
  }
  if (dirty) {
    pool.geometry.attributes.position.needsUpdate = true
    pool.geometry.attributes.color.needsUpdate = true
  }
}

export function clearFireworksPool(pool: FireworksPool): void {
  pool.alive.fill(0)
  pool.ages.fill(0)
  pool.colors.fill(0)
  pool.geometry.attributes.color.needsUpdate = true
}

export function disposeFireworksPool(pool: FireworksPool): void {
  pool.geometry.dispose()
  pool.material.dispose()
  pool.texture.dispose()
}
