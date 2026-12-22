"""Build src/data/week.ts from a Quicken "Category Transaction" CSV export.

Run (by Claude at each weekly drop):
  python3 scripts/build_week.py <export.csv> [--end YYYY-MM-DD]

The week is the 7 days ending on --end (default: the export's last date).
One-off decisions and weekly notes come from src/data/oneoffs.json.
Only aggregates and this week's transactions are written: the site is public.
"""
import csv, json, re, sys
from collections import defaultdict
from datetime import date, datetime, timedelta

ROOT = __file__.rsplit('/scripts/', 1)[0]
ONEOFF_MIN = 250.0                      # single charge this big = one-off candidate
YEARLY_PAYEES = ['quicken']             # yearly bills, always one-offs
VIEW_FIXED = {'Groceries', 'Health Care'}

def category(path):
    p = path.split('/')
    if p[0] != 'Expenses': return None
    if len(p) < 3:  # top-level categories directly under Expenses (e.g. a second Personal Care)
        return 'Personal Care' if p[1] == 'Personal Care' else None
    if p[1] == 'Discretionary Spending':
        c = p[2]
        if c in ('Vacation', 'Telephone'): return None  # Telephone is budgeted under Utilities
        return {'Taxi and Other transport': 'Taxi & Transport'}.get(c, c)
    if p[2] == 'Groceries': return 'Groceries'
    if p[2] == 'Health Care Expenses' and 'Dental' not in path: return 'Health Care'
    return None

CLEAN = [
    (r'^ATM WITHDRAWAL|^NON-WF ATM', 'ATM Withdrawal'), (r'^Cash eWithdrawal in Branch', 'Branch Withdrawal'),
    (r'^OPERA PLAZA', 'Opera Plaza Cinema'), (r'^Sf Chronicle', 'SF Chronicle'), (r'^Laz Parking', 'LAZ Parking'),
    (r'^Kaiser Permanente', 'Kaiser Permanente (Medicare premium)'), (r'^Fitness Sf', 'Fitness SF Fillmore'),
    (r'^SPO\*CAFELATAZA', 'Café La Taza'), (r'^Tst\*papalote', 'Papalote Mexican Grill'), (r'^Paypal$', 'PayPal'),
    (r'^ZINGERMAN', "Zingerman's Mail Order"), (r'^D&m Wine', 'D&M Wine and Liquor'), (r'^FRIENDS LIQUOR', 'Friends Liquor'),
    (r'^ELBOWCHOCOLATES', 'Elbow Chocolates'), (r'^Jacquie Lawson', 'Jacquie Lawson'), (r'^SP RUTI', 'Ruti.com'),
    (r'^SETRAK', "Setrak's Watch Repair"), (r'^Sp Mio', 'Sp Mio'), (r'^FILLMOREFLORIST', 'Fillmore Florist'), (r'^KP RX', 'Kaiser Pharmacy'),
    (r'NATIONALTHEATRE', 'National Theatre'), (r'roxie Theater$', 'Roxie Theater'), (r'^CINEMASFBAY', 'CinemaSF'), (r'TELEBOB', 'Telebob Substack'), (r'^PRESIDIO LIQUORS', 'Presidio Liquors & Grocery'), (r'^SWEET MAPLE', 'Sweet Maple'),
]
def clean(payee):
    for pat, name in CLEAN:
        if re.search(pat, payee, re.I): return name
    p = re.sub(r'^(TST\* ?|Tst\* ?|SP |SPO\*|SQ \*)', '', payee).strip()
    p = re.sub(r'\s+\d+$', '', p)
    if p.isupper(): p = p.title().replace("'S", "'s")
    return p

def read(path):
    rows = list(csv.reader(open(path, encoding='utf-8-sig')))
    last = re.search(r'-\s*(\d+/\d+/\d{4})', rows[1][0]).group(1)
    stack, out = [], []
    for r in rows[6:]:
        r = r + [''] * 6
        if r[0] and not r[0].startswith('Total'): stack = [r[0].strip()]; continue
        if r[1] and not r[2]:
            lvl = r[1].count(' - '); nm = r[1].replace(' - ', '').strip()
            if not nm.startswith('Total'): stack = stack[:lvl + 1] + [nm]
            continue
        if r[2]:
            c = category('/'.join(stack))
            if c:
                amt = -float(r[5].replace(',', ''))
                out.append(dict(d=datetime.strptime(r[2], '%m/%d/%y').date(), c=c, a=round(amt, 2), p=clean(r[4])))
    return out, datetime.strptime(last, '%m/%d/%Y').date()

# Regular monthly bills that are big but never one-offs (from oneoffs.json "recurring")
RECURRING = json.load(open(f'{ROOT}/src/data/oneoffs.json')).get('recurring', [])
def recurring(t):
    return any(r['payee'].lower() == t['p'].lower() and r['category'] == t['c'] for r in RECURRING)
# "Transactions by Month" exports list only the leaf category name
LEAF = {'Amazon': 'Amazon', 'Auto': 'Auto', 'Fuel': 'Auto', 'Cash': 'Cash', 'Charity': 'Charity', 'Clothing': 'Clothing',
        'Computer': 'Computer', 'Dining': 'Dining', 'Gifts Given': 'Gifts Given', 'Household': 'Household', 'Misc': 'Misc',
        'Movies': 'Movies', 'Personal Care': 'Personal Care', 'Subscriptions': 'Subscriptions',
        'Taxi and Other transport': 'Taxi & Transport', 'Groceries': 'Groceries', 'Health Care Expenses': 'Health Care',
        "Mike's Medicare Premiums": 'Health Care', 'Medicine': 'Health Care', 'Doctor': 'Health Care'}
def read_monthly(path):
    rows = list(csv.reader(open(path, encoding='utf-8-sig')))
    last = re.search(r'-\s*(\d+/\d+/\d{4})', rows[1][0]).group(1)
    out = []
    for r in rows[7:]:
        r = r + [''] * 7
        if r[2] and r[5] in LEAF:
            amt = -float(r[6].replace(',', ''))
            out.append(dict(d=datetime.strptime(r[2], '%m/%d/%y').date(), c=LEAF[r[5]], a=round(amt, 2), p=clean(r[4]), raw=r[4]))
    return out, datetime.strptime(last, '%m/%d/%Y').date()

def read_vacation(path):
    rows = list(csv.reader(open(path, encoding='utf-8-sig'))); stack, out = [], []
    for r in rows[6:]:
        r = r + [''] * 6
        if r[0] and not r[0].startswith('Total'): stack = [r[0].strip()]; continue
        if r[1] and not r[2]:
            lvl = r[1].count(' - '); nm = r[1].replace(' - ', '').strip()
            if not nm.startswith('Total'): stack = stack[:lvl + 1] + [nm]
            continue
        if r[2] and 'Vacation' in stack:
            out.append(dict(d=datetime.strptime(r[2], '%m/%d/%y').date(), raw=r[4], a=round(-float(r[5].replace(',', '')), 2)))
    return out

def is_oneoff(t):
    if recurring(t): return False
    return t['a'] >= ONEOFF_MIN or any(y in t['p'].lower() for y in YEARLY_PAYEES)
def oid(t): return f"{t['d'].isoformat()}|{t['p']}|{t['a']:.2f}"
def lbl(s, e): return f"{s:%b} {s.day} – {e:%b} {e.day}, {e.year}"

def main():
    src = sys.argv[1]
    if open(src, encoding='utf-8-sig').readline().startswith('Transactions by Month'):
        # Itemizes only the latest month: take earlier history from a full Category Transaction export
        new, last = read_monthly(src)
        if '--history' not in sys.argv:
            # Full-year "Transactions by Month" file with no Category Transaction export to sort out Vacation:
            # drop Paris-trip Dining, Clothing and Health Care (Quicken files those under Vacation), keeping
            # SF payees, and keep last week's closed-month totals (built from the full export) for the year tally.
            cfg0 = json.load(open(f'{ROOT}/src/data/oneoffs.json'))
            trips = [(date.fromisoformat(a), date.fromisoformat(b)) for a, b in cfg0.get('trips', [])]
            keep = [k.lower() for k in cfg0.get('tripKeep', [])]
            def vac(t):
                return (any(a <= t['d'] <= b for a, b in trips) and t['c'] in ('Dining', 'Clothing', 'Health Care')
                        and not any(k in t['raw'].lower() for k in keep))
            main.prev_year = prev_year()
            return finish([t for t in new if not vac(t)], last)
        hist, _ = read(sys.argv[sys.argv.index('--history') + 1])
        first = min(t['d'] for t in new).replace(day=1)
        # Leaf names can't tell Vacation dining from Dining: drop anything the history export filed under Vacation
        vac = {(t['d'], t['raw'], t['a']) for t in read_vacation(sys.argv[sys.argv.index('--history') + 1])}
        txns = [t for t in hist if t['d'] < first] + [t for t in new if (t['d'], t['raw'], t['a']) not in vac]
    else:
        txns, last = read(src)
    return finish(txns, last)

def prev_year():
    try:
        t = open(f'{ROOT}/src/data/week.ts').read()
        return json.loads(t[t.index('= {') + 2:])['yearByMonth']
    except Exception: return []

def finish(txns, last):
    # Corrections made in Quicken after the export was taken
    for fx in json.load(open(f'{ROOT}/src/data/oneoffs.json')).get('recategorize', []):
        for t in txns:
            if t['d'].isoformat() == fx['date'] and t['p'] == fx['payee'] and abs(t['a'] - fx['amount']) < 0.005:
                t['c'] = fx['category']
    end = date.fromisoformat(sys.argv[sys.argv.index('--end') + 1]) if '--end' in sys.argv else last
    last = min(last, end)  # 'This Year' reports are headed through 12/31
    start = end - timedelta(days=6); mstart = end.replace(day=1)
    cfg = json.load(open(f'{ROOT}/src/data/oneoffs.json'))
    yearly = lambda t: any(y in t['p'].lower() for y in YEARLY_PAYEES)
    def split(ts):
        ev = defaultdict(float); oo = []
        for t in ts:
            if is_oneoff(t):
                oo.append(dict(id=oid(t), date=f"{t['d'].month}/{t['d'].day}", iso=t['d'].isoformat(), description=t['p'],
                               category=t['c'], amount=t['a'], yearly=yearly(t)))
            else: ev[t['c']] += t['a']
        return {k: round(v, 2) for k, v in ev.items()}, oo
    week = [t for t in txns if start <= t['d'] <= end]
    mtd_ev, mtd_oo = split([t for t in txns if mstart <= t['d'] <= end])
    weeks = []
    for i in range(9, -1, -1):
        e = end - timedelta(days=7 * i); s = e - timedelta(days=6)
        ev, oo = split([t for t in txns if s <= t['d'] <= e])
        weeks.append(dict(label=f"{s:%b} {s.day}", everyday=round(sum(ev.values()), 2), oneOffIds=[o['id'] for o in oo]))
    rs = end - timedelta(days=90)
    rr = defaultdict(float)
    # Usual pace: everything except one-offs that are spread (yearly bills or decided 'spread'),
    # which count at 1/12. Undecided big buys stay in, since they recur (e.g. clothing orders).
    for t in txns:
        if rs <= t['d'] <= end:
            spread = is_oneoff(t) and (yearly(t) or cfg['decisions'].get(oid(t)) == 'spread')
            rr[t['c']] += (t['a'] / 12 if spread else t['a']) / 91
    year = []
    kept = {y['month']: y for y in getattr(main, 'prev_year', [])}
    for m in range(1, end.month):
        if date(end.year, m, 1).strftime('%b') in kept: year.append(kept[date(end.year, m, 1).strftime('%b')]); continue
        ms = [t for t in txns if t['d'].month == m and t['d'].year == end.year]
        year.append(dict(month=date(end.year, m, 1).strftime('%b'), everyday=round(sum(t['a'] for t in ms if not is_oneoff(t))),
                         oneOffs=round(sum(t['a'] for t in ms if is_oneoff(t)))))
    # every one-off the app or email may need (this month + the 10 tallied weeks)
    allo = {}
    for t in txns:
        if is_oneoff(t) and t['d'] >= min(end - timedelta(days=69), mstart): 
            o = split([t])[1][0]; o['decision'] = cfg['decisions'].get(o['id']) or ('spread' if o['yearly'] else None); allo[o['id']] = o
    data = dict(
        week=dict(start=start.isoformat(), end=end.isoformat(), label=lbl(start, end), exportDate=last.isoformat(),
                  monthLabel=f"{end:%B}", day=end.day),
        weekTransactions=[dict(date=f"{t['d'].month}/{t['d'].day}", description=t['p'], category=t['c'], amount=t['a'])
                          for t in sorted(week, key=lambda t: t['d'])],
        weekEveryday=split(week)[0], weekOneOffIds=[o['id'] for o in split(week)[1]],
        monthEveryday=mtd_ev, monthOneOffIds=[o['id'] for o in mtd_oo],
        recentWeeks=weeks, dailyRunRate={k: round(v, 2) for k, v in rr.items()},
        yearByMonth=year, oneOffs=list(allo.values()), notes=cfg.get('notes', {}))
    body = json.dumps(data, indent=1, ensure_ascii=False)
    open(f'{ROOT}/src/data/week.ts', 'w').write(
        f"// GENERATED by scripts/build_week.py from the Quicken export of {last}. Do not edit by hand:\n"
        f"// change src/data/oneoffs.json and re-run the script.\nimport type {{ WeekData }} from './insights.ts'\n"
        f"export const weekData: WeekData = {body}\n")
    print('week', lbl(start, end), '| txns', len(week), '| one-offs', len(allo))
    for o in allo.values(): print('  one-off', o['id'], o['decision'])
main()
