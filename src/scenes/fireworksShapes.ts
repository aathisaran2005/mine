export type BurstShape = 'sphere' | 'heart' | 'letterP'

export function sampleShapeVelocity(
  shape: BurstShape,
  i: number,
  total: number,
  isMobile: boolean,
): [number, number, number] {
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
      px = -0.42
      py = -0.95 + (u / 0.42) * 1.9
    } else if (u < 0.56) {
      px = -0.42 + ((u - 0.42) / 0.14) * 0.5
      py = 0.95
    } else if (u < 0.86) {
      const a = Math.PI / 2 - ((u - 0.56) / 0.3) * Math.PI
      px = 0.08 + Math.cos(a) * 0.5
      py = 0.45 + Math.sin(a) * 0.5
    } else {
      px = 0.08 - ((u - 0.86) / 0.14) * 0.5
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
