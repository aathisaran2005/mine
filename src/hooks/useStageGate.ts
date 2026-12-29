import { useCallback, useEffect, useRef, useState } from 'react'
import type { SceneStage } from '../types'

type GateStage = 'gallery' | 'finale'

export function useStageGate(
  currentStage: SceneStage,
  onCommitStage: (next: SceneStage) => void,
) {
  const [pendingStage, setPendingStage] = useState<GateStage | null>(null)
  const [visitedStages, setVisitedStages] = useState<Record<GateStage, boolean>>({
    gallery: false,
    finale: false,
  })
  const stageRef = useRef(currentStage)
  const pendingRef = useRef<GateStage | null>(null)

  useEffect(() => {
    stageRef.current = currentStage
  }, [currentStage])

  const requestStage = useCallback(
    (target: SceneStage) => {
      if (target === 'hero') {
        pendingRef.current = null
        setPendingStage(null)
        onCommitStage('hero')
        return
      }
      if (target === stageRef.current) return
      pendingRef.current = target
      setPendingStage(target)
    },
    [onCommitStage],
  )

  const completeGate = useCallback(() => {
    const current = pendingRef.current
    if (!current) return
    pendingRef.current = null
    setPendingStage(null)
    setVisitedStages((prev) => (prev[current] ? prev : { ...prev, [current]: true }))
    onCommitStage(current)
  }, [onCommitStage])

  const cancelGate = useCallback(() => {
    pendingRef.current = null
    setPendingStage(null)
  }, [])

  const isQuickMode = pendingStage ? visitedStages[pendingStage] : false

  return { pendingStage, isQuickMode, requestStage, completeGate, cancelGate }
}
