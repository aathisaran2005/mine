import { useCallback, useEffect, useRef, useState } from 'react'
import type { MemoryItem, SceneStage } from '../types'

const DRAG_THRESHOLD_PX = 8
const DRAG_SENSITIVITY = 0.0085

export function useGalleryControls(memories: MemoryItem[], stage: SceneStage) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [isFlipped, setIsFlipped] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  const spiralIndexRef = useRef(0)
  const velocityRef = useRef(0)
  const didDragRef = useRef(false)
  const count = memories.length

  const selectMemory = useCallback(
    (id: string) => {
      const idx = memories.findIndex((m) => m.id === id)
      if (idx === -1) return
      velocityRef.current = 0
      spiralIndexRef.current = idx
      setActiveIndex(idx)
      setSelectedId(id)
      setIsFlipped(false)
    },
    [memories],
  )

  const toggleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev)
  }, [])

  const closeMemory = useCallback(() => {
    setIsFlipped(false)
    setSelectedId(null)
  }, [])

  const stepMemory = useCallback(
    (dir: -1 | 1) => {
      if (count === 0) return
      velocityRef.current = 0
      const base = Math.round(spiralIndexRef.current)
      const nextIdx = (base + dir + count) % count
      spiralIndexRef.current = nextIdx
      setActiveIndex(nextIdx)
      if (selectedId !== null) {
        setSelectedId(memories[nextIdx].id)
        setIsFlipped(false)
      }
    },
    [count, memories, selectedId],
  )

  useEffect(() => {
    if (stage !== 'gallery' || selectedId !== null) return

    let dragging = false
    let axis: 'x' | 'y' | null = null
    let startX = 0
    let startY = 0
    let lastX = 0
    let lastTime = 0

    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement | null)?.closest('button, nav')) return
      dragging = true
      axis = null
      didDragRef.current = false
      startX = e.clientX
      startY = e.clientY
      lastX = e.clientX
      lastTime = performance.now()
      velocityRef.current = 0
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return
      const dxTotal = e.clientX - startX
      const dyTotal = e.clientY - startY

      if (axis === null) {
        if (Math.abs(dxTotal) < DRAG_THRESHOLD_PX && Math.abs(dyTotal) < DRAG_THRESHOLD_PX) return
        axis = Math.abs(dxTotal) >= Math.abs(dyTotal) ? 'x' : 'y'
        if (axis === 'x') didDragRef.current = true
      }

      if (axis !== 'x') return

      const dx = e.clientX - lastX
      const now = performance.now()
      const dtSec = Math.max((now - lastTime) / 1000, 0.008)
      const deltaIdx = -dx * DRAG_SENSITIVITY

      spiralIndexRef.current = Math.min(Math.max(spiralIndexRef.current + deltaIdx, 0), count - 1)
      velocityRef.current = Math.min(Math.max(deltaIdx / dtSec, -14), 14)

      lastX = e.clientX
      lastTime = now
    }

    const onPointerUp = () => {
      dragging = false
      axis = null
      if (didDragRef.current) {
        window.setTimeout(() => {
          didDragRef.current = false
        }, 60)
      }
    }

    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
    }
  }, [count, selectedId, stage])

  return {
    selectedId: stage === 'gallery' ? selectedId : null,
    isFlipped: stage === 'gallery' ? isFlipped : false,
    activeIndex,
    setActiveIndex,
    spiralIndexRef,
    velocityRef,
    didDragRef,
    selectMemory,
    toggleFlip,
    closeMemory,
    stepMemory,
  }
}
