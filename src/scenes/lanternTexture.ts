import * as THREE from 'three'

function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 91.7 + salt * 211.3) * 43758.5453123
  return x - Math.floor(x)
}

function createLanternTexture(): THREE.CanvasTexture {
  const w = 256; const h = 256
  const canvas = document.createElement('canvas')
  canvas.width = w; canvas.height = h
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#f3d49b'); g.addColorStop(0.52, '#ebba72'); g.addColorStop(0.84, '#f0a64b'); g.addColorStop(1, '#fff0c8')
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h)
    const glow = ctx.createRadialGradient(w * 0.5, h * 0.88, 6, w * 0.5, h * 0.86, h * 0.52)
    glow.addColorStop(0, 'rgba(255,248,220,0.72)'); glow.addColorStop(0.45, 'rgba(242,184,114,0.25)'); glow.addColorStop(1, 'rgba(242,184,114,0)')
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = 'rgba(130,82,34,0.22)'; ctx.lineWidth = 1.6
    for (let y = 26; y < h - 18; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke() }
    ctx.strokeStyle = 'rgba(130,82,34,0.14)'
    for (let x = 0; x < w; x += 42.6) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke() }
    ctx.fillStyle = 'rgba(120,74,30,0.06)'
    for (let i = 0; i < 240; i++) ctx.fillRect(seeded(i, 1) * w, seeded(i, 2) * h, 2, 2)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace; tex.needsUpdate = true
  return tex
}

function createEmberTexture(): THREE.CanvasTexture {
  const s = 32
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = s
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
    g.addColorStop(0, 'rgba(255,244,210,1)'); g.addColorStop(0.45, 'rgba(242,184,114,0.7)'); g.addColorStop(1, 'rgba(242,184,114,0)')
    ctx.fillStyle = g; ctx.fillRect(0, 0, s, s)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

export function createLanternResources(isMobile: boolean) {
  const paperTex = createLanternTexture()
  const emberTex = createEmberTexture()
  const bodyGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.18, -0.44), new THREE.Vector2(0.24, -0.32), new THREE.Vector2(0.32, -0.14),
    new THREE.Vector2(0.36, 0.08), new THREE.Vector2(0.33, 0.28), new THREE.Vector2(0.24, 0.42), new THREE.Vector2(0.08, 0.47),
  ], 28)
  const ringGeo = new THREE.TorusGeometry(0.18, 0.009, 6, 28)
  const wireGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.36, 6)
  const flameGeo = new THREE.ConeGeometry(0.055, 0.16, 12)
  const hitGeo = new THREE.PlaneGeometry(3.8, 3.8)
  const emberCount = isMobile ? 36 : 64
  const emberSeeds = Array.from({ length: emberCount }, (_, i) => ({
    angle: seeded(i, 3) * Math.PI * 2, radius: 0.04 + seeded(i, 4) * 0.16, speed: 0.35 + seeded(i, 5) * 0.55, offset: seeded(i, 6),
  }))
  const emberGeo = new THREE.BufferGeometry()
  emberGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(emberCount * 3), 3))
  const bodyMat = new THREE.MeshBasicMaterial({ map: paperTex, color: '#ffdfb0', transparent: true, opacity: 0.96, side: THREE.DoubleSide, toneMapped: false })
  const wireMat = new THREE.MeshBasicMaterial({ color: '#3b2412' })
  const flameMat = new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
  const emberMat = new THREE.PointsMaterial({ size: 0.055, map: emberTex, color: '#F2B872', transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
  return { paperTex, emberTex, bodyGeo, ringGeo, wireGeo, flameGeo, hitGeo, emberGeo, emberSeeds, bodyMat, wireMat, flameMat, emberMat }
}

export type LanternResources = ReturnType<typeof createLanternResources>

export function disposeLanternResources(res: LanternResources): void {
  res.paperTex.dispose(); res.emberTex.dispose(); res.bodyGeo.dispose(); res.ringGeo.dispose()
  res.wireGeo.dispose(); res.flameGeo.dispose(); res.hitGeo.dispose(); res.emberGeo.dispose()
  res.bodyMat.dispose(); res.wireMat.dispose(); res.flameMat.dispose(); res.emberMat.dispose()
}
