import type { AccountType } from '@/types'

interface ContributionLimit {
  under50: number
  over50: number
}

export const contributionLimits: Record<number, Partial<Record<AccountType, ContributionLimit>>> = {
  2025: {
    '401k': { under50: 23500, over50: 31000 },
    'roth-ira': { under50: 7000, over50: 8000 },
    'traditional-ira': { under50: 7000, over50: 8000 },
    'hsa': { under50: 4300, over50: 5550 }, // self-only; family: 8550/9800
  },
}

export const hsaFamilyLimits: Record<number, ContributionLimit> = {
  2025: { under50: 8550, over50: 9800 },
}

export function getContributionLimit(
  accountType: AccountType,
  year: number,
  age: number,
  hsaCoverageType?: 'self' | 'family',
): number | null {
  const yearLimits = contributionLimits[year] ?? contributionLimits[2025]
  if (!yearLimits) return null

  if (accountType === 'hsa' && hsaCoverageType === 'family') {
    const familyLimit = hsaFamilyLimits[year] ?? hsaFamilyLimits[2025]
    if (!familyLimit) return null
    return age >= 50 ? familyLimit.over50 : familyLimit.under50
  }

  const limit = yearLimits[accountType]
  if (!limit) return null
  return age >= 50 ? limit.over50 : limit.under50
}
