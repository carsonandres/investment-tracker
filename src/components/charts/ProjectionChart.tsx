import { useState, useMemo } from 'react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts'
import type { ProjectionYear, Account, LifeEvent } from '@/types'
import { accountColors } from '@/utils/colors'
import { formatCompactCurrency } from '@/utils/format'
import CustomTooltip from './CustomTooltip'
import ChartLegend from './ChartLegend'

interface ProjectionChartProps {
  data: ProjectionYear[]
  accounts: Account[]
  lifeEvents?: LifeEvent[]
  mode?: 'stacked' | 'lines'
  showInflationAdjusted?: boolean
  height?: number
}

export default function ProjectionChart({
  data,
  accounts,
  lifeEvents = [],
  mode = 'stacked',
  showInflationAdjusted = false,
  height = 400,
}: ProjectionChartProps) {
  const enabledAccounts = accounts.filter((a) => a.enabled)
  const [hiddenAccounts, setHiddenAccounts] = useState<Set<string>>(new Set())

  const toggleAccount = (name: string) => {
    setHiddenAccounts((prev) => {
      const next = new Set(prev)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })
  }

  const chartData = useMemo(() => {
    return data.map((row) => {
      const entry: Record<string, number> = { year: row.year, age: row.age }
      for (const account of enabledAccounts) {
        const value = row.accounts[account.id] ?? 0
        const adjusted = showInflationAdjusted ? value / row.inflationFactor : value
        entry[account.name] = Math.max(0, adjusted)
      }
      entry.total = showInflationAdjusted ? row.realPortfolioValue : row.totalPortfolio
      return entry
    })
  }, [data, enabledAccounts, showInflationAdjusted])

  const legendItems = enabledAccounts.map((a) => ({
    name: a.name,
    color: accountColors[a.accountType].hex,
    visible: !hiddenAccounts.has(a.name),
  }))

  const visibleAccounts = enabledAccounts.filter((a) => !hiddenAccounts.has(a.name))

  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-gray-400">
        Add accounts to see projections
      </div>
    )
  }

  const Chart = mode === 'stacked' ? AreaChart : LineChart

  return (
    <div>
      <div className="mb-4">
        <ChartLegend items={legendItems} onToggle={toggleAccount} />
      </div>
      <ResponsiveContainer width="100%" height={height}>
        <Chart data={chartData}>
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
          <Tooltip content={<CustomTooltip />} />

          {lifeEvents.map((event) => (
            <ReferenceLine
              key={event.id}
              x={event.year}
              stroke="#6b7280"
              strokeDasharray="4 4"
              label={{
                value: event.name,
                position: 'top',
                fontSize: 10,
                fill: '#6b7280',
              }}
            />
          ))}

          {mode === 'stacked'
            ? visibleAccounts.map((account) => (
                <Area
                  key={account.id}
                  type="monotone"
                  dataKey={account.name}
                  stackId="1"
                  fill={accountColors[account.accountType].hex}
                  stroke={accountColors[account.accountType].hex}
                  fillOpacity={0.6}
                  animationDuration={800}
                />
              ))
            : visibleAccounts.map((account) => (
                <Line
                  key={account.id}
                  type="monotone"
                  dataKey={account.name}
                  stroke={accountColors[account.accountType].hex}
                  strokeWidth={2}
                  dot={false}
                  animationDuration={800}
                />
              ))}
        </Chart>
      </ResponsiveContainer>
    </div>
  )
}
