export interface Category {
  name: string
  actual: number
  budget: number
}

export const MONTHS_ELAPSED = 11
export const PRORATE_FRAC = MONTHS_ELAPSED / 12

// 2027 Budget Targets from "2027 Budget Target - 185K 3.numbers"
// Actuals: Quicken CSV export 2026-12-01, transactions through Mon 11/30.
// Auto, Health Care, Utilities, Home Insurance, Property Tax, Other Fixed = carried
// forward from earlier exports plus this week's spend (none this week); the
// weekly export omits some of their subcategories.
export const discretionary: Category[] = [
  { name: 'Amazon',           actual: 12072, budget: 9021 },
  { name: 'Auto',             actual: 2586,  budget: 1992 },
  { name: 'Cash',             actual: 11155, budget: 8030 },
  { name: 'Charity',          actual: 2376,  budget: 1823 },
  { name: 'Clothing',         actual: 29358, budget: 25185 },
  { name: 'Computer',         actual: 126,   budget: 100 },
  { name: 'Dining',           actual: 17579, budget: 12735 },
  { name: 'Gifts Given',      actual: 3423,  budget: 2282 },
  { name: 'Household',        actual: 1473,  budget: 1007 },
  { name: 'Misc',             actual: 189,   budget: 505 },
  { name: 'Movies',           actual: 9031,  budget: 6292 },
  { name: 'Personal Care',    actual: 4990,  budget: 3661 },
  { name: 'Subscriptions',    actual: 10179,  budget: 6819 },
  { name: 'Taxi & Transport', actual: 4408,  budget: 3089 },
  { name: 'Vacation',         actual: 34905, budget: 24524 },
]

export const fixed: Category[] = [
  { name: 'Condo Dues',    actual: 12159, budget: 14891 },
  { name: 'Groceries',     actual: 11043, budget: 11774 },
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
  { month: 'Nov', actual: 11660, budget: 15417 },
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

// Weekly transactions for the week of Nov 24 – Nov 30, 2026 (Mon–Sun)
// Source: Quicken CSV export 2026-12-01
// Vacation excluded from weekly view per household preference
// Excluded per Michael (12/1): 11/29 PayPal $1,000 and Amazon.com $800, filed
// under Gifts Given in Quicken but not gifts. Also removed from YTD and Nov totals.
export const WEEK_LABEL = 'Nov 24 – Nov 30, 2026'
const weeklyData: WeeklyCategory[] = [
  { category: 'Amazon', section: 'discretionary', transactions: [
    { date: '11/24', description: 'Amazon.com', amount: 4.88 },
    { date: '11/24', description: 'Amazon.com', amount: 32.36 },
    { date: '11/24', description: 'Amazon.com', amount: 31.49 },
    { date: '11/25', description: 'Amazon.com', amount: 17.34 },
    { date: '11/26', description: 'Amazon.com', amount: 4.99 },
    { date: '11/29', description: 'Amazon.com', amount: 9.18 },
    { date: '11/29', description: 'Amazon.com', amount: 10.79 },
  ]},
  { category: 'Cash', section: 'discretionary', transactions: [
    { date: '11/24', description: 'ATM Withdrawal', amount: 20.00 },
    { date: '11/26', description: 'ATM Withdrawal', amount: 20.00 },
    { date: '11/27', description: 'ATM Withdrawal', amount: 20.00 },
    { date: '11/29', description: 'ATM Withdrawal', amount: 20.00 },
    { date: '11/29', description: 'ATM Withdrawal', amount: 20.00 },
  ]},
  { category: 'Charity', section: 'discretionary', transactions: [
    { date: '11/29', description: 'Counterharm.com', amount: 20.00 },
  ]},
  { category: 'Clothing', section: 'discretionary', transactions: [
    { date: '11/30', description: 'Ruti.com', amount: 202.87 },
  ]},
  { category: 'Dining', section: 'discretionary', transactions: [
    { date: '11/24', description: 'Pearl Market', amount: 4.50 },
    { date: '11/24', description: 'K & D Market', amount: 3.12 },
    { date: '11/24', description: "Randa's Market", amount: 2.67 },
    { date: '11/24', description: 'Pakwan Restaurant', amount: 17.90 },
    { date: '11/24', description: 'K & D Market', amount: 3.12 },
    { date: '11/25', description: 'A & M Liquor', amount: 6.70 },
    { date: '11/26', description: 'Roam Artisan Burgers', amount: 16.21 },
    { date: '11/26', description: 'New Star Ell', amount: 3.08 },
    { date: '11/26', description: 'Superette Market', amount: 3.09 },
    { date: '11/27', description: 'Howdy', amount: 23.94 },
    { date: '11/27', description: 'Pearl Market', amount: 2.50 },
    { date: '11/29', description: 'A & M Liquor', amount: 3.35 },
    { date: '11/29', description: 'Opera Plaza Cinema', amount: 24.00 },
    { date: '11/29', description: 'Greens', amount: 85.00 },
    { date: '11/29', description: 'Noe Valley Market', amount: 8.08 },
    { date: '11/30', description: 'Friends Liquor', amount: 4.33 },
    { date: '11/30', description: 'A & M Liquor', amount: 6.70 },
    { date: '11/30', description: 'Friends Liquor', amount: 4.33 },
    { date: '11/30', description: 'A & M Liquor', amount: 3.35 },
  ]},
  { category: 'Gifts Given', section: 'discretionary', transactions: [
    { date: '11/25', description: 'Elbow Chocolates', amount: 78.95 },
    { date: '11/26', description: 'Pittman & Davis', amount: 58.98 },
    { date: '11/26', description: "See's Candies", amount: 90.31 },
    { date: '11/26', description: 'Pittman & Davis', amount: 40.98 },
    { date: '11/27', description: 'Jacquie Lawson', amount: 9.99 },
  ]},
  { category: 'Groceries', section: 'fixed', transactions: [
    { date: '11/24', description: "Mollie Stone's", amount: 8.64 },
    { date: '11/25', description: "Mollie Stone's", amount: 2.65 },
    { date: '11/25', description: "Mollie Stone's", amount: 15.88 },
    { date: '11/29', description: 'Costco', amount: 145.35 },
    { date: '11/29', description: "Mollie Stone's", amount: 21.37 },
  ]},
  { category: 'Household', section: 'discretionary', transactions: [
    { date: '11/25', description: 'Jacquie Lawson', amount: 9.99 },
  ]},
  { category: 'Movies', section: 'discretionary', transactions: [
    { date: '11/24', description: 'The Roxie Theater', amount: 10.00 },
    { date: '11/25', description: 'Opera Plaza Cinema', amount: 27.16 },
    { date: '11/25', description: 'Kabuki', amount: 8.89 },
    { date: '11/25', description: 'Alamo Drafthouse Cinema', amount: 39.99 },
    { date: '11/25', description: 'The Roxie Theater', amount: 10.00 },
    { date: '11/25', description: 'Kabuki', amount: 6.69 },
    { date: '11/26', description: 'Kabuki', amount: 15.29 },
    { date: '11/26', description: 'Opera Plaza Cinema', amount: -27.16 },
    { date: '11/26', description: 'Kabuki', amount: 12.19 },
    { date: '11/26', description: 'The Roxie Theater', amount: 10.00 },
    { date: '11/27', description: 'Opera Plaza Cinema', amount: 27.16 },
    { date: '11/27', description: 'The Roxie Theater', amount: 5.00 },
    { date: '11/29', description: 'Kabuki', amount: -15.29 },
    { date: '11/30', description: 'Kabuki', amount: 5.18 },
  ]},
  { category: 'Personal Care', section: 'discretionary', transactions: [
    { date: '11/30', description: "Kiehl's", amount: 70.61 },
  ]},
  { category: 'Subscriptions', section: 'discretionary', transactions: [
    { date: '11/26', description: 'SF Chronicle', amount: 17.96 },
  ]},
  { category: 'Taxi & Transport', section: 'discretionary', transactions: [
    { date: '11/25', description: 'Lyft', amount: 9.99 },
  ]},
  // Monthly bills excluded: Mortgage, Condo Dues, Telephone, Home Insurance,
  // Property Tax, dental insurance (Blue Shield). These are fixed obligations
  // with no weekly discretion.
]

// Spending earlier in the same calendar month, BEFORE this week starts
// (here: Sun Nov 1 – Sun Nov 23). Added to the week's total to show the
// cumulative % of each category's monthly budget already spent.
// Same exclusions as the weekly view (Vacation, monthly bills, dental insurance).
// Update each week: sum of all prior weeks in the month; reset to {} when a
// new month starts on the week's Monday.
// Source: Quicken CSV export 2026-12-01 (Health Care = the 11/10 Dermatology
// visit, which the exports omit)
export const MONTH_LABEL = 'November'
// Last day covered by this week's report; drives the month "pace" marker
export const PERIOD_END = { year: 2026, month: 11, day: 30 }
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
export const monthPriorSpend: Record<string, number> = {
  'Amazon': 487.11,
  'Auto': 5.00,
  'Cash': 760.00,
  'Charity': 30.00,
  'Clothing': 1749.96,
  'Dining': 877.74,
  'Gifts Given': 258.42,
  'Groceries': 789.85,
  'Health Care': 349.00,
  'Household': 145.48,
  'Movies': 453.06,
  'Personal Care': 655.02,
  'Subscriptions': 421.44,
  'Taxi & Transport': 309.29,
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
