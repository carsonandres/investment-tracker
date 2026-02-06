import type {
  Scenario,
  UserProfile,
  ProjectionYear,
  Account,
  Config401k,
  ConfigSocialSecurity,
} from '@/types'
import { calculateFederalTax, calculateSSTaxation } from './tax'
import { calculateRMD } from './rmd'
import { calculateSSBenefit } from './socialSecurity'
import { getTotalConversionAmount } from './rothConversion'

interface ProjectionOverrides {
  growthRateOverride?: number // For Monte Carlo
}

export function runProjection(
  scenario: Scenario,
  profile: UserProfile,
  overrides?: ProjectionOverrides,
): ProjectionYear[] {
  const currentYear = new Date().getFullYear()
  const yearsToProject = profile.lifeExpectancy - profile.currentAge
  const results: ProjectionYear[] = []

  // Initialize account balances
  const balances: Record<string, number> = {}
  for (const account of scenario.accounts) {
    if (account.enabled) {
      balances[account.id] = account.balance
    }
  }

  for (let i = 0; i <= yearsToProject; i++) {
    const year = currentYear + i
    const age = profile.currentAge + i
    const inflationFactor = Math.pow(1 + profile.inflationRate / 100, i)
    const isRetired = age >= profile.retirementAge

    let totalContributions = 0
    let totalGrowth = 0
    let totalWithdrawals = 0
    let taxableIncome = 0
    let ssIncome = 0
    let rmdTotal = 0

    const enabledAccounts = scenario.accounts.filter((a) => a.enabled)

    // 1. Apply life events
    for (const event of scenario.lifeEvents) {
      if (event.year === year || (event.isRecurring && year >= event.year && year < event.year + event.recurringYears)) {
        // Distribute event amount across affected accounts
        if (event.affectedAccountIds.length > 0) {
          const perAccount = event.amount / event.affectedAccountIds.length
          for (const accountId of event.affectedAccountIds) {
            if (balances[accountId] !== undefined) {
              balances[accountId] += perAccount
              if (perAccount > 0) totalContributions += perAccount
              else totalWithdrawals += Math.abs(perAccount)
            }
          }
        }
      }
    }

    // 2. Contributions (only pre-retirement for most accounts)
    for (const account of enabledAccounts) {
      if (account.accountType === 'social-security') continue

      if (!isRetired || account.accountType === 'brokerage') {
        const contribution = account.annualContribution
        balances[account.id] = (balances[account.id] ?? 0) + contribution
        totalContributions += contribution

        // 401k employer match
        if (account.accountType === '401k') {
          const config = account.config as Config401k
          const matchablePercent = Math.min(contribution / config.salary, config.employerMatchCap / 100)
          const match = config.salary * matchablePercent * (config.employerMatchPercent / 100) * (config.vestingPercent / 100)
          balances[account.id] += match
          totalContributions += match
        }

        // Track tax-deductible contributions
        if (account.accountType === '401k' || account.accountType === 'traditional-ira') {
          taxableIncome -= contribution
        }
      }
    }

    // 3. Growth
    for (const account of enabledAccounts) {
      if (account.accountType === 'social-security') continue
      const rate = (overrides?.growthRateOverride ?? account.growthRate) / 100
      const growth = (balances[account.id] ?? 0) * rate
      balances[account.id] = (balances[account.id] ?? 0) + growth
      totalGrowth += growth
    }

    // 4. Roth conversions
    const conversionAmount = getTotalConversionAmount(scenario.rothConversions, year)
    if (conversionAmount > 0) {
      taxableIncome += conversionAmount
    }

    // 5. RMDs (Traditional IRA, 401k)
    for (const account of enabledAccounts) {
      if (account.accountType === '401k' || account.accountType === 'traditional-ira') {
        const rmd = calculateRMD(balances[account.id] ?? 0, age)
        if (rmd > 0) {
          balances[account.id] = (balances[account.id] ?? 0) - rmd
          totalWithdrawals += rmd
          taxableIncome += rmd
          rmdTotal += rmd
        }
      }
    }

    // 6. Social Security
    for (const account of enabledAccounts) {
      if (account.accountType === 'social-security') {
        const config = account.config as ConfigSocialSecurity
        if (age >= config.claimingAge) {
          const monthly = calculateSSBenefit(config.monthlyBenefitAtFRA, config.fullRetirementAge, config.claimingAge)
          const annual = monthly * 12
          ssIncome += annual
          // SS taxation
          const taxableSS = calculateSSTaxation(annual, taxableIncome, profile.filingStatus)
          taxableIncome += taxableSS
        }
      }
    }

    // 7. Retirement withdrawals
    if (isRetired) {
      const expensesNeeded = profile.annualExpenses * inflationFactor - ssIncome - rmdTotal
      if (expensesNeeded > 0) {
        let remaining = expensesNeeded
        // Withdraw from taxable first, then traditional, then Roth
        const withdrawalOrder = getWithdrawalOrder(enabledAccounts)
        for (const account of withdrawalOrder) {
          if (remaining <= 0) break
          const available = balances[account.id] ?? 0
          const withdrawal = Math.min(remaining, available)
          balances[account.id] = available - withdrawal
          totalWithdrawals += withdrawal
          remaining -= withdrawal

          if (account.accountType === '401k' || account.accountType === 'traditional-ira') {
            taxableIncome += withdrawal
          }
        }
      }
    }

    // 8. Calculate taxes
    const totalTaxableIncome = Math.max(0, taxableIncome + (isRetired ? 0 : 80000))
    const taxResult = calculateFederalTax(totalTaxableIncome, profile.filingStatus)

    const totalPortfolio = Object.values(balances).reduce((sum, b) => sum + Math.max(0, b), 0)

    results.push({
      year,
      age,
      accounts: { ...balances },
      totalPortfolio,
      totalContributions,
      totalGrowth,
      totalWithdrawals,
      taxableIncome: totalTaxableIncome,
      federalTax: taxResult.totalTax,
      effectiveTaxRate: taxResult.effectiveRate,
      socialSecurityIncome: ssIncome,
      rmdAmount: rmdTotal,
      inflationFactor,
      realPortfolioValue: totalPortfolio / inflationFactor,
    })
  }

  return results
}

function getWithdrawalOrder(accounts: Account[]): Account[] {
  const order: Account['accountType'][] = ['brokerage', '401k', 'traditional-ira', 'hsa', 'roth-ira']
  return accounts
    .filter((a) => order.includes(a.accountType))
    .sort((a, b) => order.indexOf(a.accountType) - order.indexOf(b.accountType))
}
