import { useState } from 'react'
import type { ReactNode } from 'react'
import { BlurFade } from './ui/blur-fade'
import { weekData } from '../data/week.ts'
import { computeInsights, MONTHLY_TARGET, WEEKLY_TARGET, money, money2 } from '../data/insights.ts'
import type { Decision, Decisions, OneOff } from '../data/insights.ts'

const STORE = 'oneoff-decisions'
function loadDecisions(): Decisions {
  try { return JSON.parse(localStorage.getItem(STORE) ?? '{}') } catch { return {} }
}
function saveDecisions(d: Decisions) {
  try { localStorage.setItem(STORE, JSON.stringify(d)) } catch { /* private mode: keep in memory only */ }
}

const Label = ({ children }: { children: ReactNode }) => (
  <div className="text-[13px] font-semibold text-text-muted uppercase tracking-[0.06em] mt-3 mb-1">{children}</div>
)
const Card = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`bg-card border border-card-border rounded-[14px] ${className}`}>{children}</div>
)

function Bar({ pct, over }: { pct: number; over: boolean }) {
  return (
    <div className="h-[6px] bg-bar-track rounded-full overflow-hidden">
      <div className={`h-full rounded-full ${over ? 'bg-over' : 'bg-under'}`} style={{ width: `${Math.min(100, Math.max(2, pct))}%` }} />
    </div>
  )
}

function OneOffRow({ o, month, onDecide }: { o: OneOff; month: string; onDecide: (d: Decision) => void }) {
  const perMonth = money(o.amount / 12)
  const note = o.yearly ? `Yearly bill · spread automatically, ${perMonth} a month`
    : o.decision === 'spread' ? `Spread over the year: counts ${perMonth} a month in ${o.category}.`
    : o.decision === 'month' ? `Counted in full in ${month} (${o.category}).`
    : `${o.category} · ${o.date}. Unusual? Your call:`
  const btn = (d: Decision, text: string) => {
    const on = o.decision === d
    return (
      <button onClick={() => onDecide(on ? null : d)} aria-pressed={on}
        className={`flex-1 min-h-[44px] rounded-[10px] text-[14px] font-semibold cursor-pointer border-[1.5px] border-under transition-colors ${on ? 'bg-under text-card' : 'bg-transparent text-under'}`}>
        {text}
      </button>
    )
  }
  return (
    <div className="py-3 border-b border-card-border last:border-b-0 flex flex-col gap-2">
      <div className="flex justify-between text-[15px] gap-3"><span className="font-semibold">{o.description}</span><span className="tabular-nums">{money2(o.amount)}</span></div>
      <div className="text-[13px] text-text-muted">{note}</div>
      {!o.yearly && <div className="flex gap-2">{btn('spread', 'Spread over year')}{btn('month', `Count in ${month}`)}</div>}
    </div>
  )
}

export function ThisWeek() {
  const [overrides, setOverrides] = useState<Decisions>(loadDecisions)
  const decide = (id: string, d: Decision) => {
    const next = { ...overrides, [id]: d }
    setOverrides(next); saveDecisions(next)
  }
  const w = weekData.week
  const x = computeInsights(weekData, overrides)
  const spentPct = Math.round((x.monthSpent / MONTHLY_TARGET) * 100)
  const over = x.weekVariance > 0
  const maxVar = Math.max(...x.weeks.map(k => Math.abs(k.variance)), 1)
  const pending = x.monthOneOffs.filter(o => !o.yearly && !o.decision).length

  return (
    <div className="max-w-[560px] mx-auto flex flex-col gap-3.5">
      <div className="text-[13px] text-text-muted">{w.monthLabel} · day {w.day} of {x.daysInMonth} · week of {w.label}</div>

      <BlurFade delay={0.05}>
        <div className="bg-hero text-white rounded-[18px] px-5 py-6 flex flex-col gap-1.5">
          {x.remaining > 0 ? <>
            <div className="text-[13px] text-white/75">Safe to spend this week</div>
            <div className="text-[52px] font-bold tracking-[-1.5px] leading-none tabular-nums">{money(x.safeThisWeek)}</div>
            <div className="text-[14px] text-white/75 leading-snug">Stay under this each week and {w.monthLabel} lands on its <span className="text-white font-semibold">{money(MONTHLY_TARGET)}</span> target. {money(x.remaining)} left for {x.daysLeft} days.</div>
          </> : <>
            <div className="text-[13px] text-white/75">{w.monthLabel} target reached</div>
            <div className="text-[44px] font-bold leading-none tabular-nums">{money(-x.remaining)} over</div>
            <div className="text-[14px] text-white/75">Every dollar from here adds to the overage. Keep the rest of {w.monthLabel} to essentials.</div>
          </>}
          <div className="mt-2.5 h-2 bg-white/15 rounded-full overflow-hidden"><div className="h-full bg-[#F0A36F]" style={{ width: `${Math.min(100, spentPct)}%` }} /></div>
          <div className="flex justify-between text-[12px] text-white/75"><span>{money(x.monthSpent)} spent so far</span><span>{x.pacePct}% of month gone</span></div>
        </div>
      </BlurFade>

      <Card className="p-4 flex gap-3 items-center">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${over ? 'bg-over-bg' : 'bg-under-bg'}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={over ? 'text-over' : 'text-under rotate-90'} aria-hidden="true"><path d="M7 17L17 7M9 7h8v8" /></svg>
        </div>
        <div className="flex flex-col gap-0.5">
          <div className="text-[15px] font-semibold">Last week: {money(x.weekTotal)} · <span className={over ? 'text-over' : 'text-under'}>{money(x.weekVariance)} {over ? 'over' : 'under'}</span></div>
          <div className="text-[13px] text-text-muted leading-snug">Weekly target {money(WEEKLY_TARGET)}. One-offs you spread count at 1/12.</div>
        </div>
      </Card>

      {x.watch.length > 0 && <>
        <Label>Watch this week</Label>
        <Card>
          {x.watch.slice(0, 4).map(c => (
            <div key={c.name} className="px-4 py-3.5 border-b border-card-border last:border-b-0 flex flex-col gap-1.5">
              <div className="flex justify-between text-[15px] gap-3"><span className="font-semibold">{c.name}</span>
                <span className="text-over font-semibold text-right">{c.status === 'over' ? `Over · ${money(c.spent)} of ${money(c.budget)}` : `Heading ~${money(c.forecast - c.budget)} over`}</span></div>
              <Bar pct={c.spent / c.budget * 100} over />
              <div className="text-[13px] text-text-muted leading-snug">
                {c.note ?? `${money(c.spent)} of ${money(c.budget)} spent; at our usual pace ${w.monthLabel} ends near ${money(c.forecast)}.`}
              </div>
            </div>
          ))}
        </Card>
      </>}

      <Card className="px-4 py-3.5 flex flex-col gap-2">
        <div className="flex justify-between items-baseline"><span className="text-[15px] font-semibold">On track</span><span className="text-[13px] text-under font-semibold">{x.onTrack.length} categories</span></div>
        <div className="text-[13px] text-text-muted leading-relaxed">{x.onTrack.map(c => c.name).join(' · ')}</div>
      </Card>

      {x.monthOneOffs.length > 0 && <>
        <Label>Big &amp; occasional{pending > 0 ? ` · ${pending} to decide` : ''}</Label>
        <Card className="px-4 py-1">
          {x.monthOneOffs.map(o => <OneOffRow key={o.id} o={o} month={w.monthLabel} onDecide={d => decide(o.id, d)} />)}
        </Card>
        <div className="text-[12px] text-text-muted leading-snug -mt-1.5">A tap changes the numbers here right away and is remembered on this device. Claude makes it permanent for both of you at the weekly update.</div>
      </>}

      <Label>Running tally · last 10 weeks</Label>
      <Card className="p-4 flex flex-col gap-2.5">
        <div className="flex gap-1.5 h-[92px]" role="img" aria-label={`Weekly over and under target for the last 10 weeks; net ${money(x.tallyNet)} ${x.tallyNet > 0 ? 'over' : 'under'}`}>
          {x.weeks.map((k, i) => {
            const h = Math.max(2, Math.abs(k.variance) / maxVar * 44)
            return (
              <div key={i} className="flex-1 flex flex-col">
                <div className="h-[46px] flex flex-col justify-end">{k.variance > 0 && <div className="bg-over rounded-t-[3px]" style={{ height: h }} />}</div>
                <div className="border-t border-card-border" />
                {k.variance <= 0 && <div className="bg-under rounded-b-[3px]" style={{ height: h }} />}
              </div>
            )
          })}
        </div>
        <div className="flex justify-between text-[11px] text-text-muted"><span>{x.weeks[0].label}</span><span>{x.weeks[5].label}</span><span>{x.weeks[9].label}</span></div>
        <div className="text-[14px] leading-snug">Net over 10 weeks: <span className={`font-semibold ${x.tallyNet > 0 ? 'text-over' : 'text-under'}`}>{money(x.tallyNet)} {x.tallyNet > 0 ? 'over' : 'under'}</span>, after netting the over weeks against the under weeks.</div>
        <div className="flex gap-3.5 text-[12px] text-text-muted">
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-over rounded-[2px]" />Over target</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-under rounded-[2px]" />Under target</span>
        </div>
      </Card>
    </div>
  )
}
