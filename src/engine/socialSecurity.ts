export function calculateSSBenefit(
  monthlyAtFRA: number,
  fullRetirementAge: number,
  claimingAge: number,
): number {
  if (claimingAge === fullRetirementAge) return monthlyAtFRA

  if (claimingAge < fullRetirementAge) {
    // Early claiming: reduce by 6.67% per year before FRA (up to 36 months)
    // then 5% per year beyond that
    const monthsEarly = (fullRetirementAge - claimingAge) * 12
    let reduction = 0
    if (monthsEarly <= 36) {
      reduction = monthsEarly * (5 / 9 / 100)
    } else {
      reduction = 36 * (5 / 9 / 100) + (monthsEarly - 36) * (5 / 12 / 100)
    }
    return monthlyAtFRA * (1 - reduction)
  }

  // Delayed claiming: +8% per year after FRA up to age 70
  const yearsDelayed = Math.min(claimingAge - fullRetirementAge, 70 - fullRetirementAge)
  return monthlyAtFRA * (1 + yearsDelayed * 0.08)
}
