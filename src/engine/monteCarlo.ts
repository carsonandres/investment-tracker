import type { Scenario, UserProfile, MonteCarloResult } from '@/types'
import { runProjection } from './projection'

// Box-Muller transform for normal random numbers
function normalRandom(mean: number, stdDev: number): number {
  const u1 = Math.random()
  const u2 = Math.random()
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
  return mean + stdDev * z
}

export function runMonteCarlo(
  scenario: Scenario,
  profile: UserProfile,
  simulations = 1000,
  stdDev = 15,
): MonteCarloResult {
  const yearsToProject = profile.lifeExpectancy - profile.currentAge + 1
  // Collect ending portfolio values for each simulation at each year
  const allPortfolios: number[][] = Array.from({ length: yearsToProject }, () => [])

  for (let sim = 0; sim < simulations; sim++) {
    // For each simulation, randomize the growth rate each year
    // We run the full projection once per sim with a randomized override
    // For simplicity, use a single randomized return per year across all accounts
    const yearlyReturns: number[] = []
    for (let y = 0; y < yearsToProject; y++) {
      // Use the mean growth rate across enabled accounts
      const enabledAccounts = scenario.accounts.filter((a) => a.enabled && a.accountType !== 'social-security')
      const meanRate = enabledAccounts.length > 0
        ? enabledAccounts.reduce((s, a) => s + a.growthRate, 0) / enabledAccounts.length
        : 7
      yearlyReturns.push(normalRandom(meanRate, stdDev))
    }

    // Run a modified projection with year-varying returns
    const projection = runProjectionMonteCarlo(scenario, profile, yearlyReturns)
    for (let y = 0; y < Math.min(projection.length, yearsToProject); y++) {
      allPortfolios[y].push(projection[y])
    }
  }

  // Calculate percentiles at each year
  const percentile = (arr: number[], p: number) => {
    const sorted = [...arr].sort((a, b) => a - b)
    const idx = Math.floor(p * sorted.length)
    return sorted[Math.min(idx, sorted.length - 1)]
  }

  const p10: number[] = []
  const p25: number[] = []
  const p50: number[] = []
  const p75: number[] = []
  const p90: number[] = []

  for (let y = 0; y < yearsToProject; y++) {
    const vals = allPortfolios[y]
    if (vals.length === 0) {
      p10.push(0); p25.push(0); p50.push(0); p75.push(0); p90.push(0)
    } else {
      p10.push(percentile(vals, 0.10))
      p25.push(percentile(vals, 0.25))
      p50.push(percentile(vals, 0.50))
      p75.push(percentile(vals, 0.75))
      p90.push(percentile(vals, 0.90))
    }
  }

  // Success rate: % of simulations where portfolio is > 0 at end
  const lastYearPortfolios = allPortfolios[yearsToProject - 1] ?? []
  const successes = lastYearPortfolios.filter((v) => v > 0).length
  const successRate = lastYearPortfolios.length > 0 ? successes / lastYearPortfolios.length : 0

  const medianEndingValue = p50[p50.length - 1] ?? 0

  return {
    percentiles: { p10, p25, p50, p75, p90 },
    successRate,
    medianEndingValue,
    simulations,
  }
}

// Simplified projection that takes year-varying growth rates
function runProjectionMonteCarlo(
  scenario: Scenario,
  profile: UserProfile,
  yearlyReturns: number[],
): number[] {
  const yearsToProject = profile.lifeExpectancy - profile.currentAge
  const results: number[] = []
  const currentYear = new Date().getFullYear()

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
    const growthOverride = yearlyReturns[i] ?? 7

    const enabledAccounts = scenario.accounts.filter((a) => a.enabled)

    // Life events
    for (const event of scenario.lifeEvents) {
      if (event.year === year || (event.isRecurring && year >= event.year && year < event.year + event.recurringYears)) {
        if (event.affectedAccountIds.length > 0) {
          const perAccount = event.amount / event.affectedAccountIds.length
          for (const accountId of event.affectedAccountIds) {
            if (balances[accountId] !== undefined) {
              balances[accountId] += perAccount
            }
          }
        }
      }
    }

    // Contributions
    for (const account of enabledAccounts) {
      if (account.accountType === 'social-security') continue
      if (!isRetired || account.accountType === 'brokerage') {
        balances[account.id] = (balances[account.id] ?? 0) + account.annualContribution
      }
    }

    // Growth with randomized return
    for (const account of enabledAccounts) {
      if (account.accountType === 'social-security') continue
      const rate = growthOverride / 100
      balances[account.id] = (balances[account.id] ?? 0) * (1 + rate)
    }

    // Retirement withdrawals
    if (isRetired) {
      const expenses = profile.annualExpenses * inflationFactor
      let remaining = expenses
      const withdrawOrder = ['brokerage', '401k', 'traditional-ira', 'hsa', 'roth-ira']
      for (const type of withdrawOrder) {
        if (remaining <= 0) break
        for (const account of enabledAccounts) {
          if (remaining <= 0) break
          if (account.accountType === type) {
            const available = Math.max(0, balances[account.id] ?? 0)
            const w = Math.min(remaining, available)
            balances[account.id] = (balances[account.id] ?? 0) - w
            remaining -= w
          }
        }
      }
    }

    const total = Object.values(balances).reduce((s, b) => s + Math.max(0, b), 0)
    results.push(total)
  }

  return results
}
