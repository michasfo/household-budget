import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { BlurFade } from './ui/blur-fade'
import { weekData } from '../data/week.ts'
import { computeInsights, money, money2 } from '../data/insights.ts'

type Txn = typeof weekData.weekTransactions[number]

function CategoryRow({ name, txns, spent, budget, index }: { name: string; txns: Txn[]; spent: number; budget: number; index: number }) {
  const [open, setOpen] = useState(false)
  const total = txns.reduce((s, t) => s + t.amount, 0)
  const pct = budget > 0 ? Math.round(spent / budget * 100) : 0
  return (
    <BlurFade delay={0.05 + index * 0.03} inView direction="up" offset={6}>
      <div className="bg-card border border-card-border rounded-[10px] overflow-hidden">
        <button onClick={() => setOpen(!open)} disabled={!txns.length}
          className="w-full px-4 py-3 flex justify-between items-center cursor-pointer bg-transparent border-0 text-text hover:bg-bar-track transition-colors text-left">
          <span className="flex items-start gap-2 text-[15px]">
            <motion.span animate={{ rotate: open ? 90 : 0 }} transition={{ duration: 0.2 }} className={`text-text-muted text-[12px] inline-block mt-1 ${txns.length ? '' : 'invisible'}`}>▶</motion.span>
            <span>
              {name} <span className="text-[12px] text-text-muted">({txns.length})</span>
              <span className="block text-[12px] text-text-muted tabular-nums">{money(budget)}/mo · <span className={pct > 100 ? 'text-over font-medium' : ''}>{pct}% spent in {weekData.week.monthLabel}</span></span>
            </span>
          </span>
          <span className="text-[15px] font-semibold tabular-nums">{money(total)}</span>
        </button>
        <AnimatePresence>
          {open && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }} className="overflow-hidden">
              <div className="border-t border-card-border">
                {txns.map((t, i) => (
                  <div key={i} className="px-4 py-2.5 flex justify-between items-center text-[13px] border-b border-card-border last:border-b-0">
                    <span className="flex gap-3"><span className="text-text-muted tabular-nums w-[40px] shrink-0">{t.date}</span><span>{t.description}</span></span>
                    <span className={`tabular-nums font-medium ${t.amount < 0 ? 'text-under' : ''}`}>{t.amount < 0 ? `−${money2(t.amount)} refund` : money2(t.amount)}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </BlurFade>
  )
}

export function WeeklyTransactions() {
  const x = computeInsights(weekData)
  const rows = x.categories.map(c => ({ ...c, txns: weekData.weekTransactions.filter(t => t.category === c.name) }))
    .sort((a, b) => b.txns.reduce((s, t) => s + t.amount, 0) - a.txns.reduce((s, t) => s + t.amount, 0))
  return (
    <div className="max-w-[560px] mx-auto">
      <p className="text-[13px] text-text-muted mb-4">Every transaction for {weekData.week.label}, by category. Tap a category to open it. Vacation and monthly bills are on the Annual Budget tab.</p>
      <div className="flex flex-col gap-2">
        {rows.map((r, i) => <CategoryRow key={r.name} name={r.name} txns={r.txns} spent={r.spent} budget={r.budget} index={i} />)}
      </div>
    </div>
  )
}
