export interface Category {
  name: string
  actual: number
  budget: number
}

export const MONTHS_ELAPSED = 11
export const PRORATE_FRAC = MONTHS_ELAPSED / 12

// 2027 Budget Targets from "2027 Budget Target - 185K 6.numbers" (realigned 12/9/2026;
// all clothing incl. Paris now in Clothing, Vacation has no clothing line)
// Actuals: Quicken CSV export 2026-12-07, transactions through Mon 12/7.
// Auto, Health Care, Utilities, Home Insurance, Property Tax, Other Fixed = carried
// forward from earlier exports plus this week's spend; the
// weekly export omits some of their subcategories.
export const discretionary: Category[] = [
  { name: 'Amazon',           actual: 12265, budget: 9073 },
  { name: 'Auto',             actual: 2654,  budget: 2056 },
  { name: 'Cash',             actual: 11495, budget: 4457 },
  { name: 'Charity',          actual: 2376,  budget: 3986 },
  { name: 'Clothing',         actual: 29393, budget: 22500 },
  { name: 'Computer',         actual: 234,   budget: 161 },
  { name: 'Dining',           actual: 17898, budget: 13213 },
  { name: 'Gifts Given',      actual: 5332,  budget: 4185 },
  { name: 'Household',        actual: 1584,  budget: 2967 },
  { name: 'Misc',             actual: 189,   budget: 142 },
  { name: 'Movies',           actual: 9134,  budget: 6788 },
  { name: 'Personal Care',    actual: 5090,  budget: 4791 },
  { name: 'Subscriptions',    actual: 10453,  budget: 7651 },
  { name: 'Taxi & Transport', actual: 4408,  budget: 3313 },
  { name: 'Vacation',         actual: 34910, budget: 21588 },
]

export const fixed: Category[] = [
  { name: 'Condo Dues',    actual: 12159, budget: 14895 },
  { name: 'Groceries',     actual: 11202, budget: 12647 },
  { name: 'Health Care',   actual: 7594,  budget: 8046 },
  { name: 'Home Insurance', actual: 4439, budget: 4439 },
  { name: 'Mortgage',      actual: 18820, budget: 20530 },
  { name: 'Property Tax',  actual: 11226,  budget: 10209 },
  { name: 'Utilities',     actual: 6005,  budget: 6825 },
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
