import type { Account, ConfigTraditionalIRA } from '@/types'
import ToggleSwitch from '@/components/inputs/ToggleSwitch'
import ValidationMessage from '@/components/inputs/ValidationMessage'
import { getContributionLimit } from '@/constants/contributionLimits'
import { useStore } from '@/store/useStore'
import { formatCurrency } from '@/utils/format'

interface Props {
  account: Account
  onUpdate: (updates: Partial<Account>) => void
}

export default function AccountFormTraditionalIRA({ account, onUpdate }: Props) {
  const config = account.config as ConfigTraditionalIRA
  const age = useStore((s) => s.userProfile.currentAge)
  const limit = getContributionLimit('traditional-ira', 2025, age)

  const updateConfig = (updates: Partial<ConfigTraditionalIRA>) => {
    onUpdate({ config: { ...config, ...updates } })
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <ToggleSwitch
        label="Tax Deductible"
        checked={config.isDeductible}
        onChange={(v) => updateConfig({ isDeductible: v })}
        helpText="Contributions reduce taxable income"
      />
      <ToggleSwitch
        label="Have 401(k) Coverage"
        checked={config.hasCoverage401k}
        onChange={(v) => updateConfig({ hasCoverage401k: v })}
        helpText="Affects deductibility if covered by employer plan"
      />
      {limit !== null && account.annualContribution > limit && (
        <div className="sm:col-span-2">
          <ValidationMessage
            type="error"
            message={`Contribution exceeds ${formatCurrency(limit)} limit (shared with Roth IRA)`}
          />
        </div>
      )}
    </div>
  )
}
