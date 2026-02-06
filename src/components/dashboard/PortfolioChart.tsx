import type { ProjectionYear, Account, LifeEvent } from '@/types'
import ProjectionChart from '@/components/charts/ProjectionChart'
import Card from '@/components/ui/Card'

interface PortfolioChartProps {
  projection: ProjectionYear[]
  accounts: Account[]
  lifeEvents: LifeEvent[]
}

export default function PortfolioChart({ projection, accounts, lifeEvents }: PortfolioChartProps) {
  return (
    <Card>
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Portfolio Growth
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Projected portfolio value over time
        </p>
      </div>
      <ProjectionChart
        data={projection}
        accounts={accounts}
        lifeEvents={lifeEvents}
        mode="stacked"
        height={350}
      />
    </Card>
  )
}
