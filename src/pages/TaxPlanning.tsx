import { useState, useMemo } from 'react'
import { Plus, Trash2, Info } from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ReTooltip,
  Cell,
} from 'recharts'
import PageWrapper from '@/components/layout/PageWrapper'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Tooltip from '@/components/ui/Tooltip'
import { useStore } from '@/store/useStore'
import { useProjection } from '@/hooks/useProjection'
import { useToast } from '@/components/ui/Toast'
import { calculateFederalTax } from '@/engine/tax'
import { federalTaxBrackets, standardDeduction } from '@/constants/taxBrackets'
import { formatCurrency, formatPercent, formatCompactCurrency } from '@/utils/format'
import type { RothConversion } from '@/types'

const BRACKET_COLORS = ['#22c55e', '#84cc16', '#eab308', '#f97316', '#ef4444', '#dc2626', '#991b1b']

export default function TaxPlanning() {
  const profile = useStore((s) => s.userProfile)
  const scenario = useStore((s) => s.getActiveScenario())
  const addRothConversion = useStore((s) => s.addRothConversion)
  const updateRothConversion = useStore((s) => s.updateRothConversion)
  const deleteRothConversion = useStore((s) => s.deleteRothConversion)
  const { addToast } = useToast()
  const projection = useProjection()

  const [selectedYear, setSelectedYear] = useState<number | null>(null)

  const rothConversions = scenario?.rothConversions ?? []
  const accounts = scenario?.accounts ?? []
  const traditionalAccounts = accounts.filter((a) => a.enabled && (a.accountType === '401k' || a.accountType === 'traditional-ira'))
  const currentYear = new Date().getFullYear()

  // Tax bracket visualization for current or selected year
  const yearIdx = selectedYear
    ? projection.findIndex((p) => p.year === selectedYear)
    : 0
  const yearData = projection[yearIdx >= 0 ? yearIdx : 0]
  const estimatedIncome = yearData?.taxableIncome ?? 80000

  const brackets = federalTaxBrackets[profile.filingStatus]
  const deduction = standardDeduction[profile.filingStatus]
  const taxableIncome = Math.max(0, estimatedIncome - deduction)
  const taxResult = calculateFederalTax(estimatedIncome, profile.filingStatus)

  const bracketData = useMemo(() => {
    return brackets.map((bracket, i) => {
      const inBracket = Math.max(0, Math.min(taxableIncome, bracket.max) - bracket.min)
      return {
        bracket: `${formatPercent(bracket.rate * 100)}`,
        range: `${formatCompactCurrency(bracket.min)} - ${bracket.max === Infinity ? '...' : formatCompactCurrency(bracket.max)}`,
        amount: inBracket,
        tax: inBracket * bracket.rate,
        rate: bracket.rate,
        index: i,
      }
    })
  }, [brackets, taxableIncome])

  // Withdrawal order for strategy display
  const withdrawalOrder = [
    { type: 'Taxable Brokerage', reason: 'Taxed at capital gains rates (typically lower)', order: 1 },
    { type: '401(k) / Trad. IRA', reason: 'Taxed as ordinary income, subject to RMDs at 73', order: 2 },
    { type: 'HSA', reason: 'Tax-free for medical expenses', order: 3 },
    { type: 'Roth IRA', reason: 'Tax-free withdrawals, no RMDs — let it grow longest', order: 4 },
  ]

  // Roth conversion form state
  const [convYear, setConvYear] = useState(currentYear)
  const [convAmount, setConvAmount] = useState(50000)

  const handleAddConversion = () => {
    if (traditionalAccounts.length === 0) {
      addToast('error', 'Add a 401(k) or Traditional IRA first')
      return
    }
    addRothConversion({
      year: convYear,
      amount: convAmount,
      sourceAccountId: traditionalAccounts[0].id,
      fiveYearRuleStart: convYear,
    })
    addToast('success', `Roth conversion of ${formatCurrency(convAmount)} added for ${convYear}`)
  }

  // Roth conversion ladder timeline
  const sortedConversions = [...rothConversions].sort((a, b) => a.year - b.year)

  return (
    <PageWrapper title="Tax Planning" subtitle="Optimize your tax strategy across retirement">
      <div className="space-y-6">
        {/* Tax Rate Summary */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <p className="text-sm text-gray-500 dark:text-gray-400">Estimated Taxable Income</p>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">{formatCurrency(estimatedIncome)}</p>
            <p className="mt-1 text-xs text-gray-400">After standard deduction: {formatCurrency(taxableIncome)}</p>
          </Card>
          <Card>
            <div className="flex items-center gap-1">
              <p className="text-sm text-gray-500 dark:text-gray-400">Effective Tax Rate</p>
              <Tooltip content="Total tax divided by gross income" />
            </div>
            <p className="mt-1 text-2xl font-bold text-green-600 dark:text-green-400">
              {formatPercent(taxResult.effectiveRate * 100)}
            </p>
            <p className="mt-1 text-xs text-gray-400">Federal tax: {formatCurrency(taxResult.totalTax)}</p>
          </Card>
          <Card>
            <div className="flex items-center gap-1">
              <p className="text-sm text-gray-500 dark:text-gray-400">Marginal Tax Rate</p>
              <Tooltip content="Tax rate on your next dollar of income" />
            </div>
            <p className="mt-1 text-2xl font-bold text-amber-600 dark:text-amber-400">
              {formatPercent(taxResult.marginalRate * 100)}
            </p>
            <p className="mt-1 text-xs text-gray-400">Filing: {profile.filingStatus.replace(/-/g, ' ')}</p>
          </Card>
        </div>

        {/* Year selector */}
        {projection.length > 0 && (
          <Card>
            <div className="flex items-center gap-4">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">View tax year:</label>
              <select
                value={selectedYear ?? projection[0]?.year}
                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              >
                {projection.map((p) => (
                  <option key={p.year} value={p.year}>
                    {p.year} (age {p.age})
                  </option>
                ))}
              </select>
            </div>
          </Card>
        )}

        {/* Tax Bracket Visualization */}
        <Card>
          <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">
            Federal Tax Bracket Breakdown
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={bracketData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.5} horizontal={false} />
              <XAxis
                type="number"
                tickFormatter={(v) => formatCompactCurrency(v)}
                tick={{ fontSize: 12, fill: '#9ca3af' }}
              />
              <YAxis
                type="category"
                dataKey="bracket"
                tick={{ fontSize: 12, fill: '#9ca3af' }}
                width={50}
              />
              <ReTooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null
                  const d = payload[0].payload
                  return (
                    <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-lg dark:border-gray-700 dark:bg-gray-800">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">{d.bracket} Bracket</p>
                      <p className="text-xs text-gray-500">{d.range}</p>
                      <p className="mt-1 text-xs">Income in bracket: <span className="font-medium text-gray-900 dark:text-white">{formatCurrency(d.amount)}</span></p>
                      <p className="text-xs">Tax from bracket: <span className="font-medium text-red-600 dark:text-red-400">{formatCurrency(d.tax)}</span></p>
                    </div>
                  )
                }}
              />
              <Bar dataKey="amount" radius={[0, 4, 4, 0]}>
                {bracketData.map((entry) => (
                  <Cell key={entry.index} fill={BRACKET_COLORS[entry.index % BRACKET_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Roth Conversion Ladder */}
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Roth Conversion Ladder</h3>
              <Tooltip content="Convert Traditional IRA/401k to Roth over time to reduce future tax burden. Converted amounts are penalty-free after 5 years." />
            </div>
          </div>

          {/* Add conversion form */}
          <div className="mb-4 flex flex-wrap items-end gap-3 rounded-lg border border-gray-100 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-800/50">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Year</label>
              <input
                type="number"
                value={convYear}
                onChange={(e) => setConvYear(parseInt(e.target.value) || currentYear)}
                min={currentYear}
                className="w-24 rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Amount ($)</label>
              <input
                type="number"
                value={convAmount}
                onChange={(e) => setConvAmount(parseFloat(e.target.value) || 0)}
                min={0}
                step={1000}
                className="w-32 rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              />
            </div>
            <Button size="sm" onClick={handleAddConversion}>
              <Plus className="h-3.5 w-3.5" />
              Add
            </Button>
          </div>

          {sortedConversions.length === 0 ? (
            <p className="py-4 text-center text-sm text-gray-400">
              No Roth conversions planned. Add conversions above to model a conversion ladder.
            </p>
          ) : (
            <div className="space-y-2">
              {sortedConversions.map((conv) => {
                const fiveYearMet = currentYear - conv.fiveYearRuleStart >= 5
                const taxImpact = conv.amount * taxResult.marginalRate

                return (
                  <div
                    key={conv.id}
                    className="flex items-center justify-between rounded-lg border border-gray-100 px-4 py-3 dark:border-gray-800"
                  >
                    <div className="flex items-center gap-4">
                      <div>
                        <span className="font-medium text-gray-900 dark:text-white">{conv.year}</span>
                        <span className="ml-2 text-sm text-gray-500">
                          Convert {formatCurrency(conv.amount)}
                        </span>
                      </div>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        fiveYearMet
                          ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                          : 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300'
                      }`}>
                        {fiveYearMet ? '5-yr rule met' : `Penalty-free ${conv.fiveYearRuleStart + 5}`}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-500">
                        Est. tax: <span className="text-red-600 dark:text-red-400">{formatCurrency(taxImpact)}</span>
                      </span>
                      <button
                        onClick={() => {
                          deleteRothConversion(conv.id)
                          addToast('success', 'Conversion removed')
                        }}
                        className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )
              })}
              <div className="mt-2 rounded-lg bg-gray-50 p-3 text-xs text-gray-500 dark:bg-gray-800/50 dark:text-gray-400">
                <Info className="mr-1 inline h-3.5 w-3.5" />
                Total planned conversions: {formatCurrency(sortedConversions.reduce((s, c) => s + c.amount, 0))} over {sortedConversions.length} year(s).
                Converted amounts become penalty-free 5 years after conversion.
              </div>
            </div>
          )}
        </Card>

        {/* Withdrawal Strategy */}
        <Card>
          <div className="mb-4 flex items-center gap-2">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Tax-Optimal Withdrawal Order</h3>
            <Tooltip content="Withdraw from accounts in this order to minimize lifetime taxes" />
          </div>
          <div className="space-y-2">
            {withdrawalOrder.map((item) => (
              <div
                key={item.type}
                className="flex items-center gap-3 rounded-lg border border-gray-100 px-4 py-3 dark:border-gray-800"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-700 dark:bg-primary-900 dark:text-primary-300">
                  {item.order}
                </span>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{item.type}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{item.reason}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </PageWrapper>
  )
}
