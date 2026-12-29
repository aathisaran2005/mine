import { useEffect, useRef } from 'react'
import type { SceneStage } from '../types'

const STAGES: SceneStage[] = ['hero', 'gallery', 'finale']
const WHEEL_COOLDOWN_MS = 750

const insideLetterScroll = (target: EventTarget | null) =>
  Boolean((target as HTMLElement | null)?.closest?.('[data-letter-scroll]'))

export function useStageNavigation(
  stage: SceneStage,
  blocked: boolean,
  onStageChange: (next: SceneStage) => void,
) {
  const lastSwitchRef = useRef(0)
  const touchStartYRef = useRef<number | null>(null)
  const stageRef = useRef(stage)
  const blockedRef = useRef(blocked)

  useEffect(() => { stageRef.current = stage }, [stage])
  useEffect(() => { blockedRef.current = blocked }, [blocked])

  useEffect(() => {
    const stepStage = (dir: 1 | -1) => {
      if (blockedRef.current) return
      const now = Date.now()
      if (now - lastSwitchRef.current < WHEEL_COOLDOWN_MS) return
      const next = STAGES[STAGES.indexOf(stageRef.current) + dir]
      if (!next) return
      lastSwitchRef.current = now
      onStageChange(next)
    }

    const onWheel = (e: WheelEvent) => {
      if (blockedRef.current || insideLetterScroll(e.target) || Math.abs(e.deltaY) < 24) return
      stepStage(e.deltaY > 0 ? 1 : -1)
    }
    const onTouchStart = (e: TouchEvent) => {
      if (blockedRef.current || insideLetterScroll(e.target)) {
        touchStartYRef.current = null
        return
      }
      touchStartYRef.current = e.touches[0]?.clientY ?? null
    }
    const onTouchEnd = (e: TouchEvent) => {
      if (blockedRef.current || touchStartYRef.current === null) return
      const endY = e.changedTouches[0]?.clientY
      if (typeof endY === 'number' && Math.abs(touchStartYRef.current - endY) > 48) {
        stepStage(touchStartYRef.current - endY > 0 ? 1 : -1)
      }
      touchStartYRef.current = null
    }

    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
    }
  }, [onStageChange])
}
