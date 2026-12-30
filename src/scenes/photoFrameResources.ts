import * as THREE from 'three'
import { BACK_INSET, BORDER_PAD, FRAME_DEPTH, FRAME_LAYOUTS, type FrameOrientation } from './photoFrameLayout'

export const DISPLAY_FONT = '/fonts/Shrikhand-Regular.ttf'

export interface OrientationGeometries {
  frameGeometry: THREE.BoxGeometry
  borderGeometry: THREE.BoxGeometry
  backGeometry: THREE.PlaneGeometry
}

export interface PhotoFrameResources {
  layouts: Record<FrameOrientation, OrientationGeometries>
  photoGeometry: THREE.PlaneGeometry
  frameMaterial: THREE.MeshStandardMaterial
  borderMaterial: THREE.MeshStandardMaterial
  backMaterial: THREE.MeshBasicMaterial
  fallbackTexture: THREE.CanvasTexture
  fallbackMaterial: THREE.MeshBasicMaterial
  haloTexture: THREE.CanvasTexture
  haloMaterial: THREE.SpriteMaterial
}

let cachedResources: PhotoFrameResources | null = null
let disposeTimer: ReturnType<typeof setTimeout> | null = null

function createOrientationGeometries(orientation: FrameOrientation): OrientationGeometries {
  const { frameW, frameH } = FRAME_LAYOUTS[orientation]
  return {
    frameGeometry: new THREE.BoxGeometry(frameW, frameH, FRAME_DEPTH),
    borderGeometry: new THREE.BoxGeometry(frameW + BORDER_PAD, frameH + BORDER_PAD, FRAME_DEPTH * 0.58),
    backGeometry: new THREE.PlaneGeometry(frameW - BACK_INSET, frameH - BACK_INSET),
  }
}

function createFallbackTexture(): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, size, size)
    grad.addColorStop(0, '#0E1224'); grad.addColorStop(1, '#13182E')
    ctx.fillStyle = grad; ctx.fillRect(0, 0, size, size)
    ctx.strokeStyle = 'rgba(230, 194, 122, 0.32)'; ctx.lineWidth = 3
    ctx.strokeRect(18, 18, size - 36, size - 36)
    ctx.fillStyle = 'rgba(230, 194, 122, 0.55)'
    ctx.font = '500 22px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillText('2026', size / 2, size / 2)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function createHaloTexture(): THREE.CanvasTexture {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const c = size / 2
    const g = ctx.createRadialGradient(c, c, 8, c, c, c)
    g.addColorStop(0, 'rgba(236, 202, 134, 0.42)')
    g.addColorStop(0.5, 'rgba(216, 155, 132, 0.14)')
    g.addColorStop(1, 'rgba(7, 9, 19, 0)')
    ctx.fillStyle = g; ctx.fillRect(0, 0, size, size)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

export function getPhotoFrameResources(): PhotoFrameResources {
  if (cachedResources) return cachedResources
  const fallbackTexture = createFallbackTexture()
  const haloTexture = createHaloTexture()
  cachedResources = {
    layouts: {
      portrait: createOrientationGeometries('portrait'),
      landscape: createOrientationGeometries('landscape'),
    },
    photoGeometry: new THREE.PlaneGeometry(1, 1),
    frameMaterial: new THREE.MeshStandardMaterial({ color: '#111525', roughness: 0.72, metalness: 0.14 }),
    borderMaterial: new THREE.MeshStandardMaterial({
      color: '#E6C27A', emissive: '#8f692a', emissiveIntensity: 0.18, roughness: 0.28, metalness: 0.78,
    }),
    backMaterial: new THREE.MeshBasicMaterial({ color: '#0E1224' }),
    fallbackTexture,
    fallbackMaterial: new THREE.MeshBasicMaterial({ map: fallbackTexture }),
    haloTexture,
    haloMaterial: new THREE.SpriteMaterial({
      map: haloTexture, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false,
    }),
  }
  return cachedResources
}

export function retainPhotoFrameResources(): PhotoFrameResources {
  if (disposeTimer !== null) { clearTimeout(disposeTimer); disposeTimer = null }
  return getPhotoFrameResources()
}

export function releasePhotoFrameResources(): void {
  if (disposeTimer !== null) clearTimeout(disposeTimer)
  disposeTimer = setTimeout(() => { disposeTimer = null; disposePhotoFrameResources() }, 0)
}

function disposeOrientation(geom: OrientationGeometries): void {
  geom.frameGeometry.dispose(); geom.borderGeometry.dispose(); geom.backGeometry.dispose()
}

export function disposePhotoFrameResources(): void {
  if (disposeTimer !== null) { clearTimeout(disposeTimer); disposeTimer = null }
  if (!cachedResources) return
  disposeOrientation(cachedResources.layouts.portrait)
  disposeOrientation(cachedResources.layouts.landscape)
  cachedResources.photoGeometry.dispose(); cachedResources.frameMaterial.dispose()
  cachedResources.borderMaterial.dispose(); cachedResources.backMaterial.dispose()
  cachedResources.fallbackMaterial.dispose(); cachedResources.fallbackTexture.dispose()
  cachedResources.haloMaterial.dispose(); cachedResources.haloTexture.dispose()
  cachedResources = null
}
