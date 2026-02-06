import PageWrapper from '@/components/layout/PageWrapper'
import MetricsGrid from '@/components/dashboard/MetricsGrid'
import PortfolioChart from '@/components/dashboard/PortfolioChart'
import EmptyState from '@/components/ui/EmptyState'
import { useProjection } from '@/hooks/useProjection'
import { useStore } from '@/store/useStore'
import { LayoutDashboard } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function Dashboard() {
  const projection = useProjection()
  const accounts = useStore((s) => s.getActiveAccounts())
  const scenario = useStore((s) => s.getActiveScenario())
  const navigate = useNavigate()

  const enabledAccounts = accounts.filter((a) => a.enabled)

  if (enabledAccounts.length === 0) {
    return (
      <PageWrapper title="Dashboard" subtitle="Your retirement planning overview">
        <EmptyState
          icon={LayoutDashboard}
          title="Welcome to RetireWise"
          description="Add your first account to start seeing projections and metrics."
          actionLabel="Add Accounts"
          onAction={() => navigate('/accounts')}
        />
      </PageWrapper>
    )
  }

  return (
    <PageWrapper title="Dashboard" subtitle="Your retirement planning overview">
      <div className="space-y-6">
        <MetricsGrid projection={projection} />
        <PortfolioChart
          projection={projection}
          accounts={enabledAccounts}
          lifeEvents={scenario?.lifeEvents ?? []}
        />
      </div>
    </PageWrapper>
  )
}
