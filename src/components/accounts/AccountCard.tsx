import { useState } from 'react'
import { ChevronDown, Trash2, Wallet } from 'lucide-react'
import type { Account } from '@/types'
import { accountColors, accountTypeLabels } from '@/utils/colors'
import { formatCurrency } from '@/utils/format'
import CurrencyInput from '@/components/inputs/CurrencyInput'
import PercentInput from '@/components/inputs/PercentInput'
import TextInput from '@/components/inputs/TextInput'
import ToggleSwitch from '@/components/inputs/ToggleSwitch'
import AccountForm401k from './AccountForm401k'
import AccountFormRothIRA from './AccountFormRothIRA'
import AccountFormTraditionalIRA from './AccountFormTraditionalIRA'
import AccountFormHSA from './AccountFormHSA'
import AccountFormBrokerage from './AccountFormBrokerage'
import AccountForm529 from './AccountForm529'
import AccountFormSocialSecurity from './AccountFormSocialSecurity'

interface AccountCardProps {
  account: Account
  onUpdate: (updates: Partial<Account>) => void
  onDelete: () => void
  onToggle: () => void
}

function AccountTypeForm({ account, onUpdate }: { account: Account; onUpdate: (u: Partial<Account>) => void }) {
  switch (account.accountType) {
    case '401k': return <AccountForm401k account={account} onUpdate={onUpdate} />
    case 'roth-ira': return <AccountFormRothIRA account={account} onUpdate={onUpdate} />
    case 'traditional-ira': return <AccountFormTraditionalIRA account={account} onUpdate={onUpdate} />
    case 'hsa': return <AccountFormHSA account={account} onUpdate={onUpdate} />
    case 'brokerage': return <AccountFormBrokerage account={account} onUpdate={onUpdate} />
    case '529': return <AccountForm529 account={account} onUpdate={onUpdate} />
    case 'social-security': return <AccountFormSocialSecurity account={account} onUpdate={onUpdate} />
  }
}

export default function AccountCard({ account, onUpdate, onDelete, onToggle }: AccountCardProps) {
  const [expanded, setExpanded] = useState(false)
  const color = accountColors[account.accountType]

  return (
    <div
      className={`overflow-hidden rounded-xl border bg-white shadow-sm transition-all dark:bg-gray-900 ${
        account.enabled
          ? 'border-gray-200 dark:border-gray-800'
          : 'border-gray-100 opacity-60 dark:border-gray-800/50'
      }`}
    >
      {/* Header */}
      <div className="flex items-center gap-4 p-4">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${color.hex}20`, color: color.hex }}
        >
          <Wallet className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-gray-900 dark:text-white">
              {account.name}
            </h3>
            <span
              className="rounded-full px-2 py-0.5 text-xs font-medium text-white"
              style={{ backgroundColor: color.hex }}
            >
              {accountTypeLabels[account.accountType]}
            </span>
          </div>
          <div className="mt-0.5 flex gap-4 text-sm text-gray-500 dark:text-gray-400">
            <span>Balance: {formatCurrency(account.balance)}</span>
            <span>Contribution: {formatCurrency(account.annualContribution)}/yr</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ToggleSwitch
            label=""
            checked={account.enabled}
            onChange={onToggle}
          />
          <button
            onClick={() => setExpanded(!expanded)}
            className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300"
          >
            <ChevronDown
              className={`h-5 w-5 transition-transform duration-200 ${
                expanded ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>
      </div>

      {/* Expandable content */}
      <div
        className="grid transition-[grid-template-rows] duration-300"
        style={{ gridTemplateRows: expanded ? '1fr' : '0fr' }}
      >
        <div className="overflow-hidden">
          <div className="border-t border-gray-100 p-4 dark:border-gray-800">
            <div className="mb-4 grid gap-4 sm:grid-cols-3">
              <TextInput
                label="Account Name"
                value={account.name}
                onChange={(v) => onUpdate({ name: v })}
              />
              <CurrencyInput
                label="Current Balance"
                value={account.balance}
                onChange={(v) => onUpdate({ balance: v })}
                min={0}
              />
              {account.accountType !== 'social-security' && (
                <CurrencyInput
                  label="Annual Contribution"
                  value={account.annualContribution}
                  onChange={(v) => onUpdate({ annualContribution: v })}
                  min={0}
                />
              )}
              <PercentInput
                label="Expected Growth Rate"
                value={account.growthRate}
                onChange={(v) => onUpdate({ growthRate: v })}
                max={30}
              />
            </div>
            <AccountTypeForm account={account} onUpdate={onUpdate} />
            <div className="mt-4 flex justify-end">
              <button
                onClick={onDelete}
                className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
