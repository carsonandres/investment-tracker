import { formatCurrency } from '@/utils/format'

interface CustomTooltipProps {
  active?: boolean
  payload?: Array<{
    name: string
    value: number
    color: string
  }>
  label?: string | number
}

export default function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null

  const total = payload.reduce((sum, p) => sum + (p.value || 0), 0)

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-lg dark:border-gray-700 dark:bg-gray-800">
      <p className="mb-2 text-sm font-semibold text-gray-900 dark:text-white">
        Year {label}
      </p>
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center justify-between gap-6 text-xs">
          <span className="flex items-center gap-1.5">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-gray-600 dark:text-gray-400">{entry.name}</span>
          </span>
          <span className="font-medium text-gray-900 dark:text-white">
            {formatCurrency(entry.value)}
          </span>
        </div>
      ))}
      <div className="mt-2 border-t border-gray-100 pt-2 dark:border-gray-700">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-gray-700 dark:text-gray-300">Total</span>
          <span className="text-gray-900 dark:text-white">{formatCurrency(total)}</span>
        </div>
      </div>
    </div>
  )
}
