import type { Account, Config401k } from '@/types'
import CurrencyInput from '@/components/inputs/CurrencyInput'
import PercentInput from '@/components/inputs/PercentInput'
import SelectInput from '@/components/inputs/SelectInput'
import ValidationMessage from '@/components/inputs/ValidationMessage'
import { getContributionLimit } from '@/constants/contributionLimits'
import { useStore } from '@/store/useStore'
import { formatCurrency } from '@/utils/format'

interface Props {
  account: Account
  onUpdate: (updates: Partial<Account>) => void
}

export default function AccountForm401k({ account, onUpdate }: Props) {
  const config = account.config as Config401k
  const age = useStore((s) => s.userProfile.currentAge)
  const limit = getContributionLimit('401k', 2025, age)

  const updateConfig = (updates: Partial<Config401k>) => {
    onUpdate({ config: { ...config, ...updates } })
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <CurrencyInput
        label="Annual Salary"
        value={config.salary}
        onChange={(v) => updateConfig({ salary: v })}
        min={0}
      />
      <SelectInput
        label="Employer Match Type"
        value={config.employerMatchType}
        onChange={(v) => updateConfig({ employerMatchType: v as 'percent' | 'dollar' })}
        options={[
          { value: 'percent', label: 'Percent of Salary' },
          { value: 'dollar', label: 'Dollar Amount' },
        ]}
      />
      <PercentInput
        label="Employer Match %"
        value={config.employerMatchPercent}
        onChange={(v) => updateConfig({ employerMatchPercent: v })}
        max={100}
      />
      <CurrencyInput
        label="Employer Match Cap"
        value={config.employerMatchCap}
        onChange={(v) => updateConfig({ employerMatchCap: v })}
        min={0}
      />
      <PercentInput
        label="Vesting %"
        value={config.vestingPercent}
        onChange={(v) => updateConfig({ vestingPercent: v })}
        max={100}
      />
      {limit !== null && (
        <div className="sm:col-span-2">
          <ValidationMessage
            type={account.annualContribution > limit ? 'error' : 'info' as 'warning'}
            message={
              account.annualContribution > limit
                ? `Contribution exceeds ${formatCurrency(limit)} limit`
                : `2025 limit: ${formatCurrency(limit)} (age ${age >= 50 ? '50+' : 'under 50'})`
            }
          />
        </div>
      )}
    </div>
  )
}
