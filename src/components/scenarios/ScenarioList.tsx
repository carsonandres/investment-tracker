import type { Scenario } from '@/types'
import ScenarioCard from './ScenarioCard'

interface ScenarioListProps {
  scenarios: Scenario[]
  activeId: string
  onSelect: (id: string) => void
  onRename: (id: string, name: string) => void
  onDuplicate: (id: string) => void
  onDelete: (id: string) => void
}

export default function ScenarioList({
  scenarios,
  activeId,
  onSelect,
  onRename,
  onDuplicate,
  onDelete,
}: ScenarioListProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {scenarios.map((scenario) => (
        <ScenarioCard
          key={scenario.id}
          scenario={scenario}
          isActive={scenario.id === activeId}
          canDelete={scenarios.length > 1}
          onSelect={() => onSelect(scenario.id)}
          onRename={(name) => onRename(scenario.id, name)}
          onDuplicate={() => onDuplicate(scenario.id)}
          onDelete={() => onDelete(scenario.id)}
        />
      ))}
    </div>
  )
}
