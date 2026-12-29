import { useEffect, useRef } from 'react'
import { useIsMobile } from '../hooks/useIsMobile'

interface Speck {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
  color: string
}

const COLORS = ['#F5F2EB', '#E6C27A', '#F2B872']

export function StardustTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isMobile = useIsMobile()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const maxParticles = isMobile ? 45 : 80
    const particles: Speck[] = []
    let width = 0
    let height = 0
    let rafId = 0
    let lastTime = performance.now()
    let lastEmit = 0

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const emit = (x: number, y: number, count: number) => {
      for (let i = 0; i < count; i++) {
        if (particles.length >= maxParticles) particles.shift()
        const angle = Math.random() * Math.PI * 2
        const speed = 10 + Math.random() * 28
        particles.push({
          x: x + (Math.random() - 0.5) * 6,
          y: y + (Math.random() - 0.5) * 6,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 12,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.4,
          size: 1.1 + Math.random() * 1.9,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
        })
      }
    }

    const onMove = (e: PointerEvent) => {
      const now = performance.now()
      if (now - lastEmit < 28) return
      lastEmit = now
      emit(e.clientX, e.clientY, isMobile ? 1 : 2)
    }

    const onDown = (e: PointerEvent) => emit(e.clientX, e.clientY, isMobile ? 5 : 8)

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now
      ctx.clearRect(0, 0, width, height)
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.life += dt
        if (p.life >= p.maxLife) {
          particles.splice(i, 1)
          continue
        }
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.vx *= 0.96
        p.vy *= 0.96
        const alpha = Math.pow(1 - p.life / p.maxLife, 1.5) * 0.85
        ctx.globalAlpha = alpha
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      rafId = window.requestAnimationFrame(tick)
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [isMobile])

  return (
    <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-20 h-full w-full" />
  )
}
