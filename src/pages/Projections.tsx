import { useState, useMemo } from 'react'
import { BarChart3 } from 'lucide-react'
import PageWrapper from '@/components/layout/PageWrapper'
import Card from '@/components/ui/Card'
import EmptyState from '@/components/ui/EmptyState'
import Tooltip from '@/components/ui/Tooltip'
import ProjectionChart from '@/components/charts/ProjectionChart'
import MonteCarloChart from '@/components/charts/MonteCarloChart'
import { useProjection } from '@/hooks/useProjection'
import { useMonteCarlo } from '@/hooks/useMonteCarlo'
import { useStore } from '@/store/useStore'
import { formatCurrency, formatPercent, formatCompactCurrency } from '@/utils/format'
import { useNavigate } from 'react-router-dom'

export default function Projections() {
  const projection = useProjection()
  const accounts = useStore((s) => s.getActiveAccounts())
  const scenario = useStore((s) => s.getActiveScenario())
  const profile = useStore((s) => s.userProfile)
  const navigate = useNavigate()

  const [mode, setMode] = useState<'stacked' | 'lines'>('stacked')
  const [showInflationAdjusted, setShowInflationAdjusted] = useState(false)
  const [showMonteCarlo, setShowMonteCarlo] = useState(false)
  const [yearRange, setYearRange] = useState<[number, number]>([0, 0])

  const mcResult = useMonteCarlo(showMonteCarlo)

  const enabledAccounts = accounts.filter((a) => a.enabled)

  // Set initial year range
  useMemo(() => {
    if (projection.length > 0 && yearRange[1] === 0) {
      setYearRange([projection[0].year, projection[projection.length - 1].year])
    }
  }, [projection, yearRange])

  const filteredData = useMemo(() => {
    if (yearRange[1] === 0) return projection
    return projection.filter((p) => p.year >= yearRange[0] && p.year <= yearRange[1])
  }, [projection, yearRange])

  if (enabledAccounts.length === 0) {
    return (
      <PageWrapper title="Projections" subtitle="View your portfolio growth projections">
        <EmptyState
          icon={BarChart3}
          title="No data to project"
          description="Add and enable accounts to see portfolio projections."
          actionLabel="Add Accounts"
          onAction={() => navigate('/accounts')}
        />
      </PageWrapper>
    )
  }

  return (
    <PageWrapper title="Projections" subtitle="View your portfolio growth projections">
      <div className="space-y-6">
        {/* Controls */}
        <Card>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex rounded-lg border border-gray-200 p-0.5 dark:border-gray-700">
              <button
                onClick={() => setMode('stacked')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  mode === 'stacked'
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-400'
                }`}
              >
                Stacked Area
              </button>
              <button
                onClick={() => setMode('lines')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  mode === 'lines'
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-400'
                }`}
              >
                Individual Lines
              </button>
            </div>
            <div className="flex rounded-lg border border-gray-200 p-0.5 dark:border-gray-700">
              <button
                onClick={() => setShowInflationAdjusted(false)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  !showInflationAdjusted
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-400'
                }`}
              >
                Nominal $
              </button>
              <button
                onClick={() => setShowInflationAdjusted(true)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  showInflationAdjusted
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-400'
                }`}
              >
                Real $
              </button>
            </div>
            <div className="flex rounded-lg border border-gray-200 p-0.5 dark:border-gray-700">
              <button
                onClick={() => setShowMonteCarlo(false)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  !showMonteCarlo
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-400'
                }`}
              >
                Deterministic
              </button>
              <button
                onClick={() => setShowMonteCarlo(true)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  showMonteCarlo
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-400'
                }`}
              >
                Monte Carlo
              </button>
            </div>
            {projection.length > 0 && (
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span>{yearRange[0]}</span>
                <input
                  type="range"
                  min={projection[0].year}
                  max={projection[projection.length - 1].year}
                  value={yearRange[1]}
                  onChange={(e) => setYearRange([yearRange[0], parseInt(e.target.value)])}
                  className="w-32"
                />
                <span>{yearRange[1]}</span>
              </div>
            )}
          </div>
        </Card>

        {/* Monte Carlo Results Summary */}
        {showMonteCarlo && mcResult && (
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <div className="flex items-center gap-1">
                <p className="text-sm text-gray-500 dark:text-gray-400">Success Rate</p>
                <Tooltip content="Percentage of simulations where portfolio lasts to life expectancy" />
              </div>
              <p className={`mt-1 text-2xl font-bold ${
                mcResult.successRate >= 0.9 ? 'text-green-600 dark:text-green-400' :
                mcResult.successRate >= 0.7 ? 'text-amber-600 dark:text-amber-400' :
                'text-red-600 dark:text-red-400'
              }`}>
                {formatPercent(mcResult.successRate * 100)}
              </p>
              <p className="mt-1 text-xs text-gray-400">{mcResult.simulations} simulations</p>
            </Card>
            <Card>
              <p className="text-sm text-gray-500 dark:text-gray-400">Median Ending Value</p>
              <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
                {formatCompactCurrency(mcResult.medianEndingValue)}
              </p>
              <p className="mt-1 text-xs text-gray-400">50th percentile at age {profile.lifeExpectancy}</p>
            </Card>
            <Card>
              <p className="text-sm text-gray-500 dark:text-gray-400">Worst Case (10th %ile)</p>
              <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
                {formatCompactCurrency(mcResult.percentiles.p10[mcResult.percentiles.p10.length - 1] ?? 0)}
              </p>
              <p className="mt-1 text-xs text-gray-400">10th percentile outcome</p>
            </Card>
          </div>
        )}

        {/* Chart */}
        <Card>
          {showMonteCarlo && mcResult ? (
            <MonteCarloChart
              mcResult={mcResult}
              projection={filteredData}
              height={450}
            />
          ) : (
            <ProjectionChart
              data={filteredData}
              accounts={enabledAccounts}
              lifeEvents={scenario?.lifeEvents ?? []}
              mode={mode}
              showInflationAdjusted={showInflationAdjusted}
              height={450}
            />
          )}
        </Card>

        {/* Data Table */}
        <Card padding={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800">
                  <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Year</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Age</th>
                  <th className="px-4 py-3 text-right font-medium text-gray-500 dark:text-gray-400">Portfolio</th>
                  <th className="px-4 py-3 text-right font-medium text-gray-500 dark:text-gray-400">Contributions</th>
                  <th className="px-4 py-3 text-right font-medium text-gray-500 dark:text-gray-400">Growth</th>
                  <th className="px-4 py-3 text-right font-medium text-gray-500 dark:text-gray-400">Withdrawals</th>
                  <th className="px-4 py-3 text-right font-medium text-gray-500 dark:text-gray-400">Tax Rate</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((row) => (
                  <tr
                    key={row.year}
                    className="border-b border-gray-100 hover:bg-gray-50 dark:border-gray-800/50 dark:hover:bg-gray-800/50"
                  >
                    <td className="px-4 py-2.5 font-medium text-gray-900 dark:text-white">{row.year}</td>
                    <td className="px-4 py-2.5 text-gray-600 dark:text-gray-400">{row.age}</td>
                    <td className="px-4 py-2.5 text-right font-medium text-gray-900 dark:text-white">
                      {formatCurrency(showInflationAdjusted ? row.realPortfolioValue : row.totalPortfolio)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-green-600 dark:text-green-400">
                      {row.totalContributions > 0 ? `+${formatCurrency(row.totalContributions)}` : '-'}
                    </td>
                    <td className="px-4 py-2.5 text-right text-blue-600 dark:text-blue-400">
                      {row.totalGrowth > 0 ? `+${formatCurrency(row.totalGrowth)}` : formatCurrency(row.totalGrowth)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-red-600 dark:text-red-400">
                      {row.totalWithdrawals > 0 ? `-${formatCurrency(row.totalWithdrawals)}` : '-'}
                    </td>
                    <td className="px-4 py-2.5 text-right text-gray-600 dark:text-gray-400">
                      {formatPercent(row.effectiveTaxRate * 100)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </PageWrapper>
  )
}
