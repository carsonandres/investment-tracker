import { useState } from 'react'
import { Plus, GitCompare } from 'lucide-react'
import PageWrapper from '@/components/layout/PageWrapper'
import Button from '@/components/ui/Button'
import ScenarioList from '@/components/scenarios/ScenarioList'
import ScenarioCompare from '@/components/scenarios/ScenarioCompare'
import ScenarioOverlayChart from '@/components/scenarios/ScenarioOverlayChart'
import Modal from '@/components/ui/Modal'
import { useStore } from '@/store/useStore'
import { useToast } from '@/components/ui/Toast'

export default function Scenarios() {
  const scenarios = useStore((s) => s.scenarios)
  const activeId = useStore((s) => s.activeScenarioId)
  const profile = useStore((s) => s.userProfile)
  const addScenario = useStore((s) => s.addScenario)
  const duplicateScenario = useStore((s) => s.duplicateScenario)
  const updateScenario = useStore((s) => s.updateScenario)
  const deleteScenario = useStore((s) => s.deleteScenario)
  const setActiveScenario = useStore((s) => s.setActiveScenario)
  const { addToast } = useToast()

  const [showNewModal, setShowNewModal] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [compareMode, setCompareMode] = useState(false)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const handleCreate = () => {
    if (!newName.trim()) return
    addScenario(newName.trim(), newDescription.trim())
    setNewName('')
    setNewDescription('')
    setShowNewModal(false)
    addToast('success', `Scenario "${newName.trim()}" created`)
  }

  const handleDuplicate = (id: string) => {
    const source = scenarios.find((s) => s.id === id)
    duplicateScenario(id)
    addToast('success', `Duplicated "${source?.name}"`)
  }

  const handleDelete = (id: string) => {
    const name = scenarios.find((s) => s.id === id)?.name
    deleteScenario(id)
    addToast('success', `Deleted "${name}"`)
  }

  const handleRename = (id: string, name: string) => {
    updateScenario(id, { name })
    addToast('success', 'Scenario renamed')
  }

  const toggleCompareSelection = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else if (next.size < 3) {
        next.add(id)
      }
      return next
    })
  }

  const selectedScenarios = scenarios.filter((s) => selectedIds.has(s.id))

  return (
    <PageWrapper
      title="Scenarios"
      subtitle="Create and compare different retirement scenarios"
      actions={
        <div className="flex gap-2">
          <Button
            variant={compareMode ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => {
              setCompareMode(!compareMode)
              setSelectedIds(new Set())
            }}
          >
            <GitCompare className="h-4 w-4" />
            {compareMode ? 'Exit Compare' : 'Compare'}
          </Button>
          <Button size="sm" onClick={() => setShowNewModal(true)}>
            <Plus className="h-4 w-4" />
            New Scenario
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {compareMode ? (
          <>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Select 2-3 scenarios to compare. ({selectedIds.size}/3 selected)
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {scenarios.map((scenario) => (
                <button
                  key={scenario.id}
                  onClick={() => toggleCompareSelection(scenario.id)}
                  className={`rounded-xl border p-4 text-left transition-all ${
                    selectedIds.has(scenario.id)
                      ? 'border-primary-300 bg-primary-50 ring-2 ring-primary-200 dark:border-primary-700 dark:bg-primary-950 dark:ring-primary-800'
                      : 'border-gray-200 bg-white hover:border-gray-300 dark:border-gray-800 dark:bg-gray-900 dark:hover:border-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900 dark:text-white">{scenario.name}</h3>
                    {selectedIds.has(scenario.id) && (
                      <span className="rounded-full bg-primary-100 px-2 py-0.5 text-xs font-medium text-primary-700 dark:bg-primary-900 dark:text-primary-300">
                        Selected
                      </span>
                    )}
                  </div>
                  {scenario.description && (
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{scenario.description}</p>
                  )}
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                    {scenario.accounts.filter((a) => a.enabled).length} accounts
                  </p>
                </button>
              ))}
            </div>
            {selectedScenarios.length >= 2 && (
              <>
                <ScenarioCompare scenarios={selectedScenarios} profile={profile} />
                <ScenarioOverlayChart scenarios={selectedScenarios} profile={profile} />
              </>
            )}
          </>
        ) : (
          <ScenarioList
            scenarios={scenarios}
            activeId={activeId}
            onSelect={setActiveScenario}
            onRename={handleRename}
            onDuplicate={handleDuplicate}
            onDelete={handleDelete}
          />
        )}
      </div>

      <Modal isOpen={showNewModal} onClose={() => setShowNewModal(false)} title="New Scenario">
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Name
            </label>
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              placeholder="e.g. Aggressive Growth"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              autoFocus
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Description (optional)
            </label>
            <input
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Brief description of this scenario"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setShowNewModal(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleCreate} disabled={!newName.trim()}>
              Create Scenario
            </Button>
          </div>
        </div>
      </Modal>
    </PageWrapper>
  )
}
