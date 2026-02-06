import { useMemo } from 'react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import type { Scenario, UserProfile } from '@/types'
import { runProjection } from '@/engine/projection'
import { formatCompactCurrency, formatCurrency } from '@/utils/format'
import Card from '@/components/ui/Card'

const COLORS = ['#6366f1', '#10b981', '#f59e0b']

interface ScenarioOverlayChartProps {
  scenarios: Scenario[]
  profile: UserProfile
}

export default function ScenarioOverlayChart({ scenarios, profile }: ScenarioOverlayChartProps) {
  const chartData = useMemo(() => {
    const projections = scenarios.map((s) => ({
      scenario: s,
      data: runProjection(s, profile),
    }))

    const maxLen = Math.max(...projections.map((p) => p.data.length))
    const rows: Record<string, number | string>[] = []

    for (let i = 0; i < maxLen; i++) {
      const row: Record<string, number | string> = {}
      for (const { scenario, data } of projections) {
        if (i < data.length) {
          row.year = data[i].year
          row.age = data[i].age
          row[scenario.name] = data[i].totalPortfolio
        }
      }
      if (row.year) rows.push(row)
    }
    return rows
  }, [scenarios, profile])

  if (chartData.length === 0) return null

  return (
    <Card>
      <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Portfolio Comparison</h3>
      <ResponsiveContainer width="100%" height={350}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.5} />
          <XAxis
            dataKey="year"
            tick={{ fontSize: 12, fill: '#9ca3af' }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v) => formatCompactCurrency(v)}
            tick={{ fontSize: 12, fill: '#9ca3af' }}
            tickLine={false}
            axisLine={false}
            width={70}
          />
          <Tooltip
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null
              return (
                <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-lg dark:border-gray-700 dark:bg-gray-800">
                  <p className="mb-2 text-sm font-semibold text-gray-900 dark:text-white">Year {label}</p>
                  {payload.map((entry, i) => (
                    <div key={i} className="flex items-center justify-between gap-6 text-xs">
                      <span className="flex items-center gap-1.5">
                        <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                        <span className="text-gray-600 dark:text-gray-400">{entry.name}</span>
                      </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {formatCurrency(entry.value as number)}
                      </span>
                    </div>
                  ))}
                </div>
              )
            }}
          />
          <Legend />
          {scenarios.map((s, i) => (
            <Line
              key={s.id}
              type="monotone"
              dataKey={s.name}
              stroke={COLORS[i % COLORS.length]}
              strokeWidth={2}
              dot={false}
              animationDuration={800}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </Card>
  )
}
