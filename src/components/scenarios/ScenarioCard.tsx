import { Copy, Trash2, Edit3, Check, X } from 'lucide-react'
import { useState } from 'react'
import type { Scenario } from '@/types'
import { formatCurrency } from '@/utils/format'

interface ScenarioCardProps {
  scenario: Scenario
  isActive: boolean
  canDelete: boolean
  onSelect: () => void
  onRename: (name: string) => void
  onDuplicate: () => void
  onDelete: () => void
}

export default function ScenarioCard({
  scenario,
  isActive,
  canDelete,
  onSelect,
  onRename,
  onDuplicate,
  onDelete,
}: ScenarioCardProps) {
  const [editing, setEditing] = useState(false)
  const [editName, setEditName] = useState(scenario.name)

  const totalBalance = scenario.accounts
    .filter((a) => a.enabled)
    .reduce((sum, a) => sum + a.balance, 0)

  const handleSave = () => {
    if (editName.trim()) {
      onRename(editName.trim())
    }
    setEditing(false)
  }

  return (
    <div
      className={`rounded-xl border p-4 transition-all ${
        isActive
          ? 'border-primary-300 bg-primary-50 ring-2 ring-primary-200 dark:border-primary-700 dark:bg-primary-950 dark:ring-primary-800'
          : 'border-gray-200 bg-white hover:border-gray-300 dark:border-gray-800 dark:bg-gray-900 dark:hover:border-gray-700'
      }`}
    >
      <div className="mb-3 flex items-start justify-between">
        {editing ? (
          <div className="flex items-center gap-1">
            <input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              className="rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-800"
              autoFocus
            />
            <button onClick={handleSave} className="rounded p-1 text-green-600 hover:bg-green-50 dark:hover:bg-green-950">
              <Check className="h-4 w-4" />
            </button>
            <button onClick={() => setEditing(false)} className="rounded p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">{scenario.name}</h3>
            {scenario.description && (
              <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{scenario.description}</p>
            )}
          </div>
        )}
        {isActive && (
          <span className="rounded-full bg-primary-100 px-2 py-0.5 text-xs font-medium text-primary-700 dark:bg-primary-900 dark:text-primary-300">
            Active
          </span>
        )}
      </div>

      <div className="mb-3 grid grid-cols-3 gap-3 text-center">
        <div>
          <p className="text-lg font-bold text-gray-900 dark:text-white">{scenario.accounts.length}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Accounts</p>
        </div>
        <div>
          <p className="text-lg font-bold text-gray-900 dark:text-white">{scenario.lifeEvents.length}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Events</p>
        </div>
        <div>
          <p className="text-lg font-bold text-gray-900 dark:text-white">{formatCurrency(totalBalance)}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
        </div>
      </div>

      <div className="flex gap-2">
        {!isActive && (
          <button
            onClick={onSelect}
            className="flex-1 rounded-lg bg-primary-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-primary-700"
          >
            Set Active
          </button>
        )}
        <button
          onClick={() => setEditing(true)}
          className="rounded-lg border border-gray-200 p-1.5 text-gray-500 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800"
          title="Rename"
        >
          <Edit3 className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={onDuplicate}
          className="rounded-lg border border-gray-200 p-1.5 text-gray-500 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800"
          title="Duplicate"
        >
          <Copy className="h-3.5 w-3.5" />
        </button>
        {canDelete && (
          <button
            onClick={onDelete}
            className="rounded-lg border border-gray-200 p-1.5 text-red-500 transition-colors hover:bg-red-50 dark:border-gray-700 dark:hover:bg-red-950"
            title="Delete"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  )
}
