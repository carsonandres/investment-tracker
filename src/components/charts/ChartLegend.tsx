interface LegendItem {
  name: string
  color: string
  visible: boolean
}

interface ChartLegendProps {
  items: LegendItem[]
  onToggle: (name: string) => void
}

export default function ChartLegend({ items, onToggle }: ChartLegendProps) {
  return (
    <div className="flex flex-wrap gap-3">
      {items.map((item) => (
        <button
          key={item.name}
          onClick={() => onToggle(item.name)}
          className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-all ${
            item.visible
              ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
              : 'bg-gray-50 text-gray-400 opacity-50 dark:bg-gray-900 dark:text-gray-600'
          }`}
        >
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: item.visible ? item.color : '#9ca3af' }}
          />
          {item.name}
        </button>
      ))}
    </div>
  )
}
