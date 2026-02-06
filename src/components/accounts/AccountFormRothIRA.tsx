import type { Account, ConfigRothIRA } from '@/types'
import CurrencyInput from '@/components/inputs/CurrencyInput'
import ToggleSwitch from '@/components/inputs/ToggleSwitch'
import ValidationMessage from '@/components/inputs/ValidationMessage'
import { getContributionLimit } from '@/constants/contributionLimits'
import { useStore } from '@/store/useStore'
import { formatCurrency } from '@/utils/format'

interface Props {
  account: Account
  onUpdate: (updates: Partial<Account>) => void
}

export default function AccountFormRothIRA({ account, onUpdate }: Props) {
  const config = account.config as ConfigRothIRA
  const age = useStore((s) => s.userProfile.currentAge)
  const filingStatus = useStore((s) => s.userProfile.filingStatus)
  const limit = getContributionLimit('roth-ira', 2025, age)

  const updateConfig = (updates: Partial<ConfigRothIRA>) => {
    onUpdate({ config: { ...config, ...updates } })
  }

  const phaseOutStart = filingStatus === 'married-filing-jointly' ? 236000 : 150000
  const phaseOutEnd = filingStatus === 'married-filing-jointly' ? 246000 : 165000
  const showPhaseOutWarning = config.income >= phaseOutStart && !config.backdoorRoth

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <CurrencyInput
        label="Annual Income (MAGI)"
        value={config.income}
        onChange={(v) => updateConfig({ income: v })}
        min={0}
      />
      <div className="flex items-end">
        <ToggleSwitch
          label="Backdoor Roth"
          checked={config.backdoorRoth}
          onChange={(v) => updateConfig({ backdoorRoth: v })}
          helpText="Contribute via Traditional IRA conversion"
        />
      </div>
      {showPhaseOutWarning && (
        <div className="sm:col-span-2">
          <ValidationMessage
            type="warning"
            message={`Income may trigger phase-out (${formatCurrency(phaseOutStart)}-${formatCurrency(phaseOutEnd)} for ${filingStatus}). Consider backdoor Roth.`}
          />
        </div>
      )}
      {limit !== null && account.annualContribution > limit && (
        <div className="sm:col-span-2">
          <ValidationMessage
            type="error"
            message={`Contribution exceeds ${formatCurrency(limit)} limit`}
          />
        </div>
      )}
    </div>
  )
}
