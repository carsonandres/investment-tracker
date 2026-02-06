import { useMemo } from 'react'
import type { Scenario, UserProfile } from '@/types'
import { runProjection } from '@/engine/projection'
import { formatCurrency, formatCompactCurrency } from '@/utils/format'
import Card from '@/components/ui/Card'

interface ScenarioCompareProps {
  scenarios: Scenario[]
  profile: UserProfile
}

export default function ScenarioCompare({ scenarios, profile }: ScenarioCompareProps) {
  const comparisons = useMemo(() => {
    return scenarios.map((scenario) => {
      const projection = runProjection(scenario, profile)
      const retirementIdx = projection.findIndex((p) => p.age >= profile.retirementAge)
      const atRetirement = retirementIdx >= 0 ? projection[retirementIdx] : null

      return {
        scenario,
        currentTotal: projection[0]?.totalPortfolio ?? 0,
        atRetirement: atRetirement?.totalPortfolio ?? 0,
        monthlyIncome: atRetirement
          ? (atRetirement.totalPortfolio * profile.safeWithdrawalRate / 100) / 12
          : 0,
        survivalAge: (() => {
          const idx = projection.findIndex((p, i) => i > 0 && p.totalPortfolio <= 0)
          return idx >= 0 ? projection[idx].age : profile.lifeExpectancy
        })(),
      }
    })
  }, [scenarios, profile])

  if (comparisons.length < 2) {
    return (
      <Card>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Create at least 2 scenarios to compare them.
        </p>
      </Card>
    )
  }

  return (
    <Card padding={false}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-800">
              <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Metric</th>
              {comparisons.map((c) => (
                <th key={c.scenario.id} className="px-4 py-3 text-right font-medium text-gray-900 dark:text-white">
                  {c.scenario.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-gray-100 dark:border-gray-800/50">
              <td className="px-4 py-2.5 text-gray-600 dark:text-gray-400">Accounts</td>
              {comparisons.map((c) => (
                <td key={c.scenario.id} className="px-4 py-2.5 text-right font-medium text-gray-900 dark:text-white">
                  {c.scenario.accounts.filter((a) => a.enabled).length}
                </td>
              ))}
            </tr>
            <tr className="border-b border-gray-100 dark:border-gray-800/50">
              <td className="px-4 py-2.5 text-gray-600 dark:text-gray-400">Current Portfolio</td>
              {comparisons.map((c) => (
                <td key={c.scenario.id} className="px-4 py-2.5 text-right font-medium text-gray-900 dark:text-white">
                  {formatCompactCurrency(c.currentTotal)}
                </td>
              ))}
            </tr>
            <tr className="border-b border-gray-100 dark:border-gray-800/50">
              <td className="px-4 py-2.5 text-gray-600 dark:text-gray-400">At Retirement</td>
              {comparisons.map((c) => (
                <td key={c.scenario.id} className="px-4 py-2.5 text-right font-medium text-gray-900 dark:text-white">
                  {formatCompactCurrency(c.atRetirement)}
                </td>
              ))}
            </tr>
            <tr className="border-b border-gray-100 dark:border-gray-800/50">
              <td className="px-4 py-2.5 text-gray-600 dark:text-gray-400">Monthly Income</td>
              {comparisons.map((c) => (
                <td key={c.scenario.id} className="px-4 py-2.5 text-right font-medium text-gray-900 dark:text-white">
                  {formatCurrency(c.monthlyIncome)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-4 py-2.5 text-gray-600 dark:text-gray-400">Survives To</td>
              {comparisons.map((c) => (
                <td key={c.scenario.id} className="px-4 py-2.5 text-right font-medium text-gray-900 dark:text-white">
                  Age {c.survivalAge}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </Card>
  )
}
