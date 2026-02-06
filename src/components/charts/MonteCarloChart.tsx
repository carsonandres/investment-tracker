import { useMemo } from 'react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import type { MonteCarloResult, ProjectionYear } from '@/types'
import { formatCompactCurrency, formatCurrency } from '@/utils/format'

interface MonteCarloChartProps {
  mcResult: MonteCarloResult
  projection: ProjectionYear[]
  height?: number
}

export default function MonteCarloChart({ mcResult, projection, height = 400 }: MonteCarloChartProps) {
  const chartData = useMemo(() => {
    const currentYear = new Date().getFullYear()
    return mcResult.percentiles.p50.map((_, i) => ({
      year: projection[i]?.year ?? currentYear + i,
      age: projection[i]?.age ?? i,
      p10: Math.max(0, mcResult.percentiles.p10[i]),
      p25: Math.max(0, mcResult.percentiles.p25[i]),
      p50: Math.max(0, mcResult.percentiles.p50[i]),
      p75: Math.max(0, mcResult.percentiles.p75[i]),
      p90: Math.max(0, mcResult.percentiles.p90[i]),
      deterministic: projection[i]?.totalPortfolio ?? 0,
    }))
  }, [mcResult, projection])

  if (chartData.length === 0) return null

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-1.5 text-xs">
          <span className="inline-block h-3 w-6 rounded" style={{ backgroundColor: 'rgba(99,102,241,0.15)' }} />
          <span className="text-gray-500 dark:text-gray-400">10th-90th percentile</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs">
          <span className="inline-block h-3 w-6 rounded" style={{ backgroundColor: 'rgba(99,102,241,0.35)' }} />
          <span className="text-gray-500 dark:text-gray-400">25th-75th percentile</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs">
          <span className="inline-block h-0.5 w-6 bg-indigo-600" />
          <span className="text-gray-500 dark:text-gray-400">Median (50th)</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs">
          <span className="inline-block h-0.5 w-6 border-t-2 border-dashed border-gray-400" />
          <span className="text-gray-500 dark:text-gray-400">Deterministic</span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={chartData}>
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
              const d = payload[0]?.payload
              if (!d) return null
              return (
                <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-lg dark:border-gray-700 dark:bg-gray-800">
                  <p className="mb-2 text-sm font-semibold text-gray-900 dark:text-white">
                    Year {label} (age {d.age})
                  </p>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between gap-4">
                      <span className="text-gray-500">90th %ile</span>
                      <span className="font-medium text-gray-900 dark:text-white">{formatCurrency(d.p90)}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-gray-500">75th %ile</span>
                      <span className="font-medium text-gray-900 dark:text-white">{formatCurrency(d.p75)}</span>
                    </div>
                    <div className="flex justify-between gap-4 font-semibold">
                      <span className="text-indigo-600 dark:text-indigo-400">Median</span>
                      <span className="text-indigo-600 dark:text-indigo-400">{formatCurrency(d.p50)}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-gray-500">25th %ile</span>
                      <span className="font-medium text-gray-900 dark:text-white">{formatCurrency(d.p25)}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-gray-500">10th %ile</span>
                      <span className="font-medium text-gray-900 dark:text-white">{formatCurrency(d.p10)}</span>
                    </div>
                    <div className="mt-1 flex justify-between gap-4 border-t border-gray-100 pt-1 dark:border-gray-700">
                      <span className="text-gray-500">Deterministic</span>
                      <span className="font-medium text-gray-900 dark:text-white">{formatCurrency(d.deterministic)}</span>
                    </div>
                  </div>
                </div>
              )
            }}
          />

          {/* 10th-90th band */}
          <Area
            type="monotone"
            dataKey="p90"
            stroke="none"
            fill="rgba(99,102,241,0.15)"
            animationDuration={800}
          />
          <Area
            type="monotone"
            dataKey="p10"
            stroke="none"
            fill="white"
            animationDuration={800}
          />

          {/* 25th-75th band */}
          <Area
            type="monotone"
            dataKey="p75"
            stroke="none"
            fill="rgba(99,102,241,0.35)"
            animationDuration={800}
          />
          <Area
            type="monotone"
            dataKey="p25"
            stroke="none"
            fill="white"
            animationDuration={800}
          />

          {/* Median line */}
          <Line
            type="monotone"
            dataKey="p50"
            stroke="#6366f1"
            strokeWidth={2}
            dot={false}
            animationDuration={800}
          />

          {/* Deterministic line */}
          <Line
            type="monotone"
            dataKey="deterministic"
            stroke="#9ca3af"
            strokeWidth={1.5}
            strokeDasharray="6 3"
            dot={false}
            animationDuration={800}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
