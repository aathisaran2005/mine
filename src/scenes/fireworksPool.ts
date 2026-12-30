import * as THREE from 'three'
import { sampleShapeVelocity, type BurstShape } from './fireworksShapes'

export type { BurstShape }
export const BURST_SLOTS = 4
export const FIREWORKS_Z = -26.5

const IGNITION_CORE = new THREE.Color('#FFF6DE')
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
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const c = size / 2
    const g = ctx.createRadialGradient(c, c, 0, c, c, c)
    g.addColorStop(0, 'rgba(255,252,240,1)')
    g.addColorStop(0.22, 'rgba(255,244,216,0.88)')
    g.addColorStop(0.55, 'rgba(242,202,138,0.28)')
    g.addColorStop(1, 'rgba(230,194,122,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, size, size)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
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
    size: isMobile ? 0.4 : 0.44,
    map: texture, vertexColors: true, transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, toneMapped: false,
  })
  return { geometry, material, texture, sparksPerBurst, totalSparks, nextSlot: 0, positions, colors, baseColors, velocities, ages, maxAges, alive }
}

export function triggerFireworkBurst(
  pool: FireworksPool, x: number, y: number, z: number, isMobile: boolean, shape: BurstShape = 'sphere',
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
    pool.positions[i3] = x; pool.positions[i3 + 1] = y; pool.positions[i3 + 2] = z
    pool.velocities[i3] = vx; pool.velocities[i3 + 1] = vy; pool.velocities[i3 + 2] = vz
    pool.baseColors[i3] = col.r; pool.baseColors[i3 + 1] = col.g; pool.baseColors[i3 + 2] = col.b
    pool.colors[i3] = IGNITION_CORE.r; pool.colors[i3 + 1] = IGNITION_CORE.g; pool.colors[i3 + 2] = IGNITION_CORE.b
    pool.ages[idx] = 0
    pool.maxAges[idx] = (shape === 'sphere' ? 1.65 : 2.05) + Math.random() * 0.9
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
    pool.velocities[i3 + 1] = pool.velocities[i3 + 1] * drag - 1.05 * dt
    pool.velocities[i3 + 2] *= drag
    pool.positions[i3] += pool.velocities[i3] * dt
    pool.positions[i3 + 1] += pool.velocities[i3 + 1] * dt
    pool.positions[i3 + 2] += pool.velocities[i3 + 2] * dt
    const p = nextAge / pool.maxAges[i]
    const fade = Math.pow(1 - p, 1.38)
    const core = Math.max(0, 1 - p * 4.5)
    pool.colors[i3] = (pool.baseColors[i3] * (1 - core) + IGNITION_CORE.r * core) * fade
    pool.colors[i3 + 1] = (pool.baseColors[i3 + 1] * (1 - core) + IGNITION_CORE.g * core) * fade
    pool.colors[i3 + 2] = (pool.baseColors[i3 + 2] * (1 - core) + IGNITION_CORE.b * core) * fade
  }
  if (dirty) {
    pool.geometry.attributes.position.needsUpdate = true
    pool.geometry.attributes.color.needsUpdate = true
  }
}

export function clearFireworksPool(pool: FireworksPool): void {
  pool.alive.fill(0); pool.ages.fill(0); pool.colors.fill(0)
  pool.geometry.attributes.color.needsUpdate = true
}

export function disposeFireworksPool(pool: FireworksPool): void {
  pool.geometry.dispose(); pool.material.dispose(); pool.texture.dispose()
}
