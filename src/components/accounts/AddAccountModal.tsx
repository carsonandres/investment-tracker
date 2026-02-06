import { Wallet, Shield, Heart, PiggyBank, TrendingUp, GraduationCap, Landmark } from 'lucide-react'
import type { AccountType, AccountConfig } from '@/types'
import Modal from '@/components/ui/Modal'
import { accountColors, accountTypeLabels } from '@/utils/colors'

interface AddAccountModalProps {
  isOpen: boolean
  onClose: () => void
  onAdd: (type: AccountType) => void
}

const accountTypeOptions: { type: AccountType; icon: typeof Wallet; description: string }[] = [
  { type: '401k', icon: Landmark, description: 'Employer-sponsored retirement plan with tax-deferred growth' },
  { type: 'roth-ira', icon: Shield, description: 'After-tax contributions with tax-free growth and withdrawals' },
  { type: 'traditional-ira', icon: Wallet, description: 'Tax-deductible contributions with tax-deferred growth' },
  { type: 'hsa', icon: Heart, description: 'Triple tax-advantaged health savings account' },
  { type: 'brokerage', icon: TrendingUp, description: 'Taxable investment account with no contribution limits' },
  { type: '529', icon: GraduationCap, description: 'Tax-advantaged education savings plan' },
  { type: 'social-security', icon: PiggyBank, description: 'Federal retirement benefit program' },
]

export function getDefaultConfig(type: AccountType): AccountConfig {
  switch (type) {
    case '401k':
      return { type: '401k', salary: 100000, employerMatchType: 'percent', employerMatchPercent: 50, employerMatchCap: 6, vestingPercent: 100 }
    case 'roth-ira':
      return { type: 'roth-ira', income: 100000, backdoorRoth: false }
    case 'traditional-ira':
      return { type: 'traditional-ira', isDeductible: true, hasCoverage401k: false }
    case 'hsa':
      return { type: 'hsa', coverageType: 'self' }
    case 'brokerage':
      return { type: 'brokerage', capitalGainsRate: 15, dividendYield: 2, reinvestDividends: true }
    case '529':
      return { type: '529', beneficiary: '', stateDeduction: 0, targetYear: 2040 }
    case 'social-security':
      return { type: 'social-security', monthlyBenefitAtFRA: 2500, fullRetirementAge: 67, claimingAge: 67 }
  }
}

export default function AddAccountModal({ isOpen, onClose, onAdd }: AddAccountModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Account" maxWidth="max-w-2xl">
      <div className="grid gap-3 sm:grid-cols-2">
        {accountTypeOptions.map(({ type, icon: Icon, description }) => {
          const color = accountColors[type]
          return (
            <button
              key={type}
              onClick={() => onAdd(type)}
              className="flex items-start gap-3 rounded-xl border border-gray-200 p-4 text-left transition-all hover:border-primary-300 hover:bg-primary-50 dark:border-gray-700 dark:hover:border-primary-700 dark:hover:bg-primary-950"
            >
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                style={{ backgroundColor: `${color.hex}20`, color: color.hex }}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <div className="font-medium text-gray-900 dark:text-white">
                  {accountTypeLabels[type]}
                </div>
                <div className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                  {description}
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </Modal>
  )
}
