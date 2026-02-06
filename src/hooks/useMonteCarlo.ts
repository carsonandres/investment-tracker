import { useMemo } from 'react'
import { useStore } from '@/store/useStore'
import { runMonteCarlo } from '@/engine/monteCarlo'
import type { MonteCarloResult } from '@/types'

export function useMonteCarlo(enabled: boolean): MonteCarloResult | null {
  const scenario = useStore((s) => {
    return s.scenarios.find((sc) => sc.id === s.activeScenarioId)
  })
  const profile = useStore((s) => s.userProfile)
  const simCount = useStore((s) => s.settings.monteCarloSimulations)

  return useMemo(() => {
    if (!enabled || !scenario) return null
    return runMonteCarlo(scenario, profile, simCount)
  }, [enabled, scenario, profile, simCount])
}
