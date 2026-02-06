import { Menu } from 'lucide-react'
import ThemeToggle from '@/components/ui/ThemeToggle'
import { useStore } from '@/store/useStore'

interface TopBarProps {
  onMenuClick?: () => void
}

export default function TopBar({ onMenuClick }: TopBarProps) {
  const activeScenarioId = useStore((s) => s.activeScenarioId)
  const scenarios = useStore((s) => s.scenarios)
  const setActiveScenario = useStore((s) => s.setActiveScenario)
  const lastSaved = useStore((s) => s.lastSaved)

  const formatLastSaved = (iso: string | null) => {
    if (!iso) return 'Not yet saved'
    const d = new Date(iso)
    return `Saved ${d.toLocaleTimeString()}`
  }

  return (
    <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-6 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500 dark:text-gray-400">Scenario:</span>
          <select
            value={activeScenarioId}
            onChange={(e) => setActiveScenario(e.target.value)}
            className="rounded-lg border border-gray-200 bg-transparent px-2 py-1 text-sm font-medium text-gray-900 dark:border-gray-700 dark:text-white"
          >
            {scenarios.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <span className="hidden text-xs text-gray-400 sm:inline dark:text-gray-500">
          {formatLastSaved(lastSaved)}
        </span>
        <ThemeToggle />
      </div>
    </header>
  )
}
