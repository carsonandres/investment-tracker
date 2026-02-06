import type { Account, Config529 } from '@/types'
import TextInput from '@/components/inputs/TextInput'
import CurrencyInput from '@/components/inputs/CurrencyInput'
import NumberInput from '@/components/inputs/NumberInput'

interface Props {
  account: Account
  onUpdate: (updates: Partial<Account>) => void
}

export default function AccountForm529({ account, onUpdate }: Props) {
  const config = account.config as Config529

  const updateConfig = (updates: Partial<Config529>) => {
    onUpdate({ config: { ...config, ...updates } })
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextInput
        label="Beneficiary"
        value={config.beneficiary}
        onChange={(v) => updateConfig({ beneficiary: v })}
        placeholder="e.g., Child's name"
      />
      <CurrencyInput
        label="State Tax Deduction"
        value={config.stateDeduction}
        onChange={(v) => updateConfig({ stateDeduction: v })}
        min={0}
        helpText="Annual state tax deduction for contributions"
      />
      <NumberInput
        label="Target Year"
        value={config.targetYear}
        onChange={(v) => updateConfig({ targetYear: v })}
        min={2025}
        max={2060}
        helpText="Year funds will be needed"
      />
    </div>
  )
}
