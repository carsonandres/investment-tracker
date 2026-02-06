import { useState } from 'react'
import { Plus, Calendar, Trash2, Edit3, Home, GraduationCap, Briefcase, Gift, Heart, Baby, Umbrella, MapPin, Stethoscope, Star } from 'lucide-react'
import PageWrapper from '@/components/layout/PageWrapper'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import EmptyState from '@/components/ui/EmptyState'
import { useStore } from '@/store/useStore'
import { useToast } from '@/components/ui/Toast'
import { formatCurrency } from '@/utils/format'
import type { LifeEvent, LifeEventType } from '@/types'
import type { LucideIcon } from 'lucide-react'

const eventTypeConfig: Record<LifeEventType, { label: string; icon: LucideIcon; color: string }> = {
  'home-purchase': { label: 'Home Purchase', icon: Home, color: 'text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-900' },
  'college': { label: 'College', icon: GraduationCap, color: 'text-purple-600 bg-purple-100 dark:text-purple-400 dark:bg-purple-900' },
  'career-change': { label: 'Career Change', icon: Briefcase, color: 'text-amber-600 bg-amber-100 dark:text-amber-400 dark:bg-amber-900' },
  'inheritance': { label: 'Inheritance', icon: Gift, color: 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900' },
  'marriage': { label: 'Marriage', icon: Heart, color: 'text-pink-600 bg-pink-100 dark:text-pink-400 dark:bg-pink-900' },
  'child': { label: 'Child', icon: Baby, color: 'text-cyan-600 bg-cyan-100 dark:text-cyan-400 dark:bg-cyan-900' },
  'retirement': { label: 'Retirement', icon: Umbrella, color: 'text-indigo-600 bg-indigo-100 dark:text-indigo-400 dark:bg-indigo-900' },
  'relocation': { label: 'Relocation', icon: MapPin, color: 'text-orange-600 bg-orange-100 dark:text-orange-400 dark:bg-orange-900' },
  'health-event': { label: 'Health Event', icon: Stethoscope, color: 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900' },
  'custom': { label: 'Custom', icon: Star, color: 'text-gray-600 bg-gray-100 dark:text-gray-400 dark:bg-gray-800' },
}

const currentYear = new Date().getFullYear()

interface EventFormData {
  name: string
  type: LifeEventType
  year: number
  amount: number
  isRecurring: boolean
  recurringYears: number
  affectedAccountIds: string[]
  description: string
}

const emptyForm: EventFormData = {
  name: '',
  type: 'custom',
  year: currentYear,
  amount: 0,
  isRecurring: false,
  recurringYears: 1,
  affectedAccountIds: [],
  description: '',
}

export default function LifeEvents() {
  const scenario = useStore((s) => s.getActiveScenario())
  const accounts = useStore((s) => s.getActiveAccounts())
  const profile = useStore((s) => s.userProfile)
  const addLifeEvent = useStore((s) => s.addLifeEvent)
  const updateLifeEvent = useStore((s) => s.updateLifeEvent)
  const deleteLifeEvent = useStore((s) => s.deleteLifeEvent)
  const { addToast } = useToast()

  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<EventFormData>(emptyForm)

  const events = scenario?.lifeEvents ?? []
  const sortedEvents = [...events].sort((a, b) => a.year - b.year)
  const enabledAccounts = accounts.filter((a) => a.enabled && a.accountType !== 'social-security')

  const openCreate = () => {
    setEditingId(null)
    setForm(emptyForm)
    setShowModal(true)
  }

  const openEdit = (event: LifeEvent) => {
    setEditingId(event.id)
    setForm({
      name: event.name,
      type: event.type,
      year: event.year,
      amount: event.amount,
      isRecurring: event.isRecurring,
      recurringYears: event.recurringYears,
      affectedAccountIds: event.affectedAccountIds,
      description: event.description,
    })
    setShowModal(true)
  }

  const handleSave = () => {
    if (!form.name.trim()) return
    const data = { ...form, name: form.name.trim(), description: form.description.trim() }
    if (editingId) {
      updateLifeEvent(editingId, data)
      addToast('success', 'Event updated')
    } else {
      addLifeEvent(data)
      addToast('success', `"${data.name}" added`)
    }
    setShowModal(false)
  }

  const handleDelete = (event: LifeEvent) => {
    deleteLifeEvent(event.id)
    addToast('success', `"${event.name}" deleted`)
  }

  const toggleAccountId = (id: string) => {
    setForm((prev) => ({
      ...prev,
      affectedAccountIds: prev.affectedAccountIds.includes(id)
        ? prev.affectedAccountIds.filter((a) => a !== id)
        : [...prev.affectedAccountIds, id],
    }))
  }

  return (
    <PageWrapper
      title="Life Events"
      subtitle="Plan for major life milestones that affect your finances"
      actions={
        <Button size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Event
        </Button>
      }
    >
      {sortedEvents.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No life events yet"
          description="Add major life milestones like home purchases, career changes, or inheritance to see how they affect your projections."
          actionLabel="Add Life Event"
          onAction={openCreate}
        />
      ) : (
        <div className="space-y-3">
          {sortedEvents.map((event) => {
            const config = eventTypeConfig[event.type]
            const Icon = config.icon
            const ageAtEvent = profile.currentAge + (event.year - currentYear)

            return (
              <Card key={event.id} className="flex items-center gap-4">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${config.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-gray-900 dark:text-white">{event.name}</h3>
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                      {config.label}
                    </span>
                    {event.isRecurring && (
                      <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-600 dark:bg-blue-900 dark:text-blue-300">
                        {event.recurringYears}yr recurring
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {event.year} (age {ageAtEvent})
                    {event.amount !== 0 && (
                      <span className={event.amount > 0 ? ' text-green-600 dark:text-green-400' : ' text-red-600 dark:text-red-400'}>
                        {' '}{event.amount > 0 ? '+' : ''}{formatCurrency(event.amount)}
                      </span>
                    )}
                  </p>
                  {event.description && (
                    <p className="mt-0.5 text-xs text-gray-400 dark:text-gray-500">{event.description}</p>
                  )}
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    onClick={() => openEdit(event)}
                    className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(event)}
                    className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingId ? 'Edit Life Event' : 'Add Life Event'} maxWidth="max-w-xl">
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
              <input
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Buy First Home"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                autoFocus
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm((p) => ({ ...p, type: e.target.value as LifeEventType }))}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              >
                {Object.entries(eventTypeConfig).map(([key, { label }]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Year</label>
              <input
                type="number"
                value={form.year}
                onChange={(e) => setForm((p) => ({ ...p, year: parseInt(e.target.value) || currentYear }))}
                min={currentYear}
                max={currentYear + 80}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Financial Impact ($)
              </label>
              <input
                type="number"
                value={form.amount}
                onChange={(e) => setForm((p) => ({ ...p, amount: parseFloat(e.target.value) || 0 }))}
                placeholder="Positive = income, Negative = expense"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              />
              <p className="mt-1 text-xs text-gray-400">Positive = income/addition, negative = expense/withdrawal</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <input
                type="checkbox"
                checked={form.isRecurring}
                onChange={(e) => setForm((p) => ({ ...p, isRecurring: e.target.checked }))}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              Recurring event
            </label>
            {form.isRecurring && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">for</span>
                <input
                  type="number"
                  value={form.recurringYears}
                  onChange={(e) => setForm((p) => ({ ...p, recurringYears: parseInt(e.target.value) || 1 }))}
                  min={1}
                  max={50}
                  className="w-16 rounded-lg border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                />
                <span className="text-sm text-gray-500">years</span>
              </div>
            )}
          </div>

          {enabledAccounts.length > 0 && (
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Affected Accounts
              </label>
              <div className="flex flex-wrap gap-2">
                {enabledAccounts.map((account) => (
                  <button
                    key={account.id}
                    onClick={() => toggleAccountId(account.id)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      form.affectedAccountIds.includes(account.id)
                        ? 'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700'
                    }`}
                  >
                    {account.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Notes (optional)
            </label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              rows={2}
              placeholder="Any additional details..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button size="sm" onClick={handleSave} disabled={!form.name.trim()}>
              {editingId ? 'Save Changes' : 'Add Event'}
            </Button>
          </div>
        </div>
      </Modal>
    </PageWrapper>
  )
}
