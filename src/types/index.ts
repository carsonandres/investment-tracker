// Account Types
export type AccountType =
  | '401k'
  | 'roth-ira'
  | 'traditional-ira'
  | 'hsa'
  | 'brokerage'
  | '529'
  | 'social-security'

// Account-specific config types
export interface Config401k {
  type: '401k'
  salary: number
  employerMatchType: 'percent' | 'dollar'
  employerMatchPercent: number
  employerMatchCap: number
  vestingPercent: number
}

export interface ConfigRothIRA {
  type: 'roth-ira'
  income: number
  backdoorRoth: boolean
}

export interface ConfigTraditionalIRA {
  type: 'traditional-ira'
  isDeductible: boolean
  hasCoverage401k: boolean
}

export interface ConfigHSA {
  type: 'hsa'
  coverageType: 'self' | 'family'
}

export interface ConfigBrokerage {
  type: 'brokerage'
  capitalGainsRate: number
  dividendYield: number
  reinvestDividends: boolean
}

export interface Config529 {
  type: '529'
  beneficiary: string
  stateDeduction: number
  targetYear: number
}

export interface ConfigSocialSecurity {
  type: 'social-security'
  monthlyBenefitAtFRA: number
  fullRetirementAge: number
  claimingAge: number
}

export type AccountConfig =
  | Config401k
  | ConfigRothIRA
  | ConfigTraditionalIRA
  | ConfigHSA
  | ConfigBrokerage
  | Config529
  | ConfigSocialSecurity

// Account
export interface Account {
  id: string
  name: string
  accountType: AccountType
  balance: number
  annualContribution: number
  growthRate: number
  enabled: boolean
  config: AccountConfig
}

// Life Events
export type LifeEventType =
  | 'home-purchase'
  | 'college'
  | 'career-change'
  | 'inheritance'
  | 'marriage'
  | 'child'
  | 'retirement'
  | 'relocation'
  | 'health-event'
  | 'custom'

export interface LifeEvent {
  id: string
  name: string
  type: LifeEventType
  year: number
  amount: number
  isRecurring: boolean
  recurringYears: number
  affectedAccountIds: string[]
  description: string
}

// Roth Conversions
export interface RothConversion {
  id: string
  year: number
  amount: number
  sourceAccountId: string
  fiveYearRuleStart: number
}

// Scenario
export interface Scenario {
  id: string
  name: string
  description: string
  accounts: Account[]
  lifeEvents: LifeEvent[]
  rothConversions: RothConversion[]
  createdAt: string
  updatedAt: string
}

// User Profile
export type FilingStatus = 'single' | 'married-filing-jointly' | 'married-filing-separately' | 'head-of-household'

export interface UserProfile {
  name: string
  currentAge: number
  retirementAge: number
  lifeExpectancy: number
  filingStatus: FilingStatus
  annualExpenses: number
  inflationRate: number
  safeWithdrawalRate: number
  state: string
}

// Settings
export interface AppSettings {
  showInflationAdjusted: boolean
  defaultGrowthRate: number
  monteCarloSimulations: number
  chartAnimations: boolean
}

// Projection output types
export interface ProjectionYear {
  year: number
  age: number
  accounts: Record<string, number>
  totalPortfolio: number
  totalContributions: number
  totalGrowth: number
  totalWithdrawals: number
  taxableIncome: number
  federalTax: number
  effectiveTaxRate: number
  socialSecurityIncome: number
  rmdAmount: number
  inflationFactor: number
  realPortfolioValue: number
}

export interface MonteCarloResult {
  percentiles: {
    p10: number[]
    p25: number[]
    p50: number[]
    p75: number[]
    p90: number[]
  }
  successRate: number
  medianEndingValue: number
  simulations: number
}

// Store state
export interface StoreState {
  userProfile: UserProfile
  settings: AppSettings
  scenarios: Scenario[]
  activeScenarioId: string
  lastSaved: string | null
  isHydrated: boolean
}
