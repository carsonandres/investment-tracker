import type { Account, ConfigBrokerage } from '@/types'
import PercentInput from '@/components/inputs/PercentInput'
import ToggleSwitch from '@/components/inputs/ToggleSwitch'

interface Props {
  account: Account
  onUpdate: (updates: Partial<Account>) => void
}

export default function AccountFormBrokerage({ account, onUpdate }: Props) {
  const config = account.config as ConfigBrokerage

  const updateConfig = (updates: Partial<ConfigBrokerage>) => {
    onUpdate({ config: { ...config, ...updates } })
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <PercentInput
        label="Capital Gains Rate"
        value={config.capitalGainsRate}
        onChange={(v) => updateConfig({ capitalGainsRate: v })}
        max={40}
        helpText="Long-term: 0%, 15%, or 20%"
      />
      <PercentInput
        label="Dividend Yield"
        value={config.dividendYield}
        onChange={(v) => updateConfig({ dividendYield: v })}
        max={20}
      />
      <div className="sm:col-span-2">
        <ToggleSwitch
          label="Reinvest Dividends"
          checked={config.reinvestDividends}
          onChange={(v) => updateConfig({ reinvestDividends: v })}
          helpText="Automatically reinvest dividend income"
        />
      </div>
    </div>
  )
}
