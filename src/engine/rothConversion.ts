import type { RothConversion } from '@/types'

export function getRothConversionsForYear(
  conversions: RothConversion[],
  year: number,
): RothConversion[] {
  return conversions.filter((c) => c.year === year)
}

export function isFiveYearRuleMet(conversion: RothConversion, currentYear: number): boolean {
  return currentYear - conversion.fiveYearRuleStart >= 5
}

export function getTotalConversionAmount(conversions: RothConversion[], year: number): number {
  return conversions
    .filter((c) => c.year === year)
    .reduce((sum, c) => sum + c.amount, 0)
}
