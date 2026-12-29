import * as THREE from 'three'
import {
  BACK_INSET,
  BORDER_PAD,
  FRAME_DEPTH,
  FRAME_LAYOUTS,
  type FrameOrientation,
} from './photoFrameLayout'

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
}

let cachedResources: PhotoFrameResources | null = null
let disposeTimer: ReturnType<typeof setTimeout> | null = null

function createOrientationGeometries(orientation: FrameOrientation): OrientationGeometries {
  const { frameW, frameH } = FRAME_LAYOUTS[orientation]
  return {
    frameGeometry: new THREE.BoxGeometry(frameW, frameH, FRAME_DEPTH),
    borderGeometry: new THREE.BoxGeometry(frameW + BORDER_PAD, frameH + BORDER_PAD, FRAME_DEPTH * 0.55),
    backGeometry: new THREE.PlaneGeometry(frameW - BACK_INSET, frameH - BACK_INSET),
  }
}

function createFallbackTexture(): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, size, size)
    grad.addColorStop(0, '#0E1224')
    grad.addColorStop(1, '#13182E')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, size, size)

    ctx.strokeStyle = 'rgba(230, 194, 122, 0.32)'
    ctx.lineWidth = 3
    ctx.strokeRect(18, 18, size - 36, size - 36)

    ctx.fillStyle = 'rgba(230, 194, 122, 0.55)'
    ctx.font = '500 22px Georgia, serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('2026', size / 2, size / 2)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export function getPhotoFrameResources(): PhotoFrameResources {
  if (cachedResources) return cachedResources

  const fallbackTexture = createFallbackTexture()
  cachedResources = {
    layouts: {
      portrait: createOrientationGeometries('portrait'),
      landscape: createOrientationGeometries('landscape'),
    },
    photoGeometry: new THREE.PlaneGeometry(1, 1),
    frameMaterial: new THREE.MeshStandardMaterial({
      color: '#151A2E',
      roughness: 0.85,
      metalness: 0.05,
    }),
    borderMaterial: new THREE.MeshStandardMaterial({
      color: '#E6C27A',
      emissive: '#E6C27A',
      emissiveIntensity: 0.14,
      roughness: 0.38,
      metalness: 0.55,
    }),
    backMaterial: new THREE.MeshBasicMaterial({
      color: '#0E1224',
    }),
    fallbackTexture,
    fallbackMaterial: new THREE.MeshBasicMaterial({
      map: fallbackTexture,
    }),
  }

  return cachedResources
}

export function retainPhotoFrameResources(): PhotoFrameResources {
  if (disposeTimer !== null) {
    clearTimeout(disposeTimer)
    disposeTimer = null
  }
  return getPhotoFrameResources()
}

export function releasePhotoFrameResources(): void {
  if (disposeTimer !== null) clearTimeout(disposeTimer)
  disposeTimer = setTimeout(() => {
    disposeTimer = null
    disposePhotoFrameResources()
  }, 0)
}

function disposeOrientation(geom: OrientationGeometries): void {
  geom.frameGeometry.dispose()
  geom.borderGeometry.dispose()
  geom.backGeometry.dispose()
}

export function disposePhotoFrameResources(): void {
  if (disposeTimer !== null) {
    clearTimeout(disposeTimer)
    disposeTimer = null
  }
  if (!cachedResources) return
  disposeOrientation(cachedResources.layouts.portrait)
  disposeOrientation(cachedResources.layouts.landscape)
  cachedResources.photoGeometry.dispose()
  cachedResources.frameMaterial.dispose()
  cachedResources.borderMaterial.dispose()
  cachedResources.backMaterial.dispose()
  cachedResources.fallbackMaterial.dispose()
  cachedResources.fallbackTexture.dispose()
  cachedResources = null
}
