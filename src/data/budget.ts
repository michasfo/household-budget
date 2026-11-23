export interface Category {
  name: string
  actual: number
  budget: number
}

export const MONTHS_ELAPSED = 10
export const PRORATE_FRAC = MONTHS_ELAPSED / 12

// 2027 Budget Targets from "2027 Budget Target - 185K 3.numbers"
// Actuals: Quicken CSV export 2026-11-23, transactions through Sun 11/23.
// Auto, Health Care, Utilities, Home Insurance, Property Tax, Other Fixed = carried
// forward from earlier exports plus this week's spend (none this week); the
// weekly export omits some of their subcategories.
export const discretionary: Category[] = [
  { name: 'Amazon',           actual: 11961, budget: 9021 },
  { name: 'Auto',             actual: 2586,  budget: 1992 },
  { name: 'Cash',             actual: 11015, budget: 8030 },
  { name: 'Charity',          actual: 2356,  budget: 1823 },
  { name: 'Clothing',         actual: 29155, budget: 25185 },
  { name: 'Computer',         actual: 126,   budget: 100 },
  { name: 'Dining',           actual: 17342, budget: 12735 },
  { name: 'Gifts Given',      actual: 3144,  budget: 2282 },
  { name: 'Household',        actual: 1463,  budget: 1007 },
  { name: 'Misc',             actual: 189,   budget: 505 },
  { name: 'Movies',           actual: 8889,  budget: 6292 },
  { name: 'Personal Care',    actual: 4920,  budget: 3661 },
  { name: 'Subscriptions',    actual: 10158,  budget: 6819 },
  { name: 'Taxi & Transport', actual: 4384,  budget: 3089 },
  { name: 'Vacation',         actual: 34905, budget: 24524 },
]

export const fixed: Category[] = [
  { name: 'Condo Dues',    actual: 12159, budget: 14891 },
  { name: 'Groceries',     actual: 10670, budget: 11774 },
  { name: 'Health Care',   actual: 7044,  budget: 8497 },
  { name: 'Home Insurance', actual: 4439, budget: 4439 },
  { name: 'Mortgage',      actual: 18820, budget: 20532 },
  { name: 'Property Tax',  actual: 5016,  budget: 10320 },
  { name: 'Utilities',     actual: 5863,  budget: 6944 },
  { name: 'Other Fixed',   actual: 517,   budget: 538 },
]

export const monthlyData = [
  { month: 'Jan', actual: 17399, budget: 15417 },
  { month: 'Feb', actual: 13029, budget: 15417 },
  { month: 'Mar', actual: 25009, budget: 15417 },
  { month: 'Apr', actual: 17539, budget: 15417 },
  { month: 'May', actual: 14884, budget: 15417 },
  { month: 'Jun', actual: 32352, budget: 15417 },
  { month: 'Jul', actual: 20834, budget: 15417 },
  { month: 'Aug', actual: 16836, budget: 15417 },
  { month: 'Sep', actual: 16551, budget: 15417 },
  { month: 'Oct', actual: 17726, budget: 15417 },
  { month: 'Nov', actual: 9941,  budget: 15417 },
]

export const allCategories = [...discretionary, ...fixed]
export const totalActual = allCategories.reduce((s, c) => s + c.actual, 0)
export const totalBudget = allCategories.reduce((s, c) => s + c.budget, 0)
export const proratedBudget = Math.round(totalBudget * PRORATE_FRAC)
export const discActual = discretionary.reduce((s, c) => s + c.actual, 0)
export const discBudget = discretionary.reduce((s, c) => s + c.budget, 0)
export const fixActual = fixed.reduce((s, c) => s + c.actual, 0)
export const fixBudget = fixed.reduce((s, c) => s + c.budget, 0)

export function fmt(n: number): string {
  return '$' + Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: 0 })
}

export function statusOf(pct: number): 'good' | 'watch' | 'bad' {
  if (pct > 100) return 'bad'
  if (pct > 85) return 'watch'
  return 'good'
}

export function statusLabel(pct: number): string {
  if (pct > 100) return 'Over budget'
  if (pct > 85) return 'Watch'
  return 'On track'
}

export interface Transaction {
  date: string
  description: string
  amount: number
}

export interface WeeklyCategory {
  category: string
  section: 'discretionary' | 'fixed'
  transactions: Transaction[]
}

// Weekly transactions for the week of Nov 17 – Nov 23, 2026 (Mon–Sun)
// Source: Quicken CSV export 2026-11-23 (no transactions dated 11/23 yet)
// Vacation excluded from weekly view per household preference
export const WEEK_LABEL = 'Nov 17 – Nov 23, 2026'
const weeklyData: WeeklyCategory[] = [
  { category: 'Amazon', section: 'discretionary', transactions: [
    { date: '11/17', description: 'Amazon.com', amount: 6.50 },
    { date: '11/18', description: 'Amazon.com', amount: 16.28 },
    { date: '11/18', description: 'Amazon.com', amount: 110.07 },
    { date: '11/18', description: 'Amazon.com', amount: 10.85 },
    { date: '11/20', description: 'Amazon.com', amount: 14.41 },
    { date: '11/20', description: 'Amazon.com', amount: 13.02 },
    { date: '11/22', description: 'Amazon.com', amount: 7.81 },
  ]},
  { category: 'Cash', section: 'discretionary', transactions: [
    { date: '11/17', description: 'ATM Withdrawal', amount: 20.00 },
    { date: '11/18', description: 'ATM Withdrawal', amount: 40.00 },
    { date: '11/20', description: 'ATM Withdrawal', amount: 20.00 },
  ]},
  { category: 'Charity', section: 'discretionary', transactions: [
    { date: '11/17', description: 'IRC Donation', amount: 10.00 },
  ]},
  { category: 'Clothing', section: 'discretionary', transactions: [
    { date: '11/18', description: 'Sp Mio Inc', amount: 268.85 },
  ]},
  { category: 'Dining', section: 'discretionary', transactions: [
    { date: '11/17', description: 'Super Duper', amount: 6.33 },
    { date: '11/17', description: 'New Star Ell', amount: 3.34 },
    { date: '11/18', description: 'Pearl Market', amount: 2.50 },
    { date: '11/18', description: "Randa's Market", amount: 3.08 },
    { date: '11/19', description: 'College Market', amount: 2.80 },
    { date: '11/19', description: 'College Market', amount: 5.61 },
    { date: '11/19', description: 'A & M Liquor', amount: 3.35 },
    { date: '11/19', description: "Peet's Coffee & Tea", amount: 4.88 },
    { date: '11/20', description: 'Golden Eagle', amount: 3.49 },
    { date: '11/20', description: 'Upfordayz Coffee, Tea', amount: 17.08 },
    { date: '11/22', description: 'Super Duper', amount: 12.03 },
    { date: '11/22', description: 'UN Market', amount: 2.06 },
    { date: '11/22', description: 'Super Duper', amount: 88.33 },
    { date: '11/22', description: 'Presidio Liquors & Groce', amount: 5.11 },
    { date: '11/22', description: 'New Star Ell', amount: 6.43 },
    { date: '11/22', description: 'NYTimes', amount: 34.00 },
    { date: '11/22', description: 'Foods', amount: 5.14 },
  ]},
  { category: 'Groceries', section: 'fixed', transactions: [
    { date: '11/18', description: "Mollie Stone's", amount: 11.64 },
    { date: '11/18', description: "Mollie Stone's", amount: 29.27 },
    { date: '11/22', description: "Mollie Stone's", amount: 2.65 },
    { date: '11/22', description: "Mollie Stone's", amount: 2.65 },
  ]},
  { category: 'Movies', section: 'discretionary', transactions: [
    { date: '11/17', description: 'Vogue', amount: 7.00 },
    { date: '11/17', description: 'The Roxie Theater', amount: 4.00 },
    { date: '11/17', description: 'Vogue', amount: 11.50 },
    { date: '11/18', description: 'Kabuki', amount: 29.99 },
    { date: '11/19', description: 'Alamo Drafthouse Cinema', amount: -18.49 },
    { date: '11/19', description: 'Alamo Drafthouse Cinema', amount: 20.68 },
    { date: '11/19', description: 'Vogue', amount: 9.00 },
    { date: '11/20', description: 'Alamo Drafthouse Cinema', amount: -18.49 },
    { date: '11/22', description: 'Alamo Drafthouse Cinema', amount: 24.18 },
    { date: '11/22', description: 'Alamo Drafthouse Cinema', amount: -21.99 },
    { date: '11/22', description: 'Alamo Drafthouse Cinema', amount: 11.37 },
  ]},
  { category: 'Personal Care', section: 'discretionary', transactions: [
    { date: '11/20', description: "Kiehl's", amount: 171.08 },
    { date: '11/22', description: 'Maverick West', amount: 162.00 },
  ]},
  { category: 'Subscriptions', section: 'discretionary', transactions: [
    { date: '11/17', description: 'SFMOMA', amount: 110.00 },
    { date: '11/18', description: 'Domestika', amount: 0.69 },
    { date: '11/18', description: 'Audible.com', amount: 1.29 },
    { date: '11/20', description: 'San Francisco Ballet Association', amount: 190.00 },
  ]},
  { category: 'Taxi & Transport', section: 'discretionary', transactions: [
    { date: '11/18', description: 'Lyft', amount: 16.68 },
  ]},
  // Monthly bills excluded: Mortgage, Condo Dues, Telephone, Home Insurance,
  // Property Tax, dental insurance (Blue Shield). These are fixed obligations
  // with no weekly discretion.
]

// Spending earlier in the same calendar month, BEFORE this week starts
// (here: Sat Nov 1 – Sun Nov 16). Added to the week's total to show the
// cumulative % of each category's monthly budget already spent.
// Same exclusions as the weekly view (Vacation, monthly bills, dental insurance).
// Update each week: sum of all prior weeks in the month; reset to {} when a
// new month starts on the week's Monday.
// Source: Quicken CSV export 2026-11-23 (Health Care adds the 11/10 Dermatology
// visit, which this export omits)
export const MONTH_LABEL = 'November'
// Last day covered by this week's report; drives the month "pace" marker
export const PERIOD_END = { year: 2026, month: 11, day: 23 }
const daysInMonth = new Date(PERIOD_END.year, PERIOD_END.month, 0).getDate()
// % of the month elapsed by the end of this week (e.g. Nov 23 → 77%)
export const MONTH_PACE_PCT = Math.round((PERIOD_END.day / daysInMonth) * 100)

// Colour for month-to-date % vs. pace: red = over the full month's budget,
// amber = more than 10 points ahead of where we should be by now, green = on/behind pace
export function paceStatus(pct: number): 'good' | 'watch' | 'bad' {
  if (pct > 100) return 'bad'
  if (pct > MONTH_PACE_PCT + 10) return 'watch'
  return 'good'
}
export const monthPriorSpend: Record<string, number> = {
  'Amazon': 308.17,
  'Auto': 5.00,
  'Cash': 640.00,
  'Charity': 20.00,
  'Clothing': 1481.11,
  'Dining': 660.93,
  'Gifts Given': 258.42,
  'Groceries': 565.03,
  'Health Care': 349.00,
  'Household': 145.48,
  'Movies': 387.31,
  'Personal Care': 321.94,
  'Subscriptions': 115.97,
  'Taxi & Transport': 278.07,
}

export function monthToDate(wc: WeeklyCategory): number {
  return (monthPriorSpend[wc.category] ?? 0) + sumTxns(wc)
}

// Every category in the weekly view appears, even with $0 this week, so the
// month-to-date % still shows: all discretionary except Vacation, plus Groceries
// and Health Care (other fixed items are monthly bills).
const WEEKLY_VIEW_FIXED = ['Groceries', 'Health Care']
export const weeklyCategories: WeeklyCategory[] = [
  ...discretionary.filter(c => c.name !== 'Vacation').map(c => ({ name: c.name, section: 'discretionary' as const })),
  ...WEEKLY_VIEW_FIXED.map(name => ({ name, section: 'fixed' as const })),
].map(({ name, section }) =>
  weeklyData.find(w => w.category === name) ?? { category: name, section, transactions: [] })

function sumTxns(wc: WeeklyCategory): number {
  return wc.transactions.reduce((s, t) => s + t.amount, 0)
}

export const weeklyTotal = weeklyCategories.reduce((s, wc) => s + sumTxns(wc), 0)

// Weekly target based only on categories shown in the weekly view
// (discretionary + Groceries + Health Care — excludes monthly bills)
const weeklyViewBudget = discBudget
  + (fixed.find(c => c.name === 'Groceries')?.budget ?? 0)
  + (fixed.find(c => c.name === 'Health Care')?.budget ?? 0)
export const weeklyBudgetTarget = Math.round(weeklyViewBudget / 52)
