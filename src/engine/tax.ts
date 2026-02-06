import type { FilingStatus } from '@/types'
import { federalTaxBrackets, standardDeduction, type TaxBracket } from '@/constants/taxBrackets'

export interface TaxResult {
  totalTax: number
  effectiveRate: number
  marginalRate: number
  bracketBreakdown: { rate: number; taxableAmount: number; tax: number }[]
}

export function calculateFederalTax(
  grossIncome: number,
  filingStatus: FilingStatus,
  customBrackets?: TaxBracket[],
): TaxResult {
  const brackets = customBrackets ?? federalTaxBrackets[filingStatus]
  const deduction = standardDeduction[filingStatus]
  const taxableIncome = Math.max(0, grossIncome - deduction)

  if (taxableIncome <= 0) {
    return { totalTax: 0, effectiveRate: 0, marginalRate: brackets[0].rate, bracketBreakdown: [] }
  }

  let totalTax = 0
  let marginalRate = 0
  const breakdown: TaxResult['bracketBreakdown'] = []

  for (const bracket of brackets) {
    if (taxableIncome <= bracket.min) break

    const taxableInBracket = Math.min(taxableIncome, bracket.max) - bracket.min
    const tax = taxableInBracket * bracket.rate
    totalTax += tax
    marginalRate = bracket.rate

    if (taxableInBracket > 0) {
      breakdown.push({ rate: bracket.rate, taxableAmount: taxableInBracket, tax })
    }
  }

  return {
    totalTax,
    effectiveRate: grossIncome > 0 ? totalTax / grossIncome : 0,
    marginalRate,
    bracketBreakdown: breakdown,
  }
}

export function calculateSSTaxation(ssIncome: number, otherIncome: number, filingStatus: FilingStatus): number {
  const combinedIncome = otherIncome + ssIncome * 0.5

  let taxablePercent = 0
  if (filingStatus === 'married-filing-jointly') {
    if (combinedIncome > 44000) taxablePercent = 0.85
    else if (combinedIncome > 32000) taxablePercent = 0.50
  } else {
    if (combinedIncome > 34000) taxablePercent = 0.85
    else if (combinedIncome > 25000) taxablePercent = 0.50
  }

  return ssIncome * taxablePercent
}
