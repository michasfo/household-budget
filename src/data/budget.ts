export interface Category {
  name: string
  actual: number
  budget: number
}

export const MONTHS_ELAPSED = 11
export const PRORATE_FRAC = MONTHS_ELAPSED / 12

// 2027 Budget Targets from "2027 Budget Target - 185K 3.numbers"
// Actuals: Quicken CSV export 2026-12-07, transactions through Mon 12/7.
// Auto, Health Care, Utilities, Home Insurance, Property Tax, Other Fixed = carried
// forward from earlier exports plus this week's spend; the
// weekly export omits some of their subcategories.
export const discretionary: Category[] = [
  { name: 'Amazon',           actual: 12265, budget: 9021 },
  { name: 'Auto',             actual: 2654,  budget: 1992 },
  { name: 'Cash',             actual: 11495, budget: 8030 },
  { name: 'Charity',          actual: 2376,  budget: 1823 },
  { name: 'Clothing',         actual: 29393, budget: 25185 },
  { name: 'Computer',         actual: 234,   budget: 100 },
  { name: 'Dining',           actual: 17898, budget: 12735 },
  { name: 'Gifts Given',      actual: 5332,  budget: 2282 },
  { name: 'Household',        actual: 1584,  budget: 1007 },
  { name: 'Misc',             actual: 189,   budget: 505 },
  { name: 'Movies',           actual: 9134,  budget: 6292 },
  { name: 'Personal Care',    actual: 5090,  budget: 3661 },
  { name: 'Subscriptions',    actual: 10453,  budget: 6819 },
  { name: 'Taxi & Transport', actual: 4408,  budget: 3089 },
  { name: 'Vacation',         actual: 34910, budget: 24524 },
]

export const fixed: Category[] = [
  { name: 'Condo Dues',    actual: 12159, budget: 14891 },
  { name: 'Groceries',     actual: 11202, budget: 11774 },
  { name: 'Health Care',   actual: 7594,  budget: 8497 },
  { name: 'Home Insurance', actual: 4439, budget: 4439 },
  { name: 'Mortgage',      actual: 18820, budget: 20532 },
  { name: 'Property Tax',  actual: 11226,  budget: 10320 },
  { name: 'Utilities',     actual: 6005,  budget: 6944 },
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
  { month: 'Nov', actual: 13460, budget: 15417 },
  { month: 'Dec', actual: 8825,  budget: 15417 },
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

// Weekly transactions for the week of Dec 1 – Dec 7, 2026 (Mon–Sun)
// Source: Quicken CSV export 2026-12-07
// Vacation excluded from weekly view per household preference
export const WEEK_LABEL = 'Dec 1 – Dec 7, 2026'
const weeklyData: WeeklyCategory[] = [
  { category: 'Amazon', section: 'discretionary', transactions: [
    { date: '12/2', description: 'Amazon.com', amount: 33.66 },
    { date: '12/4', description: 'Amazon.com', amount: 3.89 },
    { date: '12/4', description: 'Amazon.com', amount: 110.07 },
    { date: '12/4', description: 'Amazon.com', amount: 27.10 },
    { date: '12/4', description: 'Amazon.com', amount: 19.11 },
  ]},
  { category: 'Auto', section: 'discretionary', transactions: [
    { date: '12/1', description: 'LAZ Parking', amount: 6.00 },
    { date: '12/4', description: 'Chevron', amount: 62.22 },
  ]},
  { category: 'Cash', section: 'discretionary', transactions: [
    { date: '12/1', description: 'ATM Withdrawal', amount: 20.00 },
    { date: '12/1', description: 'ATM Withdrawal', amount: 150.00 },
    { date: '12/2', description: 'ATM Withdrawal', amount: 40.00 },
    { date: '12/3', description: 'Branch Withdrawal', amount: 60.00 },
    { date: '12/3', description: 'ATM Withdrawal', amount: 20.00 },
    { date: '12/4', description: 'ATM Withdrawal', amount: 50.00 },
  ]},
  { category: 'Clothing', section: 'discretionary', transactions: [
    { date: '12/6', description: 'Mudpie', amount: 35.00 },
  ]},
  { category: 'Computer', section: 'discretionary', transactions: [
    { date: '12/6', description: 'Quicken', amount: 107.76 },
  ]},
  { category: 'Dining', section: 'discretionary', transactions: [
    { date: '12/1', description: 'A & M Liquor', amount: 6.70 },
    { date: '12/2', description: 'Transfer Market', amount: 2.29 },
    { date: '12/2', description: 'K & D Market', amount: 7.27 },
    { date: '12/2', description: 'Pearl Market', amount: 4.50 },
    { date: '12/2', description: 'Papalote Mexican Grill', amount: 36.71 },
    { date: '12/2', description: 'Le Marais Bakery', amount: 29.79 },
    { date: '12/3', description: 'College Market', amount: 2.80 },
    { date: '12/3', description: 'Café La Taza', amount: 131.84 },
    { date: '12/3', description: 'Pearl Market', amount: 4.50 },
    { date: '12/3', description: 'College Market', amount: 5.61 },
    { date: '12/3', description: 'K & D Market', amount: 3.12 },
    { date: '12/3', description: 'Interactive', amount: 6.99 },
    { date: '12/3', description: "Randa's Market", amount: 5.15 },
    { date: '12/4', description: 'Opera Plaza Cinema', amount: 11.95 },
    { date: '12/4', description: 'Opera Plaza Cinema', amount: 8.68 },
    { date: '12/4', description: 'Opera Plaza Cinema', amount: 11.95 },
    { date: '12/6', description: 'Howdy', amount: 23.02 },
    { date: '12/6', description: 'Friends Liquor', amount: 4.33 },
    { date: '12/6', description: 'Friends Liquor', amount: 4.33 },
    { date: '12/6', description: 'Super Duper', amount: 7.60 },
  ]},
  { category: 'Gifts Given', section: 'discretionary', transactions: [
    { date: '12/1', description: "Zingerman's Mail Order", amount: 61.99 },
    { date: '12/6', description: 'D&M Wine and Liquor', amount: 46.15 },
  ]},
  { category: 'Groceries', section: 'fixed', transactions: [
    { date: '12/2', description: "Mollie Stone's", amount: 57.36 },
    { date: '12/3', description: "Mollie Stone's", amount: 34.86 },
    { date: '12/4', description: "Mollie Stone's", amount: 33.52 },
    { date: '12/6', description: "Mollie Stone's", amount: 30.84 },
    { date: '12/6', description: "Mollie Stone's", amount: 2.65 },
  ]},
  { category: 'Health Care', section: 'fixed', transactions: [
    { date: '12/2', description: 'Kaiser Permanente (Medicare premium)', amount: 99.00 },
    { date: '12/6', description: 'Dermatology Medical Group', amount: 300.00 },
  ]},
  { category: 'Household', section: 'discretionary', transactions: [
    { date: '12/2', description: "Setrak's Watch Repair", amount: 46.80 },
    { date: '12/2', description: 'Chicago Books & Journals', amount: 49.00 },
    { date: '12/3', description: 'Walgreens', amount: 2.19 },
    { date: '12/6', description: 'HP Instant Ink', amount: 9.22 },
    { date: '12/6', description: 'Walgreens', amount: 3.25 },
  ]},
  { category: 'Movies', section: 'discretionary', transactions: [
    { date: '12/2', description: 'Alamo Drafthouse Cinema', amount: 28.78 },
    { date: '12/3', description: 'Alamo Drafthouse Cinema', amount: 29.77 },
    { date: '12/6', description: 'Kabuki', amount: 12.70 },
    { date: '12/6', description: 'Netflix', amount: 19.99 },
    { date: '12/6', description: 'Kabuki', amount: 11.99 },
  ]},
  { category: 'Personal Care', section: 'discretionary', transactions: [
    { date: '12/2', description: 'Fitness SF Fillmore', amount: 99.95 },
  ]},
  { category: 'Subscriptions', section: 'discretionary', transactions: [
    { date: '12/1', description: 'PayPal', amount: 273.60 },
  ]},
  // Monthly bills excluded: Mortgage, Condo Dues, Telephone, Home Insurance,
  // Property Tax, dental insurance (Blue Shield). These are fixed obligations
  // with no weekly discretion.
]

// Spending earlier in the same calendar month, BEFORE this week starts
// (here: none — December starts with this week). Added to the week's total to show the
// cumulative % of each category's monthly budget already spent.
// Same exclusions as the weekly view (Vacation, monthly bills, dental insurance).
// Update each week: sum of all prior weeks in the month; reset to {} when a
// new month starts on the week's Monday.
// Source: Quicken CSV export 2026-12-07
export const MONTH_LABEL = 'December'
// Last day covered by this week's report; drives the month "pace" marker
export const PERIOD_END = { year: 2026, month: 12, day: 7 }
const daysInMonth = new Date(PERIOD_END.year, PERIOD_END.month, 0).getDate()
// % of the month elapsed by the end of this week (e.g. Nov 30 → 100%)
export const MONTH_PACE_PCT = Math.round((PERIOD_END.day / daysInMonth) * 100)

// Colour for month-to-date % vs. pace: red = over the full month's budget,
// amber = more than 10 points ahead of where we should be by now, green = on/behind pace
export function paceStatus(pct: number): 'good' | 'watch' | 'bad' {
  if (pct > 100) return 'bad'
  if (pct > MONTH_PACE_PCT + 10) return 'watch'
  return 'good'
}
export const monthPriorSpend: Record<string, number> = {}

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
