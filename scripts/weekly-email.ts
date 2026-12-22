// Builds the weekly scorecard email (Design B) from src/data/week.ts.
// Run: node scripts/weekly-email.ts > weekly-email.html   (Node 22.6+)
// The first line is an HTML comment holding the subject line.
// Recipients (from Nov 16, 2026): fedormf@gmail.com, nettaffedor@gmail.com
// Delivery: save as a Gmail DRAFT and notify Michael; he reviews and sends himself (from Nov 16, 2026).
// Timing: build the email ONLY when Michael drops a new weekly Quicken export — never on a schedule (from Nov 23, 2026).
import { weekData } from '../src/data/week.ts'
import { computeInsights, MONTHLY_TARGET, WEEKLY_TARGET, money, money2 } from '../src/data/insights.ts'

const APP_URL = 'https://michasfo.github.io/household-budget/'
const OVER = '#B4490F', UNDER = '#1F56C9', MUTED = '#5E5D58', LINE = '#EEEDE8'
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/'/g, '&#39;')
const w = weekData.week, M = w.monthLabel
const x = computeInsights(weekData)
const year = w.end.slice(0, 4)
const lastMonth = weekData.yearByMonth.at(-1)?.month ?? ''

const signed = (n: number) => `<span style="color:${n > 0 ? OVER : UNDER};font-weight:600">${n > 0 ? '+' : '−'}${money(n)}</span>`
const ou = (n: number) => `<span style="color:${n > 0 ? OVER : UNDER}">${money(n)} ${n > 0 ? 'over' : 'under'}</span>`
const td = 'padding:9px 0;font-size:14px;border-bottom:1px solid ' + LINE
const row = (label: string, actual: number, target: number | null, last = false) => {
  const b = last ? 'padding:9px 0;font-size:14px' : td
  return `<tr><td style="${b}">${label}</td><td style="${b};text-align:right">${money(actual)}</td><td style="${b};text-align:right;color:${MUTED}">${target === null ? '—' : money(target)}</td><td style="${b};text-align:right">${target === null ? `<span style="color:${MUTED}">tracked apart</span>` : signed(actual - target)}</td></tr>`
}
const tallyActual = x.weeks.reduce((s, k) => s + k.total, 0)
const monthVar = x.forecast - MONTHLY_TARGET

const headline = `${M} is on course to finish about ${ou(monthVar)} target` +
  (Math.abs(x.weekVariance) > 1 ? `, after a ${x.weekVariance > 0 ? `<span style="color:${OVER}">${money(x.weekVariance)}-over</span>` : `<span style="color:${UNDER}">${money(x.weekVariance)}-under</span>`} week.` : '.')
const subject = `${w.label.replace(/, \d{4}$/, '')} scorecard: week ${money(x.weekVariance)} ${x.weekVariance > 0 ? 'over' : 'under'} · ${M} heading ${money(monthVar)} ${monthVar > 0 ? 'over' : 'under'}`

const watch = x.watch.map((c, i) => `
<div style="padding:10px 0;${i < x.watch.length - 1 ? 'border-bottom:1px solid ' + LINE : ''}">
<div style="display:flex;justify-content:space-between;font-size:15px"><b>${esc(c.name)}</b>&nbsp;<span style="color:${OVER};font-weight:600;float:right">${c.status === 'over' ? `already over · ${money(c.spent)} of ${money(c.budget)}` : `forecast ${money(c.forecast)} of ${money(c.budget)}`}</span></div>
<div style="font-size:13px;color:${MUTED};margin-top:3px">${esc(c.note ?? `${money(c.spent)} spent so far; at our usual pace ${M} ends near ${money(c.forecast)}.`)}</div>
</div>`).join('')
const spare = [...x.onTrack].sort((a, b) => (b.budget - b.forecast) - (a.budget - a.forecast))
  .filter(c => c.budget - c.forecast >= 1).slice(0, 6).map(c => `${esc(c.name)} ${money(c.budget - c.forecast)}`).join(' · ')
const tight = x.categories.filter(c => c.status === 'tight').map(c => `${esc(c.name)} is tight (${money(c.budget - c.forecast)} to spare).`).join(' ')

const oneOffs = x.monthOneOffs.map(o => {
  const how = o.yearly ? `Yearly bill, spread over the year (${money(o.amount / 12)}/mo).`
    : o.decision === 'spread' ? `Spread over the year (${money(o.amount / 12)}/mo in ${esc(o.category)}).`
    : o.decision === 'month' ? `Counted in full in ${M}.`
    : `<b style="color:${OVER}">To decide:</b> counted in ${M} for now. Reply "spread" or "${M}", or tap the button in the app.`
  return `<div style="display:flex;justify-content:space-between;font-size:14px;line-height:1.45;gap:16px;margin-top:8px"><span><b>${esc(o.description)}, ${o.date}</b> <span style="color:${MUTED}">· ${esc(o.category)}</span><br><span style="color:${MUTED}">${how}</span></span><span style="font-weight:600;white-space:nowrap">${money2(o.amount)}</span></div>`
}).join('')

const next = x.plan[0]

console.log(`<!-- SUBJECT: ${subject} -->
<div style="max-width:600px;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1B1B19">
<div style="font-size:13px;color:${MUTED}">Weekly scorecard · ${w.label}</div>
<h1 style="font-size:24px;line-height:1.3;font-weight:700;margin:6px 0 22px">${headline}</h1>

<h2 style="font-size:17px;font-weight:700;margin:0 0 4px">Scorecard</h2>
<table style="width:100%;border-collapse:collapse">
<thead><tr><th style="text-align:left;font-size:12px;font-weight:500;color:${MUTED};padding:6px 0"></th><th style="text-align:right;font-size:12px;font-weight:500;color:${MUTED}">Actual</th><th style="text-align:right;font-size:12px;font-weight:500;color:${MUTED}">Target</th><th style="text-align:right;font-size:12px;font-weight:500;color:${MUTED}">Over / under</th></tr></thead>
<tbody>
${row('This week', x.weekTotal, WEEKLY_TARGET)}
${row(`${M} so far`, x.monthSpent, x.evenPace)}
${row(`${M} forecast`, x.forecast, MONTHLY_TARGET)}
${row('Last 10 weeks', tallyActual, WEEKLY_TARGET * 10)}
${row(`${year} so far (Jan–${lastMonth})`, x.yearEveryday + x.yearOneOffs, x.yearTarget)}
${row(`&nbsp;&nbsp;of which big one-offs ($250+)`, x.yearOneOffs, null, true)}
</tbody></table>
<p style="font-size:12px;color:${MUTED};line-height:1.45;margin:6px 0 22px">"${M} so far" compares with an even pace (${w.day} of ${x.daysInMonth} days). One-offs we've spread count at 1/12 of their amount.</p>

${next ? `<table bgcolor="#E4ECFB" style="width:100%;background-color:#E4ECFB;border-radius:10px;margin-bottom:22px"><tr>
<td style="padding:16px;font-size:15px;line-height:1.45"><b>Next week's limit</b> (${next.label})<br><span style="color:#3A3A37">Keeps ${M} on target. It re-balances every week.</span></td>
<td style="padding:16px;text-align:right;font-size:28px;font-weight:700;color:${UNDER};white-space:nowrap">${money(next.limit)}</td></tr></table>` : ''}

${x.watch.length ? `<h2 style="font-size:17px;font-weight:700;margin:0 0 4px">Heading over this month</h2>${watch}` : `<p style="font-size:15px"><b>Every category is on track for ${M}.</b></p>`}

${spare ? `<p style="font-size:14px;line-height:1.5;margin:18px 0"><b>Room to spare:</b> <span style="color:#3A3A37">${spare}.${tight ? ' ' + tight : ''}</span></p>` : ''}

${x.monthOneOffs.length ? `<div style="border:1.5px solid #DAD9D3;border-radius:10px;padding:14px 16px;margin:18px 0">
<h2 style="font-size:15px;font-weight:700;margin:0">One-offs in ${M} ($250+ or yearly bills)</h2>${oneOffs}</div>` : ''}

<!-- Gmail drops the "background" shorthand, which left a white button on white: use bgcolor + background-color -->
<table cellpadding="0" cellspacing="0" border="0" style="margin:22px 0 8px"><tr><td bgcolor="#1B1B19" style="background-color:#1B1B19;border-radius:10px">
<a href="${APP_URL}" style="display:inline-block;color:#ffffff;text-decoration:none;font-size:15px;font-weight:600;padding:12px 22px">Open the spending app →</a></td></tr></table>
<p style="font-size:13px;margin:0 0 12px"><a href="${APP_URL}" style="color:${UNDER}">${APP_URL}</a></p>
<p style="font-size:12px;color:${MUTED};line-height:1.45">Targets: 2027 budget for categories we can steer week to week (no Vacation, no monthly bills): ${money(WEEKLY_TARGET)} a week, ${money(MONTHLY_TARGET)} a month. Forecast = spent so far plus our usual pace over the last 13 weeks (one-offs we've spread count at 1/12). Source: Quicken export ${w.exportDate}.</p>
</div>`)
