import { useState, useRef } from 'react'
import { Download, Upload, RotateCcw, FileText, FileSpreadsheet } from 'lucide-react'
import PageWrapper from '@/components/layout/PageWrapper'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import Tooltip from '@/components/ui/Tooltip'
import { useStore } from '@/store/useStore'
import { useProjection } from '@/hooks/useProjection'
import { useToast } from '@/components/ui/Toast'
import { exportProjectionCSV, exportScenarioPDF } from '@/utils/export'
import type { FilingStatus } from '@/types'

const filingOptions: { value: FilingStatus; label: string }[] = [
  { value: 'single', label: 'Single' },
  { value: 'married-filing-jointly', label: 'Married Filing Jointly' },
  { value: 'married-filing-separately', label: 'Married Filing Separately' },
  { value: 'head-of-household', label: 'Head of Household' },
]

export default function Settings() {
  const profile = useStore((s) => s.userProfile)
  const settings = useStore((s) => s.settings)
  const updateProfile = useStore((s) => s.updateProfile)
  const updateSettings = useStore((s) => s.updateSettings)
  const exportAllData = useStore((s) => s.exportAllData)
  const importAllData = useStore((s) => s.importAllData)
  const resetAllData = useStore((s) => s.resetAllData)
  const scenario = useStore((s) => s.getActiveScenario())
  const projection = useProjection()
  const { addToast } = useToast()

  const [showResetModal, setShowResetModal] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleExportJSON = () => {
    const json = exportAllData()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `retirewise-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    addToast('success', 'Data exported successfully')
  }

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        importAllData(ev.target?.result as string)
        addToast('success', 'Data imported successfully')
      } catch {
        addToast('error', 'Invalid backup file')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const handleExportCSV = () => {
    if (!scenario || projection.length === 0) {
      addToast('error', 'No projection data to export')
      return
    }
    const accountNames: Record<string, string> = {}
    for (const a of scenario.accounts) accountNames[a.id] = a.name
    exportProjectionCSV(projection, scenario.name, accountNames)
    addToast('success', 'CSV exported')
  }

  const handleExportPDF = async () => {
    if (!scenario || projection.length === 0) {
      addToast('error', 'No projection data to export')
      return
    }
    await exportScenarioPDF(projection, scenario, profile)
    addToast('success', 'PDF exported')
  }

  const handleReset = () => {
    resetAllData()
    setShowResetModal(false)
    addToast('success', 'All data has been reset')
  }

  return (
    <PageWrapper title="Settings" subtitle="Configure your planning preferences">
      <div className="space-y-6">
        {/* Profile Settings */}
        <Card>
          <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Personal Profile</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Current Age</label>
              <input
                type="number"
                value={profile.currentAge}
                onChange={(e) => updateProfile({ currentAge: parseInt(e.target.value) || 30 })}
                min={18}
                max={100}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Retirement Age</label>
              <input
                type="number"
                value={profile.retirementAge}
                onChange={(e) => updateProfile({ retirementAge: parseInt(e.target.value) || 65 })}
                min={30}
                max={100}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Life Expectancy</label>
              <input
                type="number"
                value={profile.lifeExpectancy}
                onChange={(e) => updateProfile({ lifeExpectancy: parseInt(e.target.value) || 90 })}
                min={50}
                max={120}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Annual Expenses</label>
              <input
                type="number"
                value={profile.annualExpenses}
                onChange={(e) => updateProfile({ annualExpenses: parseFloat(e.target.value) || 0 })}
                min={0}
                step={1000}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Filing Status</label>
              <select
                value={profile.filingStatus}
                onChange={(e) => updateProfile({ filingStatus: e.target.value as FilingStatus })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              >
                {filingOptions.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Inflation Rate (%)</label>
              <input
                type="number"
                value={profile.inflationRate}
                onChange={(e) => updateProfile({ inflationRate: parseFloat(e.target.value) || 0 })}
                min={0}
                max={20}
                step={0.1}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              />
            </div>
            <div>
              <div className="mb-1 flex items-center gap-1">
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Safe Withdrawal Rate (%)</label>
                <Tooltip content="The percentage of your portfolio you withdraw annually in retirement. 4% is the classic guideline." />
              </div>
              <input
                type="number"
                value={profile.safeWithdrawalRate}
                onChange={(e) => updateProfile({ safeWithdrawalRate: parseFloat(e.target.value) || 4 })}
                min={1}
                max={10}
                step={0.1}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              />
            </div>
          </div>
        </Card>

        {/* App Settings */}
        <Card>
          <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Application Settings</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Default Growth Rate (%)</label>
              <input
                type="number"
                value={settings.defaultGrowthRate}
                onChange={(e) => updateSettings({ defaultGrowthRate: parseFloat(e.target.value) || 7 })}
                min={0}
                max={30}
                step={0.5}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              />
            </div>
            <div>
              <div className="mb-1 flex items-center gap-1">
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Monte Carlo Simulations</label>
                <Tooltip content="Number of randomized simulations to run. More = more accurate but slower." />
              </div>
              <input
                type="number"
                value={settings.monteCarloSimulations}
                onChange={(e) => updateSettings({ monteCarloSimulations: parseInt(e.target.value) || 1000 })}
                min={100}
                max={10000}
                step={100}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              />
            </div>
          </div>
        </Card>

        {/* Export */}
        <Card>
          <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Export</h3>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" size="sm" onClick={handleExportCSV}>
              <FileSpreadsheet className="h-4 w-4" />
              Export CSV
            </Button>
            <Button variant="secondary" size="sm" onClick={handleExportPDF}>
              <FileText className="h-4 w-4" />
              Export PDF
            </Button>
          </div>
          <p className="mt-2 text-xs text-gray-400">Exports the active scenario's projection data.</p>
        </Card>

        {/* Data Management */}
        <Card>
          <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Data Management</h3>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" size="sm" onClick={handleExportJSON}>
              <Download className="h-4 w-4" />
              Export Backup (JSON)
            </Button>
            <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
              <Upload className="h-4 w-4" />
              Import Backup
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImportJSON}
              className="hidden"
            />
            <Button variant="danger" size="sm" onClick={() => setShowResetModal(true)}>
              <RotateCcw className="h-4 w-4" />
              Reset All Data
            </Button>
          </div>
        </Card>
      </div>

      <Modal isOpen={showResetModal} onClose={() => setShowResetModal(false)} title="Reset All Data?">
        <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
          This will permanently delete all scenarios, accounts, life events, and settings. This action cannot be undone.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={() => setShowResetModal(false)}>Cancel</Button>
          <Button variant="danger" size="sm" onClick={handleReset}>Reset Everything</Button>
        </div>
      </Modal>
    </PageWrapper>
  )
}
