import { useState } from 'react'
import { Plus, Wallet } from 'lucide-react'
import PageWrapper from '@/components/layout/PageWrapper'
import Button from '@/components/ui/Button'
import EmptyState from '@/components/ui/EmptyState'
import AccountCard from '@/components/accounts/AccountCard'
import AddAccountModal, { getDefaultConfig } from '@/components/accounts/AddAccountModal'
import { useStore } from '@/store/useStore'
import { useToast } from '@/components/ui/Toast'
import { accountTypeLabels } from '@/utils/colors'
import type { AccountType } from '@/types'

export default function Accounts() {
  const [showModal, setShowModal] = useState(false)
  const accounts = useStore((s) => s.getActiveAccounts())
  const addAccount = useStore((s) => s.addAccount)
  const updateAccount = useStore((s) => s.updateAccount)
  const deleteAccount = useStore((s) => s.deleteAccount)
  const toggleAccount = useStore((s) => s.toggleAccount)
  const settings = useStore((s) => s.settings)
  const { addToast } = useToast()

  const handleAdd = (type: AccountType) => {
    addAccount({
      name: accountTypeLabels[type],
      accountType: type,
      balance: 0,
      annualContribution: 0,
      growthRate: settings.defaultGrowthRate,
      enabled: true,
      config: getDefaultConfig(type),
    })
    setShowModal(false)
    addToast('success', `${accountTypeLabels[type]} account added`)
  }

  const handleDelete = (id: string, name: string) => {
    deleteAccount(id)
    addToast('info', `${name} deleted`)
  }

  return (
    <PageWrapper
      title="Accounts"
      subtitle="Manage your investment and retirement accounts"
      actions={
        <Button onClick={() => setShowModal(true)}>
          <Plus className="h-4 w-4" />
          Add Account
        </Button>
      }
    >
      {accounts.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="No accounts yet"
          description="Add your first investment or retirement account to start planning."
          actionLabel="Add Account"
          onAction={() => setShowModal(true)}
        />
      ) : (
        <div className="space-y-4">
          {accounts.map((account) => (
            <AccountCard
              key={account.id}
              account={account}
              onUpdate={(updates) => updateAccount(account.id, updates)}
              onDelete={() => handleDelete(account.id, account.name)}
              onToggle={() => toggleAccount(account.id)}
            />
          ))}
        </div>
      )}

      <AddAccountModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onAdd={handleAdd}
      />
    </PageWrapper>
  )
}
