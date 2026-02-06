import { uniformLifetimeTable, RMD_START_AGE } from '@/constants/rmdTable'

export function calculateRMD(balance: number, age: number): number {
  if (age < RMD_START_AGE) return 0

  const distributionPeriod = uniformLifetimeTable[age]
  if (!distributionPeriod) {
    // Beyond table: use last available
    return balance / 2.0
  }

  return balance / distributionPeriod
}
