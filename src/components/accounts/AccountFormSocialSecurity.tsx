import type { Account, ConfigSocialSecurity } from '@/types'
import CurrencyInput from '@/components/inputs/CurrencyInput'
import SelectInput from '@/components/inputs/SelectInput'
import NumberInput from '@/components/inputs/NumberInput'

interface Props {
  account: Account
  onUpdate: (updates: Partial<Account>) => void
}

export default function AccountFormSocialSecurity({ account, onUpdate }: Props) {
  const config = account.config as ConfigSocialSecurity

  const updateConfig = (updates: Partial<ConfigSocialSecurity>) => {
    onUpdate({ config: { ...config, ...updates } })
  }

  const fraOptions = Array.from({ length: 5 }, (_, i) => {
    const age = 65 + i
    return { value: String(age), label: `Age ${age}` }
  })

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <CurrencyInput
        label="Monthly Benefit at FRA"
        value={config.monthlyBenefitAtFRA}
        onChange={(v) => updateConfig({ monthlyBenefitAtFRA: v })}
        min={0}
        helpText="Check ssa.gov for your estimate"
      />
      <SelectInput
        label="Full Retirement Age"
        value={String(config.fullRetirementAge)}
        onChange={(v) => updateConfig({ fullRetirementAge: parseInt(v) })}
        options={fraOptions}
      />
      <NumberInput
        label="Claiming Age"
        value={config.claimingAge}
        onChange={(v) => updateConfig({ claimingAge: v })}
        min={62}
        max={70}
        helpText="62 (early) to 70 (delayed credits)"
      />
    </div>
  )
}
