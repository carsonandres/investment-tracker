# Retirement & Investment Planning Tracker — Claude Code Build Prompt

## Project Overview

Build a **personalized retirement and investment planning tracker** as a modern, sleek React + TypeScript web application. The app allows users to model their full financial picture across multiple account types, compare named scenarios side-by-side, visualize growth over time, and plan for retirement with tax-aware projections.

The UI should feel like a premium fintech product — clean, modern, and data-rich without being overwhelming. Think: Linear meets Fidelity's planning tools.

---

## Tech Stack

| Layer | Choice |
|-------|--------|
| Framework | React 18+ with TypeScript (strict mode) |
| Build Tool | Vite |
| Styling | Tailwind CSS 4 |
| Charting | Recharts (composable, React-native) |
| State Management | Zustand (lightweight, persists easily) |
| Data Persistence | IndexedDB via `idb` library (structured, supports large datasets, no backend needed) |
| Routing | React Router v6 (multi-page layout) |
| Export | jsPDF + html2canvas (PDF), PapaParse (CSV) |
| Icons | Lucide React |
| Theme | Dark mode / light mode toggle (default to system preference) |

---

## Account Types

Support the following account types, each with its own configuration panel:

### 1. 401(k)
- Current balance
- Annual employee contribution (dollar amount)
- Employer match: percentage match AND a cap (e.g., "100% match up to $5,000" or "50% of contributions up to 6% of salary")
- Option to input salary (used for percentage-based match calculations)
- Annual contribution limit enforcement (2025: $23,500; catch-up after 50: additional $7,500)
- Assumed annual growth rate (%)

### 2. Roth IRA
- Current balance
- Annual contribution amount
- Contribution limit enforcement (2025: $7,000; catch-up after 50: additional $1,000)
- Income phase-out awareness (display warning if income exceeds threshold; allow override for backdoor Roth)
- Assumed annual growth rate (%)

### 3. Traditional IRA
- Current balance
- Annual contribution amount
- Contribution limit enforcement (shared with Roth IRA limit)
- Tax-deductible vs. non-deductible toggle (based on income and 401k coverage)
- Assumed annual growth rate (%)

### 4. HSA (Health Savings Account)
- Current balance
- Annual contribution amount
- Contribution limit enforcement (2025: $4,300 individual / $8,550 family)
- Toggle: individual vs. family coverage
- Catch-up after 55: additional $1,000
- Assumed annual growth rate (%)
- Note in UI: Triple tax advantage — contributions tax-deductible, growth tax-free, withdrawals tax-free for medical

### 5. Taxable Brokerage
- Current balance
- Annual contribution amount (no limit)
- Assumed annual growth rate (%)
- Capital gains tax rate input (short-term and long-term)
- Dividend yield assumption (%)
- Reinvest dividends toggle

### 6. 529 Plan
- Current balance
- Annual contribution amount
- Beneficiary name (text field)
- State tax deduction amount (optional input)
- Assumed annual growth rate (%)
- Target withdrawal year (e.g., when beneficiary starts college)

### 7. Social Security Estimate
- Estimated monthly benefit at full retirement age (user inputs from SSA.gov statement)
- Full retirement age (dropdown: 66, 66+2mo, 66+4mo, ... 67)
- Option to model: early claiming (62), full retirement age, or delayed (70)
- Automatically calculate reduced/increased benefit based on claiming age
- Toggle: include/exclude from projections

### Shared Account Features
- Each account has an "enabled/disabled" toggle (grayed out but preserved if disabled)
- Annual contribution increase rate (e.g., +3% per year)
- Notes field (free text, for the user's own reference)
- Inflation rate input (global default, overridable per account)

---

## Scenarios System

### Core Concept
Users can create, name, save, and compare **full scenarios**. Each scenario is a complete snapshot of all inputs — not just return rates.

### Scenario Properties
Each named scenario stores:
- **All account balances and contribution amounts**
- **Growth rate assumptions per account**
- **Retirement age**
- **Annual spending in retirement**
- **Inflation rate**
- **Tax bracket assumptions**
- **Life events** (see below)
- **Social Security claiming age**
- Created/modified timestamps

### Scenario UX
- Default scenario: "Base Case" (created on first use)
- "Duplicate Scenario" button to fork from an existing one
- Scenario selector dropdown in the top nav (always visible)
- **Compare Mode**: Select 2–3 scenarios and view their projections overlaid on the same chart
- Ability to rename and delete scenarios
- Visual indicator showing which scenario is currently being edited

---

## Life Events / Milestones

Allow users to add time-stamped life events that affect projections:

| Event Type | Financial Impact |
|-----------|-----------------|
| Home Purchase | Lump sum withdrawal from specified account(s) |
| Wedding | One-time expense from specified account(s) |
| Child Born | Increased annual expenses; optional 529 auto-creation |
| College Starts | 529 drawdown begins; specify annual cost |
| Career Change | Salary change (affects 401k match, contribution capacity) |
| Inheritance | Lump sum added to specified account(s) |
| Early Retirement | Contributions stop; withdrawals begin at specified age |
| Social Security Start | SS income begins at specified age |
| Custom Event | User-defined: name, year, dollar impact (+/-), affected account |

Each event appears as a **vertical marker on the projection chart** with a label and icon.

---

## Tax Modeling

### Accumulation Phase
- 401(k) and Traditional IRA contributions reduce taxable income
- Roth IRA contributions are post-tax (no deduction)
- HSA contributions are tax-deductible
- Taxable brokerage: model capital gains annually (optional simplification: only on withdrawal)
- 529: state tax deduction input

### Distribution / Withdrawal Phase
- Model **federal marginal tax brackets** (use 2025 brackets as default, allow user override)
- 401(k) and Traditional IRA withdrawals taxed as ordinary income
- Roth IRA withdrawals tax-free (after 5-year rule)
- HSA withdrawals tax-free for qualified medical expenses; taxed as income otherwise
- Taxable brokerage: long-term vs short-term capital gains rates
- Social Security: model the 0% / 50% / 85% taxable thresholds based on provisional income

### RMDs (Required Minimum Distributions)
- Model RMDs starting at age 73 (SECURE 2.0 Act) for 401(k) and Traditional IRA
- Use IRS Uniform Lifetime Table for calculation
- Display RMD amounts in the projection table and on charts
- Warning indicator if RMD exceeds the user's planned withdrawal

### Roth Conversion Ladder
- Allow users to model annual Roth conversions: specify dollar amount per year and start/end year
- Show the tax impact of the conversion in the year it occurs
- Model the 5-year seasoning rule (converted amounts not penalty-free until 5 years after conversion)
- Visualize the conversion ladder timeline on the chart

---

## Projections & Calculations Engine

### Core Projection Logic
- Year-by-year simulation from current age to a configurable end age (default: 95)
- Each year processes: contributions → growth → employer match → tax events → withdrawals → RMDs
- Compound growth applied annually (simplification is fine — no need for monthly)
- All values stored in both **nominal** and **inflation-adjusted (real)** dollars

### Monte Carlo Simulation
- Default mode: deterministic (single growth rate per account)
- Toggle: **Monte Carlo mode**
  - Run 1,000 simulations using randomized annual returns
  - Use mean = user's assumed growth rate, standard deviation configurable (default: historical market σ ≈ 15% for equities)
  - Display results as **confidence bands** on the chart: 10th, 25th, 50th (median), 75th, 90th percentiles
  - Show **probability of success** metric: % of simulations where portfolio lasts to end age
  - Allow user to set a "success" threshold (e.g., "portfolio never drops below $X")

### Key Calculated Metrics
Display these prominently on the dashboard:

| Metric | Description |
|--------|-------------|
| **Total Portfolio Value** | Sum of all accounts at any given year (nominal and real) |
| **Projected Monthly Retirement Income** | Based on safe withdrawal rate (default 4%, adjustable) from total portfolio + SS |
| **FIRE Number** | Annual expenses × 25 (or custom multiplier). Show progress bar toward FIRE |
| **Years to FIRE** | Based on current trajectory, when portfolio hits FIRE number |
| **Years to Target Retirement** | Countdown based on current age and target retirement age |
| **Effective Tax Rate** | In retirement, based on withdrawal mix |
| **Portfolio Survival Age** | Age at which portfolio hits $0 under current plan |
| **Net Worth Over Time** | All accounts combined, year-by-year |

---

## Pages / Navigation

Use a persistent left sidebar navigation with the following pages:

### 1. Dashboard (Home)
- At-a-glance metrics cards (total portfolio, FIRE progress, years to retirement, projected income)
- Combined projection chart (stacked area showing all accounts over time)
- Active scenario name and quick-switch dropdown
- Recent life events timeline strip
- Dark/light mode toggle in the top bar

### 2. Accounts
- Card-based layout: one card per account type
- Each card shows: account name, current balance, annual contribution, growth rate, projected value at retirement
- Expand/collapse to edit all fields inline
- Enable/disable toggle per account
- "Add Account" button (for adding additional brokerage accounts, etc.)

### 3. Scenarios
- List of all saved scenarios with key summary stats
- Create / Duplicate / Rename / Delete
- **Side-by-side comparison table** for 2–3 selected scenarios
- **Overlay chart**: selected scenarios plotted together with different colors/line styles

### 4. Projections
- Full interactive chart with controls:
  - Toggle: stacked area (all accounts combined) vs. individual line chart (one line per account)
  - Toggle: nominal vs. inflation-adjusted dollars
  - Toggle: deterministic vs. Monte Carlo mode
  - Hover tooltip showing year, age, and all account values
  - Life event milestone markers (vertical dashed lines with icons/labels)
  - Zoom and pan (or at minimum, adjustable year range slider)
- Projection data table below the chart (sortable, scrollable)
  - Columns: Year, Age, each account's value, total, contributions that year, growth that year, withdrawals, taxes

### 5. Tax Planning
- Marginal tax bracket visualization (bar chart showing income in each bracket)
- Roth conversion ladder planner
  - Editable year-by-year conversion amounts
  - Running tax impact display
  - 5-year rule timeline visualization
- Withdrawal strategy optimizer: show the tax-optimal order of withdrawals across account types
- Effective vs marginal tax rate display

### 6. Life Events
- Timeline view of all events (chronological)
- Add / edit / delete events
- Each event shows: year, type, financial impact, affected accounts
- Drag-and-drop reordering (optional nice-to-have)

### 7. Settings
- Global defaults: inflation rate, default growth rate, retirement age, end-of-projection age
- Tax bracket configuration (use 2025 defaults, allow manual override)
- Dark mode / light mode preference
- Export options: CSV and PDF of current scenario's projections
- Data management: import/export all data as JSON, reset all data

---

## UI / Design Requirements

### General Aesthetic
- **Modern, sleek fintech feel**: Think Linear, Mercury, or Wealthfront
- Clean whitespace, clear hierarchy, purposeful use of color
- Subtle animations on transitions (page changes, chart updates, toggles)
- Smooth number transitions when values update (count-up animation)
- Cards with subtle shadows and rounded corners
- Consistent spacing system (use Tailwind's spacing scale)

### Color System
- **Light mode**: White/light gray backgrounds, dark text, accent color for interactive elements (suggest: indigo-600 or emerald-600 as primary)
- **Dark mode**: True dark backgrounds (#0f172a or similar), lighter text, accent colors adjusted for contrast
- Use semantic colors: green for positive growth, red for drawdowns/warnings, amber for caution/limits
- Account types should each have a distinct but harmonious color (used in charts and cards)

### Typography
- Use Inter or system font stack
- Clear type hierarchy: page titles, section headers, card titles, body text, captions
- Tabular/monospace numbers in financial figures for alignment

### Charts
- Smooth, anti-aliased lines and areas
- Custom tooltips (not default Recharts — style them to match the app)
- Animated transitions when toggling views or switching scenarios
- Legend that doubles as a toggle (click account name to show/hide)
- Responsive: charts resize gracefully on smaller screens
- Consistent color mapping: each account type always uses the same color everywhere

### Responsive Design
- Primary target: desktop (1280px+)
- Should be usable on tablet (768px+)
- Mobile: basic usability, but not the primary concern — a "best viewed on desktop" note is fine

### Interactions
- All financial inputs should have:
  - Dollar sign prefix or percentage suffix as appropriate
  - Thousand-separator formatting as you type
  - Validation with inline error messages (e.g., "Exceeds 2025 contribution limit of $23,500")
- Editable fields should save on blur (auto-save, no submit buttons)
- Scenario switching should feel instant (optimistic UI)
- Toast notifications for actions (scenario saved, data exported, etc.)

---

## Data Persistence

Use **IndexedDB** (via the `idb` library) for all persistence:

### Data Schema (conceptual)
```
UserProfile {
  id: string
  currentAge: number
  retirementAge: number
  annualExpenses: number
  salary: number
  filingStatus: 'single' | 'married_joint' | 'married_separate' | 'head_of_household'
  state: string
  createdAt: Date
  updatedAt: Date
}

Account {
  id: string
  scenarioId: string
  type: '401k' | 'roth_ira' | 'traditional_ira' | 'hsa' | 'brokerage' | '529' | 'social_security'
  enabled: boolean
  currentBalance: number
  annualContribution: number
  growthRate: number
  contributionIncreaseRate: number
  notes: string
  // Type-specific fields stored as JSON config blob
  config: Record<string, any>
}

Scenario {
  id: string
  name: string
  retirementAge: number
  endAge: number
  inflationRate: number
  annualSpendingInRetirement: number
  safeWithdrawalRate: number
  taxBrackets: TaxBracket[]
  ssClaimingAge: number
  rothConversions: RothConversion[]
  createdAt: Date
  updatedAt: Date
}

LifeEvent {
  id: string
  scenarioId: string
  name: string
  year: number
  type: string
  financialImpact: number
  affectedAccountIds: string[]
  notes: string
}

Settings {
  theme: 'light' | 'dark' | 'system'
  defaultInflationRate: number
  defaultGrowthRate: number
  defaultEndAge: number
}
```

### Persistence Behavior
- Auto-save on every field change (debounced 500ms)
- "Last saved" indicator in the UI
- Full data export as JSON (for backup)
- JSON import to restore data
- "Reset all data" with confirmation dialog

---

## Export Features

### CSV Export
- Export the full projection table for the current scenario
- Columns: Year, Age, [each account balance], Total Portfolio, Annual Contributions, Annual Growth, Annual Withdrawals, Annual Taxes, Inflation-Adjusted Total
- Filename: `{scenario-name}-projection-{date}.csv`

### PDF Export
- Generate a formatted PDF report of the current scenario including:
  - Summary metrics at the top
  - Projection chart (rendered as image via html2canvas)
  - Account summary table
  - Life events timeline
  - Key assumptions listed
- Filename: `{scenario-name}-report-{date}.pdf`

---

## Contribution Limits Reference (2025, hardcode as defaults)

Build a `contributionLimits.ts` constants file. These should be easy to update year-over-year.

| Account | Under 50 | 50+ Catch-up | Total 50+ |
|---------|----------|-------------|-----------|
| 401(k) | $23,500 | +$7,500 | $31,000 |
| Roth IRA | $7,000 | +$1,000 | $8,000 |
| Traditional IRA | $7,000 | +$1,000 | $8,000 |
| HSA (Individual) | $4,300 | +$1,000 (55+) | $5,300 |
| HSA (Family) | $8,550 | +$1,000 (55+) | $9,550 |

---

## File Structure (suggested)

```
src/
├── components/
│   ├── charts/           # Recharts wrappers, custom tooltips
│   ├── accounts/         # Account card components
│   ├── scenarios/        # Scenario management UI
│   ├── layout/           # Sidebar, topbar, page wrapper
│   ├── inputs/           # Reusable financial input components
│   └── ui/               # Buttons, modals, toggles, toasts
├── pages/
│   ├── Dashboard.tsx
│   ├── Accounts.tsx
│   ├── Scenarios.tsx
│   ├── Projections.tsx
│   ├── TaxPlanning.tsx
│   ├── LifeEvents.tsx
│   └── Settings.tsx
├── engine/
│   ├── projection.ts     # Core year-by-year simulation
│   ├── monteCarlo.ts     # Monte Carlo simulation runner
│   ├── tax.ts            # Tax bracket calculations
│   ├── rmd.ts            # RMD calculations
│   ├── socialSecurity.ts # SS benefit calculations
│   └── rothConversion.ts # Roth ladder logic
├── store/
│   ├── useStore.ts       # Zustand store
│   └── persistence.ts    # IndexedDB sync layer
├── constants/
│   ├── contributionLimits.ts
│   ├── taxBrackets.ts
│   └── rmdTable.ts
├── types/
│   └── index.ts          # All TypeScript interfaces
├── utils/
│   ├── format.ts         # Currency, percentage formatting
│   ├── export.ts         # CSV and PDF export logic
│   └── colors.ts         # Account color mapping
├── App.tsx
└── main.tsx
```

---

## Implementation Priority

Build in this order:

1. **Project scaffolding**: Vite + React + TypeScript + Tailwind + React Router + Zustand
2. **Layout shell**: Sidebar nav, page routing, dark/light mode toggle, top bar
3. **Data layer**: TypeScript types, Zustand store, IndexedDB persistence
4. **Accounts page**: All 7 account types with full editable fields and validation
5. **Projection engine**: Core year-by-year simulation (deterministic only first)
6. **Dashboard**: Metrics cards + combined stacked area chart
7. **Projections page**: Full interactive chart with toggles (stacked vs individual, nominal vs real)
8. **Scenarios**: Create, duplicate, rename, delete, switch, compare mode with overlay chart
9. **Life events**: CRUD + milestone markers on charts
10. **Tax planning**: Bracket visualization, Roth conversion ladder, withdrawal strategy
11. **Monte Carlo**: Simulation engine + confidence band chart overlay
12. **Export**: CSV and PDF generation
13. **Polish**: Animations, responsive tweaks, edge cases, empty states

---

## Additional Notes

- Use `Intl.NumberFormat` for all currency formatting (locale-aware)
- All percentage inputs should accept decimals (e.g., 7.5%)
- Growth calculations should use: `balance * (1 + growthRate / 100)` compounded annually
- Inflation adjustment: `nominalValue / (1 + inflationRate / 100) ^ years`
- Default safe withdrawal rate: 4% (adjustable)
- Default inflation rate: 3% (adjustable)
- Default equity growth rate: 7% nominal / ~4% real (adjustable per account)
- Include helpful tooltips (?) icons next to complex fields explaining what they mean (e.g., "FIRE Number", "RMD", "Roth Conversion Ladder")
- Empty states should be friendly and guide the user to add their first account/scenario
- Error boundaries on each page to prevent full-app crashes
