import { DollarSign, Target, Clock, TrendingUp, CalendarCheck, ShieldCheck } from 'lucide-react'
import MetricCard from '@/components/charts/MetricCard'
import { formatCurrency, formatCompactCurrency } from '@/utils/format'
import type { ProjectionYear } from '@/types'
import { useStore } from '@/store/useStore'

interface MetricsGridProps {
  projection: ProjectionYear[]
}

export default function MetricsGrid({ projection }: MetricsGridProps) {
  const profile = useStore((s) => s.userProfile)

  if (projection.length === 0) {
    return null
  }

  const currentYear = projection[0]
  const retirementIdx = projection.findIndex((p) => p.age >= profile.retirementAge)
  const atRetirement = retirementIdx >= 0 ? projection[retirementIdx] : null

  // Total Portfolio Value
  const totalPortfolio = currentYear.totalPortfolio

  // Projected Monthly Income at retirement
  const projectedMonthly = atRetirement
    ? (atRetirement.totalPortfolio * profile.safeWithdrawalRate / 100) / 12 + (atRetirement.socialSecurityIncome / 12)
    : 0

  // FIRE Number
  const fireNumber = profile.annualExpenses * 25

  // Years to FIRE
  const fireIdx = projection.findIndex((p) => p.totalPortfolio >= fireNumber)
  const yearsToFire = fireIdx >= 0 ? fireIdx : null

  // Years to Retirement
  const yearsToRetirement = Math.max(0, profile.retirementAge - profile.currentAge)

  // Portfolio Survival Age
  const depletionIdx = projection.findIndex((p, i) => i > 0 && p.totalPortfolio <= 0)
  const survivalAge = depletionIdx >= 0 ? projection[depletionIdx].age : profile.lifeExpectancy

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <MetricCard
        title="Total Portfolio"
        value={formatCompactCurrency(totalPortfolio)}
        subtitle={`${formatCurrency(totalPortfolio)}`}
        icon={DollarSign}
        color="text-primary-600 dark:text-primary-400"
      />
      <MetricCard
        title="Projected Monthly Income"
        value={formatCurrency(projectedMonthly)}
        subtitle="At retirement (SWR + SS)"
        icon={TrendingUp}
        color="text-green-600 dark:text-green-400"
      />
      <MetricCard
        title="FIRE Number"
        value={formatCompactCurrency(fireNumber)}
        subtitle={yearsToFire !== null ? `${yearsToFire} years away` : 'Not yet reachable'}
        icon={Target}
        color="text-amber-600 dark:text-amber-400"
      />
      <MetricCard
        title="Years to Retirement"
        value={String(yearsToRetirement)}
        subtitle={`Age ${profile.retirementAge}`}
        icon={CalendarCheck}
        color="text-blue-600 dark:text-blue-400"
      />
      <MetricCard
        title="Portfolio Survives To"
        value={`Age ${survivalAge}`}
        subtitle={survivalAge >= profile.lifeExpectancy ? 'Outlasts your plan' : 'May run short'}
        icon={ShieldCheck}
        color={survivalAge >= profile.lifeExpectancy ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}
        trend={survivalAge >= profile.lifeExpectancy ? 'up' : 'down'}
      />
      <MetricCard
        title="Years to FIRE"
        value={yearsToFire !== null ? String(yearsToFire) : 'N/A'}
        subtitle={yearsToFire !== null ? `Target: ${formatCompactCurrency(fireNumber)}` : 'Add accounts to calculate'}
        icon={Clock}
        color="text-purple-600 dark:text-purple-400"
      />
    </div>
  )
}
