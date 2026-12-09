// Shared weekly calculations for the app's "This Week" view and the weekly email.
// Inputs: src/data/week.ts (generated from each Quicken export) and the budgets in budget.ts.
import { discretionary, fixed } from './budget.ts'

export type Decision = 'spread' | 'month' | null
export interface OneOff {
  id: string; date: string; iso: string; description: string; category: string
  amount: number; yearly: boolean; decision: Decision
}
export interface WeekData {
  week: { start: string; end: string; label: string; exportDate: string; monthLabel: string; day: number }
  weekTransactions: { date: string; description: string; category: string; amount: number }[]
  weekEveryday: Record<string, number>
  weekOneOffIds: string[]
  monthEveryday: Record<string, number>
  monthOneOffIds: string[]
  recentWeeks: { label: string; everyday: number; oneOffIds: string[] }[]
  dailyRunRate: Record<string, number>
  yearByMonth: { month: string; everyday: number; oneOffs: number }[]
  oneOffs: OneOff[]
  notes: Record<string, string>
}
export type Decisions = Record<string, Decision>

// Categories we can steer week to week: discretionary except Vacation, plus Groceries and Health Care.
// (Vacation and monthly bills are tracked only on the Annual Budget tab.)
export const VIEW_CATEGORIES = [
  ...discretionary.filter(c => c.name !== 'Vacation'),
  ...fixed.filter(c => c.name === 'Groceries' || c.name === 'Health Care'),
]
const VIEW_BUDGET = VIEW_CATEGORIES.reduce((s, c) => s + c.budget, 0)
export const WEEKLY_TARGET = VIEW_BUDGET / 52
export const MONTHLY_TARGET = VIEW_BUDGET / 12
export const monthlyBudget = (cat: string) => (VIEW_CATEGORIES.find(c => c.name === cat)?.budget ?? 0) / 12

/** How much of a one-off counts in its own month: 1/12 if spread, in full otherwise. */
export const counted = (o: OneOff, d: Decision) => (d === 'spread' ? o.amount / 12 : o.amount)

export function computeInsights(w: WeekData, overrides: Decisions = {}) {
  const byId = new Map(w.oneOffs.map(o => [o.id, o]))
  const dec = (o: OneOff): Decision => (o.id in overrides ? overrides[o.id] : o.decision)
  const ooSum = (ids: string[], cat?: string) => ids.map(id => byId.get(id)!).filter(o => o && (!cat || o.category === cat))
    .reduce((s, o) => s + counted(o, dec(o)), 0)
  const sum = (r: Record<string, number>) => Object.values(r).reduce((s, v) => s + v, 0)

  const [y, m] = w.week.end.split('-').map(Number)
  const daysInMonth = new Date(y, m, 0).getDate()
  const daysLeft = daysInMonth - w.week.day
  const pacePct = Math.round((w.week.day / daysInMonth) * 100)

  const weekTotal = sum(w.weekEveryday) + ooSum(w.weekOneOffIds)
  const monthSpent = sum(w.monthEveryday) + ooSum(w.monthOneOffIds)
  const evenPace = MONTHLY_TARGET * (w.week.day / daysInMonth)

  const categories = VIEW_CATEGORIES.map(c => {
    const budget = c.budget / 12
    const spent = (w.monthEveryday[c.name] ?? 0) + ooSum(w.monthOneOffIds, c.name)
    const forecast = spent + Math.max(0, w.dailyRunRate[c.name] ?? 0) * daysLeft
    const SLACK = 10 // ignore overages under $10
    const status: 'over' | 'heading' | 'tight' | 'ok' =
      spent > budget + SLACK ? 'over' : forecast > budget + SLACK ? 'heading' : forecast > budget * 0.9 ? 'tight' : 'ok'
    return { name: c.name, budget, spent, forecast, status, note: w.notes[c.name] }
  })
  const forecast = categories.reduce((s, c) => s + c.forecast, 0)
  const remaining = MONTHLY_TARGET - monthSpent
  const safeThisWeek = daysLeft > 0 ? Math.max(0, remaining / daysLeft * Math.min(7, daysLeft)) : 0
  const watch = categories.filter(c => c.status === 'over' || c.status === 'heading')
    .sort((a, b) => (b.forecast - b.budget) - (a.forecast - a.budget))
  const onTrack = categories.filter(c => c.status === 'ok' || c.status === 'tight')

  const weeks = w.recentWeeks.map(k => {
    const total = k.everyday + ooSum(k.oneOffIds)
    return { label: k.label, total, variance: total - WEEKLY_TARGET }
  })
  const tallyNet = weeks.reduce((s, k) => s + k.variance, 0)
  const yearEveryday = w.yearByMonth.reduce((s, k) => s + k.everyday, 0)
  const yearOneOffs = w.yearByMonth.reduce((s, k) => s + k.oneOffs, 0)
  const yearTarget = MONTHLY_TARGET * w.yearByMonth.length

  // Rest of the month, week by week, at the even "safe" rate
  const plan: { label: string; limit: number }[] = []
  const end = new Date(y, m - 1, w.week.day)
  for (let d = w.week.day + 1; d <= daysInMonth; d += 7) {
    const last = Math.min(d + 6, daysInMonth)
    const s = new Date(end); s.setDate(d); const e = new Date(end); e.setDate(last)
    const mon = s.toLocaleString('en-US', { month: 'short' })
    plan.push({ label: `${mon} ${d}–${last}`, limit: daysLeft > 0 ? remaining / daysLeft * (last - d + 1) : 0 })
  }

  return {
    weekTotal, weekVariance: weekTotal - WEEKLY_TARGET, monthSpent, evenPace, forecast, remaining,
    safeThisWeek, daysLeft, daysInMonth, pacePct, categories, watch, onTrack, weeks, tallyNet, plan,
    yearEveryday, yearOneOffs, yearTarget, yearMonths: w.yearByMonth.length,
    weekOneOffs: w.weekOneOffIds.map(id => byId.get(id)!).map(o => ({ ...o, decision: dec(o) })),
    monthOneOffs: w.monthOneOffIds.map(id => byId.get(id)!).map(o => ({ ...o, decision: dec(o) })),
  }
}
export type Insights = ReturnType<typeof computeInsights>

export const money = (n: number) => '$' + Math.round(Math.abs(n)).toLocaleString('en-US')
export const money2 = (n: number) => '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
