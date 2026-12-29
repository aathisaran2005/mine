import { useCallback, useEffect, useRef, useState } from 'react'

interface Point {
  x: number
  y: number
}

interface UseMatchDragOptions {
  onStrike: () => void
  onIgniteCandle: (index: number) => void
  onAllLit: () => void
}

const clamp = (v: number, min: number, max: number) =>
  Math.min(Math.max(v, min), max)

export function useMatchDrag({
  onStrike,
  onIgniteCandle,
  onAllLit,
}: UseMatchDragOptions) {
  const [isLit, setIsLit] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [sparking, setSparking] = useState(false)
  const [litCandles, setLitCandles] = useState([false, false, false])
  const [pos, setPos] = useState<Point>(() =>
    typeof window !== 'undefined'
      ? { x: window.innerWidth / 2, y: window.innerHeight - 118 }
      : { x: 195, y: 700 },
  )
  const [wickCenters, setWickCenters] = useState<Point[]>([])

  const strikerRef = useRef<HTMLDivElement | null>(null)
  const wick0 = useRef<HTMLDivElement | null>(null)
  const wick1 = useRef<HTMLDivElement | null>(null)
  const wick2 = useRef<HTMLDivElement | null>(null)
  const wickRefs = useRef([wick0, wick1, wick2])

  const dragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    moved: false,
    strikeTravel: 0,
  })
  const litRef = useRef(false)
  const candlesRef = useRef([false, false, false])
  const completedRef = useRef(false)

  const measureWicks = useCallback(() => {
    const centers = wickRefs.current.map((ref) => {
      const r = ref.current?.getBoundingClientRect()
      return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: 0, y: 0 }
    })
    setWickCenters(centers)
  }, [])

  useEffect(() => {
    measureWicks()
    const onResize = () => {
      measureWicks()
      if (!dragRef.current.active && !litRef.current) {
        setPos({ x: window.innerWidth / 2, y: window.innerHeight - 118 })
      }
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [measureWicks])

  const igniteMatch = useCallback(() => {
    if (litRef.current) return
    litRef.current = true
    setIsLit(true)
    setSparking(true)
    onStrike()
    window.setTimeout(() => setSparking(false), 320)
  }, [onStrike])

  const checkCandleHits = useCallback(
    (tip: Point) => {
      const radius = window.innerWidth < 640 ? 46 : 56
      wickRefs.current.forEach((ref, i) => {
        if (candlesRef.current[i]) return
        const r = ref.current?.getBoundingClientRect()
        if (!r) return
        const cx = r.left + r.width / 2
        const cy = r.top + r.height / 2
        if (Math.hypot(tip.x - cx, tip.y - cy) <= radius) {
          const next = [...candlesRef.current]
          next[i] = true
          candlesRef.current = next
          setLitCandles(next)
          onIgniteCandle(i)
          if (next.every(Boolean) && !completedRef.current) {
            completedRef.current = true
            onAllLit()
          }
        }
      })
    },
    [onAllLit, onIgniteCandle],
  )

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      e.preventDefault()
      e.currentTarget.setPointerCapture(e.pointerId)
      dragRef.current = {
        active: true,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        moved: false,
        strikeTravel: 0,
      }
      setIsDragging(true)
      if (litRef.current) {
        const nextPos = {
          x: clamp(e.clientX, 20, window.innerWidth - 20),
          y: clamp(e.clientY - 26, 24, window.innerHeight - 24),
        }
        setPos(nextPos)
        checkCandleHits(nextPos)
      }
    },
    [checkCandleHits],
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!dragRef.current.active) return
      const dx = e.clientX - dragRef.current.lastX
      dragRef.current.lastX = e.clientX
      if (
        Math.hypot(e.clientX - dragRef.current.startX, e.clientY - dragRef.current.startY) >
        8
      ) {
        dragRef.current.moved = true
      }

      const nextPos = {
        x: clamp(e.clientX, 20, window.innerWidth - 20),
        y: clamp(e.clientY - 26, 24, window.innerHeight - 24),
      }
      setPos(nextPos)

      if (!litRef.current) {
        const sr = strikerRef.current?.getBoundingClientRect()
        if (
          sr &&
          e.clientX >= sr.left - 16 &&
          e.clientX <= sr.right + 16 &&
          e.clientY >= sr.top - 28 &&
          e.clientY <= sr.bottom + 28
        ) {
          dragRef.current.strikeTravel += Math.abs(dx)
          if (dragRef.current.strikeTravel >= 28) {
            igniteMatch()
          }
        }
      } else {
        checkCandleHits(nextPos)
      }
    },
    [checkCandleHits, igniteMatch],
  )

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!dragRef.current.active) return
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId)
      }
      const wasTap = !dragRef.current.moved
      dragRef.current.active = false
      setIsDragging(false)

      if (!litRef.current) {
        if (wasTap) {
          igniteMatch()
        } else {
          setPos({ x: window.innerWidth / 2, y: window.innerHeight - 118 })
        }
      }
    },
    [igniteMatch],
  )

  return {
    isLit,
    isDragging,
    sparking,
    litCandles,
    pos,
    wickCenters,
    strikerRef,
    wickRefs: [wick0, wick1, wick2] as const,
    igniteMatch,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  }
}
