import type { Account, ConfigHSA } from '@/types'
import SelectInput from '@/components/inputs/SelectInput'
import ValidationMessage from '@/components/inputs/ValidationMessage'
import { getContributionLimit } from '@/constants/contributionLimits'
import { useStore } from '@/store/useStore'
import { formatCurrency } from '@/utils/format'

interface Props {
  account: Account
  onUpdate: (updates: Partial<Account>) => void
}

export default function AccountFormHSA({ account, onUpdate }: Props) {
  const config = account.config as ConfigHSA
  const age = useStore((s) => s.userProfile.currentAge)
  const limit = getContributionLimit('hsa', 2025, age, config.coverageType)

  const updateConfig = (updates: Partial<ConfigHSA>) => {
    onUpdate({ config: { ...config, ...updates } })
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <SelectInput
        label="Coverage Type"
        value={config.coverageType}
        onChange={(v) => updateConfig({ coverageType: v as 'self' | 'family' })}
        options={[
          { value: 'self', label: 'Self-Only' },
          { value: 'family', label: 'Family' },
        ]}
      />
      <div className="flex items-end">
        <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs text-green-700 dark:border-green-800 dark:bg-green-950 dark:text-green-300">
          Triple tax advantage: pre-tax in, tax-free growth, tax-free out for medical
        </div>
      </div>
      {limit !== null && account.annualContribution > limit && (
        <div className="sm:col-span-2">
          <ValidationMessage
            type="error"
            message={`Contribution exceeds ${formatCurrency(limit)} limit (${config.coverageType} coverage)`}
          />
        </div>
      )}
    </div>
  )
}
