// Page views. Each render function returns HTML for one hash route; main.js
// wires the controls after insertion. All figures are computed from data.js.

import { HOUSEHOLD, CATEGORIES, MONTHS, TRANSACTIONS, GOALS, BILLS, ACCOUNTS } from './data.js';
import { money, pct, donut, budgetBars, yearChart, sparkline, stackBar } from './charts.js';

const CAT = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
const PSEUDO = {
  income: { label: 'Income', color: '#2f5d50' },
  savings: { label: 'Savings', color: '#6b7fb8' },
};
export const catOf = (id) => CAT[id] ?? PSEUDO[id] ?? { label: id, color: '#8c8c8c' };

export function monthIncome(m) {
  return m.income.ana + m.income.marco + m.income.extra;
}
export function monthSpend(m) {
  return Object.values(m.spend).reduce((a, v) => a + v, 0);
}
export const CURRENT = MONTHS[MONTHS.length - 1];
export const PREVIOUS = MONTHS[MONTHS.length - 2];

export function novemberSpendByCategory() {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of TRANSACTIONS) {
    if (t.amount < 0 && out[t.category] !== undefined) out[t.category] += -t.amount;
  }
  return out;
}

function delta(now, before) {
  if (!before) return '';
  const d = now - before;
  const cls = d > 0 ? 'delta-up' : 'delta-down';
  const arrow = d > 0 ? '▲' : '▼';
  return `<span class="${cls}">${arrow} ${money(Math.abs(d))}</span> vs ${PREVIOUS.label}`;
}

function hero(eyebrow, title, lede) {
  return `<section class="hero"><p class="eyebrow">${eyebrow}</p><h1>${title}</h1><p class="lede">${lede}</p></section>`;
}

/* ---------------- Overview ---------------- */

export function renderOverview() {
  const income = monthIncome(CURRENT);
  const spendByCat = novemberSpendByCategory();
  const spent = Object.values(spendByCat).reduce((a, v) => a + v, 0);
  const savedTransfers = TRANSACTIONS.filter((t) => t.category === 'savings').reduce((a, t) => a - t.amount, 0);
  const kept = income - spent;
  const rate = kept / income;
  const prevSpent = monthSpend(PREVIOUS);
  const prevIncome = monthIncome(PREVIOUS);

  const donutItems = CATEGORIES.map((c) => ({ label: c.label, value: spendByCat[c.id], color: c.color }))
    .filter((i) => i.value > 0).sort((a, b) => b.value - a.value);
  const legend = donutItems.map((i) =>
    `<li><span class="dot" style="background:${i.color}"></span><a href="#/budgets">${i.label}</a><span class="amt num">${money(i.value)}</span><span class="share">${pct(i.value, spent, 1)}</span></li>`).join('');

  const bars = CATEGORIES.map((c) => ({ label: c.label, value: spendByCat[c.id], budget: c.budget, color: c.color }));
  const over = bars.filter((b) => b.value > b.budget);
  const biggest = donutItems[0];
  const emergency = GOALS[0];
  const essentials = spendByCat.housing + spendByCat.groceries + spendByCat.utilities + spendByCat.transport + spendByCat.health;
  const coverMonths = (emergency.saved / essentials).toFixed(1);
  const totalBalance = ACCOUNTS.reduce((a, x) => a + x.balance, 0);
  const upcoming = BILLS.filter((b) => b.day >= 27 || b.day <= 3).sort((a, b) => (a.day >= 27 ? a.day : a.day + 31) - (b.day >= 27 ? b.day : b.day + 31));

  const needs = spendByCat.housing + spendByCat.groceries + spendByCat.transport + spendByCat.utilities + spendByCat.health + spendByCat.kids + spendByCat.pets;
  const wants = spendByCat.dining + spendByCat.leisure + spendByCat.other;

  return `
  ${hero('November 2026 · month to date', 'One household, one ledger', `${HOUSEHOLD.name} — ${HOUSEHOLD.members.toLowerCase()}. This is the whole picture for the month so far: what came in, where it went, and what is left. Every number below is worked out from the ${TRANSACTIONS.length} ledger lines on the <a href="#/transactions">transactions page</a>.`)}

  <div class="grid grid-4" role="group" aria-label="Month summary">
    <div class="card kpi"><p class="label">Money in</p><p class="value num">${money(income)}</p><p class="note">Ana ${money(CURRENT.income.ana)} + Marco ${money(CURRENT.income.marco)}<br>${delta(income, prevIncome)}</p></div>
    <div class="card kpi"><p class="label">Money out</p><p class="value num">${money(spent)}</p><p class="note">${TRANSACTIONS.filter((t) => t.amount < 0 && t.category !== 'savings').length} payments so far<br>${delta(spent, prevSpent)}</p></div>
    <div class="card kpi ${kept >= 0 ? 'good' : 'bad'}"><p class="label">Kept this month</p><p class="value num">${money(kept)}</p><p class="note">${money(savedTransfers)} already moved to savings; ${money(kept - savedTransfers)} still in checking</p></div>
    <div class="card kpi ${rate >= 0.2 ? 'good' : 'warn'}"><p class="label">Savings rate</p><p class="value num">${pct(kept, income, 1)}</p><p class="note">The 50/30/20 rule aims for 20% — ${rate >= 0.2 ? 'ahead of it this month' : 'a little short this month'}</p></div>
  </div>

  <div class="split" style="margin-top:1.1rem">
    <section class="card">
      <h2>Where the money went <a class="more" href="#/budgets">Budgets →</a></h2>
      <div class="flex-between" style="align-items:flex-start">
        <div>${donut(donutItems, { centreTop: money(spent), centreBottom: 'spent in November' })}</div>
        <ul class="legend-list" style="flex:1;min-width:230px">${legend}</ul>
      </div>
      <p class="small muted">${biggest.label} is the largest slice at ${pct(biggest.value, spent, 1)} of spending. Hover any slice for its exact figure.</p>
    </section>

    <section class="card">
      <h2>Needs, wants, savings</h2>
      ${stackBar([
        { label: 'Needs', value: needs, color: '#2f5d50' },
        { label: 'Wants', value: wants, color: '#c98a2d' },
        { label: 'Kept', value: kept, color: '#6b7fb8' },
      ])}
      <div class="legend">
        <span><span class="sw" style="background:#2f5d50"></span>Needs ${money(needs)} (${pct(needs, income)})</span>
        <span><span class="sw" style="background:#c98a2d"></span>Wants ${money(wants)} (${pct(wants, income)})</span>
        <span><span class="sw" style="background:#6b7fb8"></span>Kept ${money(kept)} (${pct(kept, income)})</span>
      </div>
      <p class="small muted">Against the 50/30/20 guide: needs are ${pct(needs, income)} of income (guide 50%), wants ${pct(wants, income)} (guide 30%), kept ${pct(kept, income)} (guide 20%). Housing alone is ${pct(spendByCat.housing, income, 1)}.</p>
      <hr class="rule">
      <h3>Accounts</h3>
      <ul class="legend-list">
        ${ACCOUNTS.map((a) => `<li>${a.label}<span class="amt num">${money(a.balance, { cents: true })}</span></li>`).join('')}
        <li><strong>Everything together</strong><span class="amt num">${money(totalBalance, { cents: true })}</span></li>
      </ul>
    </section>
  </div>

  <div class="split" style="margin-top:1.1rem">
    <section class="card">
      <h2>Against budget <a class="more" href="#/budgets">Adjust budgets →</a></h2>
      ${budgetBars(bars)}
      <p class="small muted">The black tick on each bar is the monthly budget. ${over.length ? `${over.map((o) => o.label).join(', ')} ${over.length === 1 ? 'is' : 'are'} over budget.` : 'Every category is inside its budget so far.'}</p>
    </section>

    <section class="card">
      <h2>Worth knowing</h2>
      <ul class="checklist">
        <li>The emergency fund (${money(emergency.saved)}) covers <strong>${coverMonths} months</strong> of essentials (${money(essentials)} a month) — the target is 6.</li>
        <li class="${over.length ? 'warn' : ''}">${over.length ? `${over.map((o) => `${o.label} is ${money(o.value - o.budget)} over`).join('; ')}.` : 'No category has crossed its budget line yet this month.'}</li>
        <li>Spending is ${spent < prevSpent ? `${money(prevSpent - spent)} lower` : `${money(spent - prevSpent)} higher`} than in ${PREVIOUS.label}, with four days still to run.</li>
        <li>${upcoming.length} regular payments land in the next week, starting with ${upcoming[0].label} on the ${upcoming[0].day}${ordinal(upcoming[0].day)}. <a href="#/bills">See all bills</a>.</li>
        <li>Groceries are running at ${money(spendByCat.groceries)} against an ${money(CAT.groceries.budget)} budget — ${pct(spendByCat.groceries, CAT.groceries.budget)} used with the last weekly shop still to come.</li>
      </ul>
      <hr class="rule">
      <h3>Savings goals at a glance</h3>
      ${GOALS.slice(0, 3).map((g) => `
        <div class="goal-card" style="margin-bottom:.7rem">
          <div class="goal-meta"><span><a href="#/goals">${g.label}</a></span><span><strong>${money(g.saved)}</strong> of ${money(g.target)} · ${pct(g.saved, g.target)}</span></div>
          <div class="progress"><div style="width:${pct(g.saved, g.target)}"></div></div>
        </div>`).join('')}
      <p class="small"><a href="#/goals">All ${GOALS.length} goals, with finish-date maths →</a></p>
    </section>
  </div>`;
}

export function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
}

/* ---------------- Budgets ---------------- */

export function renderBudgets(state) {
  const spendByCat = novemberSpendByCategory();
  const income = monthIncome(CURRENT);
  const rows = CATEGORIES.map((c) => ({
    ...c,
    spent: spendByCat[c.id],
    budget: state.budgets[c.id] ?? c.budget,
  }));
  const totalBudget = rows.reduce((a, r) => a + r.budget, 0);
  const totalSpent = rows.reduce((a, r) => a + r.spent, 0);
  const leftover = income - totalBudget;
  const changed = CATEGORIES.some((c) => (state.budgets[c.id] ?? c.budget) !== c.budget);

  const sliders = rows.map((r) => `
    <div class="slider-row">
      <span class="s-label"><span class="dot" style="background:${r.color}"></span>${r.label}</span>
      <input type="range" min="0" max="${Math.max(3000, r.budget * 2)}" step="10" value="${r.budget}" data-budget="${r.id}" aria-label="${r.label} monthly budget">
      <span class="s-val num">${money(r.budget)}<span class="was">spent ${money(r.spent)}</span></span>
    </div>`).join('');

  const bars = rows.map((r) => ({ label: r.label, value: r.spent, budget: r.budget, color: r.color }));
  const over = rows.filter((r) => r.spent > r.budget);

  return `
  ${hero('Category budgets', 'Set the lines, watch the bars', 'Each category has a monthly line. Drag a slider and the whole page re-adds itself: the bars, the totals, and what is left for savings. Nothing is saved anywhere — refresh and the ledger’s own budgets return.')}

  <div class="grid grid-4" role="group" aria-label="Budget totals">
    <div class="card kpi"><p class="label">Monthly income</p><p class="value num">${money(income)}</p><p class="note">Two salaries, November</p></div>
    <div class="card kpi"><p class="label">Total budgeted</p><p class="value num">${money(totalBudget)}</p><p class="note">${pct(totalBudget, income)} of income across ${rows.length} categories</p></div>
    <div class="card kpi ${leftover >= 0 ? 'good' : 'bad'}"><p class="label">Left for savings</p><p class="value num">${money(leftover)}</p><p class="note">${leftover >= 0 ? 'If every category spends exactly its line' : 'Over income — trim a line somewhere'}</p></div>
    <div class="card kpi ${over.length ? 'warn' : 'good'}"><p class="label">Over budget now</p><p class="value num">${over.length}</p><p class="note">${over.length ? over.map((o) => o.label).join(', ') : 'All categories inside their lines'}</p></div>
  </div>

  <div class="split" style="margin-top:1.1rem">
    <section class="card">
      <h2>Adjust the lines</h2>
      ${sliders}
      <p style="margin-top:1rem"><button class="btn ghost" id="resetBudgets" ${changed ? '' : 'disabled'}>Reset to the ledger’s budgets</button></p>
      <p class="small muted">Tip: housing is mostly fixed — the mortgage alone is $1,842. The flexible lines are groceries, dining, leisure and “everything else”.</p>
    </section>
    <section class="card">
      <h2>Spent so far vs the line</h2>
      ${budgetBars(bars)}
      <div class="callout ${over.length ? 'red' : 'green'}">
        ${over.length
          ? `<strong>${over.map((o) => o.label).join(' and ')}</strong> ${over.length === 1 ? 'has' : 'have'} already passed ${over.length === 1 ? 'its' : 'their'} line, by ${money(over.reduce((a, o) => a + (o.spent - o.budget), 0))} in total. November still has four days to run.`
          : `With ${money(totalBudget - totalSpent)} of budget still unspent and four days left, November is on course to keep about <strong>${money(income - totalSpent)}</strong>.`}
      </div>
      <h3>How the lines were chosen</h3>
      <p class="small">Each line is the household’s own twelve-month average for that category, rounded to the nearest ten — except housing, which is the actual mortgage, insurance and tax escrow added together. The <a href="#/trends">year in review</a> shows the months behind them.</p>
    </section>
  </div>`;
}

/* ---------------- Transactions ---------------- */

export function renderTransactions(state) {
  const q = (state.txQuery ?? '').trim().toLowerCase();
  const cat = state.txCategory ?? 'all';
  const sort = state.txSort ?? 'date-desc';
  let rows = TRANSACTIONS.filter((t) =>
    (cat === 'all' || t.category === cat) &&
    (!q || t.label.toLowerCase().includes(q) || t.account.toLowerCase().includes(q)));
  const by = {
    'date-desc': (a, b) => b.date.localeCompare(a.date) || a.amount - b.amount,
    'date-asc': (a, b) => a.date.localeCompare(b.date) || a.amount - b.amount,
    'amount-desc': (a, b) => Math.abs(b.amount) - Math.abs(a.amount),
    'amount-asc': (a, b) => Math.abs(a.amount) - Math.abs(b.amount),
  };
  rows = [...rows].sort(by[sort] ?? by['date-desc']);
  const totalIn = rows.filter((t) => t.amount > 0).reduce((a, t) => a + t.amount, 0);
  const totalOut = rows.filter((t) => t.amount < 0).reduce((a, t) => a - t.amount, 0);

  const catOptions = ['all', ...CATEGORIES.map((c) => c.id), 'income', 'savings']
    .map((id) => `<option value="${id}" ${id === cat ? 'selected' : ''}>${id === 'all' ? 'All categories' : catOf(id).label}</option>`).join('');

  const body = rows.map((t) => {
    const c = catOf(t.category);
    const cls = t.category === 'income' ? 'income-row' : t.category === 'savings' ? 'savings-row' : '';
    const d = new Date(`${t.date}T00:00:00`);
    const when = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    return `<tr class="${cls}"><td class="num">${when}</td><td>${t.label}</td><td><span class="tag" style="background:${c.color}">${c.label}</span></td><td class="muted">${t.account}</td><td class="amount num">${t.amount > 0 ? '+' : '−'}${money(Math.abs(t.amount), { cents: true }).slice(0)}</td></tr>`;
  }).join('');

  return `
  ${hero('November 2026 ledger', 'Every line, in the open', `All ${TRANSACTIONS.length} movements of money this month — salaries in, bills out, and the two transfers to savings. Search by shop or account, filter by category, or sort by size. The totals under the table follow whatever you filter.`)}

  <div class="controls" role="search">
    <div class="field"><label for="txSearch">Search</label><input type="search" id="txSearch" placeholder="e.g. market, dentist, card…" value="${(state.txQuery ?? '').replace(/"/g, '&quot;')}"></div>
    <div class="field"><label for="txCategory">Category</label><select id="txCategory">${catOptions}</select></div>
    <div class="field"><label for="txSort">Sort by</label><select id="txSort">
      <option value="date-desc" ${sort === 'date-desc' ? 'selected' : ''}>Newest first</option>
      <option value="date-asc" ${sort === 'date-asc' ? 'selected' : ''}>Oldest first</option>
      <option value="amount-desc" ${sort === 'amount-desc' ? 'selected' : ''}>Largest first</option>
      <option value="amount-asc" ${sort === 'amount-asc' ? 'selected' : ''}>Smallest first</option>
    </select></div>
    <button class="btn ghost" id="txClear">Clear filters</button>
  </div>

  <section class="card">
    <div class="flex-between"><h2>${rows.length} of ${TRANSACTIONS.length} lines</h2><p class="small muted">In <strong class="num">${money(totalIn, { cents: true })}</strong> · Out <strong class="num">${money(totalOut, { cents: true })}</strong> · Net <strong class="num">${money(totalIn - totalOut, { cents: true })}</strong></p></div>
    <div class="table-wrap"><table>
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th>Account</th><th class="amount">Amount</th></tr></thead>
      <tbody>${body || '<tr><td colspan="5" class="muted">No lines match that search. Try a shorter word, or clear the filters.</td></tr>'}</tbody>
    </table></div>
    <p class="small muted" style="margin-top:.8rem">Amounts in green are money in; blue lines are transfers to savings, which the overview counts as “kept”, not spent. Category totals for the month are on the <a href="#/budgets">budgets page</a>.</p>
  </section>`;
}

/* ---------------- Goals ---------------- */

function monthsToFinish(goal, monthly) {
  if (monthly <= 0) return Infinity;
  return Math.ceil((goal.target - goal.saved) / monthly);
}
function finishLabel(months) {
  if (!Number.isFinite(months)) return 'never at this rate';
  const d = new Date(2026, 10 + months, 1);
  return d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

export function renderGoals(state) {
  const totalSaved = GOALS.reduce((a, g) => a + g.saved, 0);
  const totalTarget = GOALS.reduce((a, g) => a + g.target, 0);
  const totalMonthly = GOALS.reduce((a, g) => a + (state.goalMonthly[g.id] ?? g.monthly), 0);

  const cards = GOALS.map((g) => {
    const monthly = state.goalMonthly[g.id] ?? g.monthly;
    const months = monthsToFinish(g, monthly);
    const remaining = g.target - g.saved;
    return `<section class="card goal-card">
      <h2>${g.label}</h2>
      <div class="goal-meta"><span><strong class="num">${money(g.saved)}</strong> saved</span><span>target <strong class="num">${money(g.target)}</strong></span></div>
      <div class="progress"><div style="width:${pct(g.saved, g.target)}"></div></div>
      <div class="goal-meta"><span>${pct(g.saved, g.target)} there · ${money(remaining)} to go</span><span>done <strong>${finishLabel(months)}</strong></span></div>
      <p class="small muted">${g.note}</p>
      <div class="field" style="max-width:220px">
        <label for="goal-${g.id}">Saving per month ($)</label>
        <input type="number" id="goal-${g.id}" min="0" max="5000" step="10" value="${monthly}" data-goal="${g.id}">
      </div>
      <p class="small" style="margin-top:.5rem">${monthly > 0 ? `At ${money(monthly)} a month this finishes in <strong>${months} months</strong> (${finishLabel(months)}).` : 'Set a monthly amount to see a finish date.'} ${monthly !== g.monthly ? `The ledger’s standing order is ${money(g.monthly)}.` : ''}</p>
    </section>`;
  }).join('');

  return `
  ${hero('Savings goals', 'Five pots, five finish lines', 'Each goal has a standing order on the 25th. Change any monthly amount and its finish date moves — the totals at the top follow. The emergency fund comes first: it is the one that turns a broken boiler from a crisis into an inconvenience.')}

  <div class="grid grid-3" role="group" aria-label="Goal totals">
    <div class="card kpi"><p class="label">Saved across all goals</p><p class="value num">${money(totalSaved)}</p><p class="note">of ${money(totalTarget)} in targets (${pct(totalSaved, totalTarget)})</p></div>
    <div class="card kpi"><p class="label">Saving per month</p><p class="value num">${money(totalMonthly)}</p><p class="note">${pct(totalMonthly, monthIncome(CURRENT), 1)} of November income</p></div>
    <div class="card kpi good"><p class="label">Next finish line</p><p class="value num" style="font-size:1.45rem">${(() => { const sorted = [...GOALS].sort((a, b) => monthsToFinish(a, state.goalMonthly[a.id] ?? a.monthly) - monthsToFinish(b, state.goalMonthly[b.id] ?? b.monthly)); return sorted[0].label; })()}</p><p class="note">${(() => { const g = [...GOALS].sort((a, b) => monthsToFinish(a, state.goalMonthly[a.id] ?? a.monthly) - monthsToFinish(b, state.goalMonthly[b.id] ?? b.monthly))[0]; return `${finishLabel(monthsToFinish(g, state.goalMonthly[g.id] ?? g.monthly))} at the current rate`; })()}</p></div>
  </div>

  <div class="grid grid-2" style="margin-top:1.1rem">${cards}</div>

  <div class="callout green" style="margin-top:1.1rem">
    <strong>The order matters.</strong> The household fills the emergency fund first (${money(GOALS[0].monthly)} of the ${money(GOALS.reduce((a, g) => a + g.monthly, 0))} monthly total), then the holiday with a fixed date, then the longer pots. Try moving $100 from the kitchen refit to the emergency fund and watch both finish dates shift.
  </div>`;
}

/* ---------------- Bills ---------------- */

export function renderBills() {
  const sorted = [...BILLS].sort((a, b) => a.day - b.day);
  const fixedOut = BILLS.filter((b) => b.amount > 0).reduce((a, b) => a + b.amount, 0);
  const incomeIn = BILLS.filter((b) => b.amount < 0).reduce((a, b) => a - b.amount, 0);
  const today = 26;
  const next7 = BILLS.filter((b) => {
    const d = b.day >= today ? b.day - today : b.day + 30 - today;
    return d >= 1 && d <= 7;
  }).sort((a, b) => (a.day >= today ? a.day : a.day + 30) - (b.day >= today ? b.day : b.day + 30));
  const next7Out = next7.filter((b) => b.amount > 0).reduce((a, b) => a + b.amount, 0);

  const rows = sorted.map((b) => {
    const c = catOf(b.category);
    const isIn = b.amount < 0;
    return `<tr class="${isIn ? 'income-row' : ''}"><td class="num">${b.day}${ordinal(b.day)}</td><td>${b.label}</td><td><span class="tag" style="background:${c.color}">${c.label}</span></td><td class="muted">${b.method}</td><td class="amount num">${isIn ? '+' : '−'}${money(Math.abs(b.amount), { cents: true })}</td></tr>`;
  }).join('');

  const byDay = new Map();
  for (const b of sorted) {
    if (!byDay.has(b.day)) byDay.set(b.day, []);
    byDay.get(b.day).push(b);
  }
  const strip = [...byDay.entries()].map(([day, items]) => `
    <div class="bill-day ${items.some((i) => i.amount < 0) ? 'income-day' : ''}">
      <p class="d">${day}${ordinal(day)}</p>
      ${items.map((i) => `<p class="b">${i.label}<span class="amt num">${i.amount < 0 ? '+' : '−'}${money(Math.abs(i.amount))}</span></p>`).join('')}
    </div>`).join('');

  return `
  ${hero('Regular payments', 'The month, pre-spent', 'Sixteen payments leave (or arrive) on fixed days. Knowing them in advance is what makes the rest of the budget honest: this money is spoken for before the month begins.')}

  <div class="grid grid-3" role="group" aria-label="Bill totals">
    <div class="card kpi"><p class="label">Fixed outgoings</p><p class="value num">${money(fixedOut, { cents: true })}</p><p class="note">${pct(fixedOut, monthIncome(CURRENT))} of monthly income, before any shopping</p></div>
    <div class="card kpi good"><p class="label">Salaries in</p><p class="value num">${money(incomeIn)}</p><p class="note">1st and 2nd of the month — the anchor everything hangs from</p></div>
    <div class="card kpi warn"><p class="label">Next 7 days</p><p class="value num">${money(next7Out, { cents: true })}</p><p class="note">${next7.length} payments from 27 November, incl. December’s mortgage on the 1st</p></div>
  </div>

  <section class="card" style="margin-top:1.1rem">
    <h2>The month at a glance</h2>
    <div class="bill-days">${strip}</div>
    <p class="small muted">Green tiles are paydays. The 25th is savings day: ${money(850)} leaves checking for the goal pots — see <a href="#/goals">savings goals</a>.</p>
  </section>

  <section class="card" style="margin-top:1.1rem">
    <h2>Every regular payment</h2>
    <div class="table-wrap"><table>
      <thead><tr><th>Day</th><th>Payment</th><th>Category</th><th>How</th><th class="amount">Amount</th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    <div class="callout">
      <strong>The squeeze is mid-month.</strong> Between the 8th and the 17th, ${money(BILLS.filter((b) => b.day >= 8 && b.day <= 17 && b.amount > 0).reduce((a, b) => a + b.amount, 0), { cents: true })} of fixed payments land — insurance, tax, utilities, car and health premiums. The household keeps a ${money(500)} buffer in checking for exactly this stretch.
    </div>
  </section>`;
}

/* ---------------- Trends ---------------- */

export function renderTrends(state) {
  const months = MONTHS.map((m) => ({
    label: m.label,
    income: monthIncome(m),
    spend: monthSpend(m),
    saved: monthIncome(m) - monthSpend(m),
  }));
  const totalIn = months.reduce((a, m) => a + m.income, 0);
  const totalOut = months.reduce((a, m) => a + m.spend, 0);
  const best = [...months].sort((a, b) => b.saved - a.saved)[0];
  const worst = [...months].sort((a, b) => a.saved - b.saved)[0];
  const avgSaved = (totalIn - totalOut) / months.length;

  const focusId = state.trendCategory ?? 'groceries';
  const focus = CAT[focusId];
  const focusPoints = MONTHS.map((m) => ({ label: m.label, value: m.spend[focusId] }));
  const focusAvg = focusPoints.reduce((a, p) => a + p.value, 0) / focusPoints.length;
  const focusHigh = [...focusPoints].sort((a, b) => b.value - a.value)[0];
  const focusLow = [...focusPoints].sort((a, b) => a.value - b.value)[0];

  const catCards = CATEGORIES.map((c) => {
    const pts = MONTHS.map((m) => ({ label: m.label, value: m.spend[c.id] }));
    const avg = pts.reduce((a, p) => a + p.value, 0) / pts.length;
    const now = pts[pts.length - 1].value;
    return `<section class="card" style="padding:.95rem 1.05rem">
      <div class="flex-between"><h3><span class="dot" style="background:${c.color};display:inline-block;margin-right:.4rem"></span>${c.label}</h3><span class="num" style="font-weight:700">${money(now)}</span></div>
      ${sparkline(pts, { color: c.color })}
      <p class="small muted">12-month average ${money(avg)} · November is ${now <= avg ? `${money(avg - now)} under` : `${money(now - avg)} over`} it. Budget line ${money(c.budget)}.</p>
    </section>`;
  }).join('');

  const catOptions = CATEGORIES.map((c) => `<option value="${c.id}" ${c.id === focusId ? 'selected' : ''}>${c.label}</option>`).join('');

  return `
  ${hero('December 2025 – November 2026', 'A year of keeping the books', 'Twelve months, two pay rises, one expensive July. The green bars are income, the gold bars spending, and the dashed red line is what stayed behind each month.')}

  <div class="grid grid-4" role="group" aria-label="Year totals">
    <div class="card kpi"><p class="label">Year’s income</p><p class="value num">${money(totalIn)}</p><p class="note">Including ${money(MONTHS.reduce((a, m) => a + m.income.extra, 0))} of extras (bonuses, refunds)</p></div>
    <div class="card kpi"><p class="label">Year’s spending</p><p class="value num">${money(totalOut)}</p><p class="note">Average ${money(totalOut / 12)} a month</p></div>
    <div class="card kpi good"><p class="label">Kept over the year</p><p class="value num">${money(totalIn - totalOut)}</p><p class="note">${pct(totalIn - totalOut, totalIn, 1)} of everything earned</p></div>
    <div class="card kpi"><p class="label">Average month</p><p class="value num">${money(avgSaved)}</p><p class="note">Best: ${best.label} (${money(best.saved)} kept) · hardest: ${worst.label} (${money(worst.saved)})</p></div>
  </div>

  <section class="card" style="margin-top:1.1rem">
    <h2>Income vs spending, month by month</h2>
    ${yearChart(months)}
    <div class="legend">
      <span><span class="sw" style="background:#2f5d50"></span>Income</span>
      <span><span class="sw" style="background:#c98a2d"></span>Spending</span>
      <span><span class="sw" style="background:#b03a3a"></span>Kept (dashed line)</span>
    </div>
    <p class="small muted">July is the spike: a holiday, the dog’s vet bill and summer childcare in the same month. December runs high every year — gifts and hosting — which is why the holiday fund exists. Ana’s pay rose in March and September; Marco’s in April and October.</p>
  </section>

  <div class="split" style="margin-top:1.1rem">
    <section class="card">
      <h2>One category, up close</h2>
      <div class="controls" style="margin-bottom:.6rem">
        <div class="field"><label for="trendCategory">Category</label><select id="trendCategory">${catOptions}</select></div>
      </div>
      ${sparkline(focusPoints, { width: 560, height: 150, color: focus.color })}
      <div class="flex-between small muted"><span>${focusPoints[0].label}</span><span>${focusPoints[focusPoints.length - 1].label}</span></div>
      <p style="margin-top:.6rem"><strong>${focus.label}</strong> averaged <strong class="num">${money(focusAvg)}</strong> a month. The dearest month was ${focusHigh.label} at ${money(focusHigh.value)}; the cheapest ${focusLow.label} at ${money(focusLow.value)}. ${focus.blurb}.</p>
      <div class="table-wrap"><table>
        <thead><tr><th>Month</th><th class="amount">${focus.label}</th><th class="amount">vs average</th></tr></thead>
        <tbody>${focusPoints.map((p) => `<tr><td>${p.label}</td><td class="amount num">${money(p.value)}</td><td class="amount num">${p.value >= focusAvg ? '+' : '−'}${money(Math.abs(p.value - focusAvg))}</td></tr>`).join('')}</tbody>
      </table></div>
    </section>
    <section class="card">
      <h2>What the year taught us</h2>
      <ul class="checklist">
        <li>Summer costs about ${money(months.slice(6, 9).reduce((a, m) => a + m.spend, 0) / 3 - totalOut / 12)} a month more than the yearly average — childcare and holidays. The budget now expects it.</li>
        <li class="warn">July kept only ${money(months[7].saved)}. One month like that is fine; two in a row would eat the buffer.</li>
        <li>Groceries never went below ${money(Math.min(...MONTHS.map((m) => m.spend.groceries)))} — the ${money(CAT.groceries.budget)} line is realistic, not hopeful.</li>
        <li>Every pay rise went half to savings: kept-per-month rose from about ${money(months[1].saved)} in January to ${money(months[11].saved)} in November.</li>
        <li>The “everything else” line absorbed a plumber, a car repair and three birthdays — ${money(MONTHS.reduce((a, m) => a + m.spend.other, 0))} across the year. Unplanned is still a plan.</li>
      </ul>
    </section>
  </div>

  <h2 style="margin:1.4rem 0 .8rem">Every category’s year</h2>
  <div class="grid grid-3">${catCards}</div>`;
}

/* ---------------- Planner ---------------- */

export function renderPlanner(state) {
  const income = monthIncome(CURRENT);
  const spendByCat = novemberSpendByCategory();
  const plan = state.plan;
  const newIncome = income * (1 + plan.incomePct / 100);
  const cuttable = ['groceries', 'dining', 'leisure', 'transport', 'other'];
  let newSpend = 0;
  const lines = CATEGORIES.map((c) => {
    const now = spendByCat[c.id];
    const cut = cuttable.includes(c.id) ? (plan.cuts[c.id] ?? 0) : 0;
    const after = now * (1 - cut / 100);
    newSpend += after;
    return { ...c, now, after, cut };
  });
  const keptNow = income - Object.values(spendByCat).reduce((a, v) => a + v, 0);
  const keptNew = newIncome - newSpend;
  const emergency = GOALS[0];
  const essentialsNow = spendByCat.housing + spendByCat.groceries + spendByCat.utilities + spendByCat.transport + spendByCat.health;
  const monthsCoverNow = emergency.saved / essentialsNow;
  const monthsToTarget = keptNew > 0 ? Math.ceil((emergency.target - emergency.saved) / keptNew) : Infinity;

  const sliders = cuttable.map((id) => {
    const c = CAT[id];
    const cut = plan.cuts[id] ?? 0;
    return `<div class="slider-row">
      <span class="s-label"><span class="dot" style="background:${c.color}"></span>${c.label}</span>
      <input type="range" min="0" max="40" step="1" value="${cut}" data-cut="${id}" aria-label="Cut ${c.label} by percent">
      <span class="s-val num">−${cut}%<span class="was">saves ${money(spendByCat[id] * cut / 100)}/mo</span></span>
    </div>`;
  }).join('');

  const table = lines.map((l) => `<tr><td><span class="dot" style="background:${l.color};display:inline-block;margin-right:.4rem"></span>${l.label}</td><td class="amount num">${money(l.now)}</td><td class="amount num">${money(l.after)}</td><td class="amount num">${l.cut ? `−${money(l.now - l.after)}` : '—'}</td></tr>`).join('');

  return `
  ${hero('What-if planner', 'Try the future on for size', 'What if income dipped 10%? What if dining out halved? Move the sliders and watch the month re-balance. The starting point is November as it actually stands; housing, utilities, health, children and pets are treated as fixed.')}

  <div class="split">
    <section class="card">
      <h2>The levers</h2>
      <div class="slider-row">
        <span class="s-label">Household income</span>
        <input type="range" min="-30" max="30" step="1" value="${plan.incomePct}" data-income aria-label="Income change percent">
        <span class="s-val num">${plan.incomePct >= 0 ? '+' : ''}${plan.incomePct}%<span class="was">${money(newIncome)}/mo</span></span>
      </div>
      ${sliders}
      <p style="margin-top:1rem"><button class="btn ghost" id="resetPlan">Back to November as-is</button></p>
      <p class="small muted">Cuts are capped at 40% — beyond that a “cut” is really a different life, not a tighter month.</p>
    </section>

    <section class="card">
      <h2>The result</h2>
      <div class="grid grid-2">
        <div><p class="label" style="font-family:'Avenir Next',sans-serif;font-size:.78rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--ink-soft)">Kept per month</p><p class="big-number num" style="color:${keptNew >= keptNow ? 'var(--green)' : 'var(--red)'}">${money(keptNew)}</p><p class="small muted">November actual: ${money(keptNow)} (${keptNew >= keptNow ? '+' : ''}${money(keptNew - keptNow)})</p></div>
        <div><p class="label" style="font-family:'Avenir Next',sans-serif;font-size:.78rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--ink-soft)">Over a year</p><p class="big-number num">${money(keptNew * 12)}</p><p class="small muted">Savings rate ${pct(keptNew, newIncome, 1)} of the new income</p></div>
      </div>
      <hr class="rule">
      <p>${keptNew > 0
        ? `If the whole surplus went to the emergency fund, it would reach its ${money(emergency.target)} target in <strong>${monthsToTarget} months</strong> (${finishLabel(monthsToTarget)}), up from ${monthsCoverNow.toFixed(1)} months of cover today to a full six.`
        : `At this setting the month does not balance — spending exceeds income by <strong>${money(-keptNew)}</strong>. The ${money(emergency.saved)} emergency fund would cover that gap for about ${Math.floor(emergency.saved / -keptNew)} months before it ran dry.`}</p>
      <div class="callout ${keptNew >= 0 ? 'green' : 'red'}">
        ${plan.incomePct < 0
          ? `A ${Math.abs(plan.incomePct)}% income drop with no cuts would leave ${money(income * (1 + plan.incomePct / 100) - Object.values(spendByCat).reduce((a, v) => a + v, 0))} a month. The cuts above are what buy the difference back.`
          : `Small cuts compound: every $100 a month kept is $1,200 a year — roughly a third of the summer holiday, funded without noticing.`}
      </div>
    </section>
  </div>

  <section class="card" style="margin-top:1.1rem">
    <h2>Category by category</h2>
    <div class="table-wrap"><table>
      <thead><tr><th>Category</th><th class="amount">November actual</th><th class="amount">In this plan</th><th class="amount">Difference</th></tr></thead>
      <tbody>${table}</tbody>
      <tfoot><tr><th>Total spending</th><th class="amount num">${money(Object.values(spendByCat).reduce((a, v) => a + v, 0))}</th><th class="amount num">${money(newSpend)}</th><th class="amount num">${money(newSpend - Object.values(spendByCat).reduce((a, v) => a + v, 0))}</th></tr></tfoot>
    </table></div>
    <p class="small muted">Fixed categories (housing, utilities, health, children, pets) do not move in this planner. To change those, the <a href="#/budgets">budgets page</a> has a slider for every line.</p>
  </section>`;
}
