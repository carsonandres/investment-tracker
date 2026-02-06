import type { ProjectionYear, Scenario, UserProfile } from '@/types'
import Papa from 'papaparse'
import jsPDF from 'jspdf'
import { formatCurrency, formatPercent } from './format'

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9-_ ]/g, '').replace(/\s+/g, '-').toLowerCase()
}

function getDateStr(): string {
  return new Date().toISOString().slice(0, 10)
}

export function exportProjectionCSV(
  projection: ProjectionYear[],
  scenarioName: string,
  accountNames: Record<string, string>,
) {
  const rows = projection.map((row) => {
    const base: Record<string, string | number> = {
      Year: row.year,
      Age: row.age,
    }
    // Individual account balances
    for (const [id, balance] of Object.entries(row.accounts)) {
      base[accountNames[id] ?? id] = Math.round(balance)
    }
    base['Total Portfolio'] = Math.round(row.totalPortfolio)
    base['Annual Contributions'] = Math.round(row.totalContributions)
    base['Annual Growth'] = Math.round(row.totalGrowth)
    base['Annual Withdrawals'] = Math.round(row.totalWithdrawals)
    base['Federal Tax'] = Math.round(row.federalTax)
    base['Effective Tax Rate'] = `${(row.effectiveTaxRate * 100).toFixed(1)}%`
    base['Social Security Income'] = Math.round(row.socialSecurityIncome)
    base['RMD Amount'] = Math.round(row.rmdAmount)
    base['Inflation-Adjusted Total'] = Math.round(row.realPortfolioValue)
    return base
  })

  const csv = Papa.unparse(rows)
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${sanitizeFilename(scenarioName)}-projection-${getDateStr()}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export async function exportScenarioPDF(
  projection: ProjectionYear[],
  scenario: Scenario,
  profile: UserProfile,
) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 15
  let y = 20

  // Title
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text(scenario.name, margin, y)
  y += 8

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(120, 120, 120)
  doc.text(`Generated ${new Date().toLocaleDateString()} | RetireWise`, margin, y)
  y += 12

  // Summary metrics
  doc.setTextColor(0, 0, 0)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('Summary', margin, y)
  y += 7

  const retirementIdx = projection.findIndex((p) => p.age >= profile.retirementAge)
  const atRetirement = retirementIdx >= 0 ? projection[retirementIdx] : null
  const endData = projection[projection.length - 1]
  const currentData = projection[0]

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  const metrics = [
    ['Current Age', `${profile.currentAge}`],
    ['Retirement Age', `${profile.retirementAge}`],
    ['Current Portfolio', formatCurrency(currentData?.totalPortfolio ?? 0)],
    ['At Retirement', formatCurrency(atRetirement?.totalPortfolio ?? 0)],
    ['End Value (age ' + profile.lifeExpectancy + ')', formatCurrency(endData?.totalPortfolio ?? 0)],
    ['Filing Status', profile.filingStatus.replace(/-/g, ' ')],
    ['Inflation Rate', `${profile.inflationRate}%`],
    ['Safe Withdrawal Rate', `${profile.safeWithdrawalRate}%`],
  ]

  for (const [label, value] of metrics) {
    doc.text(`${label}: ${value}`, margin, y)
    y += 5
  }
  y += 5

  // Accounts
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('Accounts', margin, y)
  y += 7

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  for (const account of scenario.accounts) {
    const status = account.enabled ? '' : ' (disabled)'
    doc.text(
      `${account.name}${status}: ${formatCurrency(account.balance)} | +${formatCurrency(account.annualContribution)}/yr | ${account.growthRate}% growth`,
      margin,
      y,
    )
    y += 4.5
    if (y > 270) {
      doc.addPage()
      y = 20
    }
  }
  y += 5

  // Life events
  if (scenario.lifeEvents.length > 0) {
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text('Life Events', margin, y)
    y += 7

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    for (const event of scenario.lifeEvents) {
      doc.text(`${event.year} - ${event.name}: ${formatCurrency(event.amount)}`, margin, y)
      y += 4.5
      if (y > 270) {
        doc.addPage()
        y = 20
      }
    }
    y += 5
  }

  // Projection table (abbreviated - every 5 years)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('Projection Highlights', margin, y)
  y += 7

  // Table header
  doc.setFontSize(8)
  doc.setFont('helvetica', 'bold')
  const cols = [margin, margin + 15, margin + 30, margin + 65, margin + 95, margin + 125]
  doc.text('Year', cols[0], y)
  doc.text('Age', cols[1], y)
  doc.text('Portfolio', cols[2], y)
  doc.text('Contributions', cols[3], y)
  doc.text('Withdrawals', cols[4], y)
  doc.text('Tax Rate', cols[5], y)
  y += 1
  doc.setDrawColor(200, 200, 200)
  doc.line(margin, y, pageWidth - margin, y)
  y += 4

  doc.setFont('helvetica', 'normal')
  for (const row of projection) {
    if (row.year % 5 !== 0 && row !== projection[0] && row !== projection[projection.length - 1]) continue
    doc.text(`${row.year}`, cols[0], y)
    doc.text(`${row.age}`, cols[1], y)
    doc.text(formatCurrency(row.totalPortfolio), cols[2], y)
    doc.text(formatCurrency(row.totalContributions), cols[3], y)
    doc.text(formatCurrency(row.totalWithdrawals), cols[4], y)
    doc.text(formatPercent(row.effectiveTaxRate * 100), cols[5], y)
    y += 4.5
    if (y > 270) {
      doc.addPage()
      y = 20
    }
  }

  doc.save(`${sanitizeFilename(scenario.name)}-report-${getDateStr()}.pdf`)
}
