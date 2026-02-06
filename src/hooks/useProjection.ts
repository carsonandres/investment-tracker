import { useMemo } from 'react'
import { useStore } from '@/store/useStore'
import { runProjection } from '@/engine/projection'
import type { ProjectionYear } from '@/types'

export function useProjection(): ProjectionYear[] {
  const scenario = useStore((s) => {
    return s.scenarios.find((sc) => sc.id === s.activeScenarioId)
  })
  const profile = useStore((s) => s.userProfile)

  return useMemo(() => {
    if (!scenario) return []
    return runProjection(scenario, profile)
  }, [scenario, profile])
}
