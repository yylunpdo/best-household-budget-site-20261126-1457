// HomeBudget page templates. Pure string builders: each takes the computed
// summary (from calc.js) and the current data and returns HTML. Event
// wiring lives in main.js, never here.

import { fmtMoney, fmtPct, goalProgress, byCategory, historyWithSaved } from './calc.js';
import { GROUPS } from './data.js';

export function escape(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function kpi(label, value, sub, id) {
  return `<div class="kpi"><div class="kpi-label">${label}</div>
    <div class="kpi-value" id="${id}">${value}</div><div class="kpi-sub">${sub}</div></div>`;
}

function ruleBar(label, actualPct, targetPct, ok, note) {
  const width = Math.min(100, actualPct);
  return `<div class="rule">
    <div class="rule-head"><span>${label}</span>
    <span><strong>${fmtPct(actualPct)}</strong> of income · target ${note}</span></div>
    <div class="bar"><div class="bar-fill ${ok ? 'ok' : 'over'}" style="width:${width}%"></div>
    <div class="bar-target" style="left:${targetPct}%"></div></div>
    <div class="rule-verdict ${ok ? 'ok' : 'over'}">${ok ? '✓ On track' : '⚠ Over target'}</div>
  </div>`;
}

export function dashboardPage(summary, income, expenses, history) {
  const cats = byCategory(expenses);
  const months = historyWithSaved(history);
  const avgSaved = Math.round(months.reduce((t, m) => t + m.saved, 0) / months.length);
  return `
  <section class="hero">
    <h1>Your household budget, at a glance</h1>
    <p class="lede">November 2026 · ${fmtMoney(summary.totalIncome)} coming in, ${fmtMoney(summary.totalExpenses)} going out — <strong>${fmtMoney(summary.remaining)} left over</strong> to assign.</p>
  </section>
  <section class="kpis">
    ${kpi('Monthly income', fmtMoney(summary.totalIncome), `${income.length} sources`, 'kpi-income')}
    ${kpi('Monthly spending', fmtMoney(summary.totalExpenses), `${expenses.length} planned items`, 'kpi-expenses')}
    ${kpi('Left over', fmtMoney(summary.remaining), `${fmtPct(summary.remainingPct)} of income unassigned`, 'kpi-remaining')}
    ${kpi('Savings rate', fmtPct(summary.savingsPct), `avg saved ${fmtMoney(avgSaved)}/mo over 6 months`, 'kpi-savings')}
  </section>
  <section class="grid2">
    <div class="card">
      <h2>Spending by category</h2>
      <canvas id="cat-chart" width="560" height="${Math.max(120, cats.length * 36 + 8)}" aria-label="Bar chart of spending by category"></canvas>
      <p class="hint">Housing is the biggest bucket at ${fmtMoney(cats[0].amount)} — rent plus maintenance.</p>
    </div>
    <div class="card">
      <h2>The 50/30/20 rule</h2>
      ${ruleBar('Needs', summary.needsPct, 50, summary.rule.needsOk, '≤ 50%')}
      ${ruleBar('Wants', summary.wantsPct, 30, summary.rule.wantsOk, '≤ 30%')}
      ${ruleBar('Savings & debt', summary.savingsPct, 20, summary.rule.savingsOk, '≥ 20%')}
      <p class="hint">Needs ${fmtMoney(summary.needs)} · Wants ${fmtMoney(summary.wants)} · Savings ${fmtMoney(summary.savings)}. This household beats the rule on all three.</p>
      <p><a class="btn" href="#/planner">Open the planner →</a></p>
    </div>
  </section>
  <section class="card">
    <h2>Last 6 months</h2>
    <canvas id="hist-chart" width="1100" height="220" aria-label="Monthly income versus expenses, last six months"></canvas>
    <p class="hint">Saved every month: ${months.map((m) => `${m.month.replace(' 2026', '')} ${fmtMoney(m.saved)}`).join(' · ')}.</p>
  </section>`;
}

function groupSection(summary, expenses, groupKey) {
  const g = GROUPS[groupKey];
  const items = expenses.filter((e) => e.group === groupKey);
  const total = items.reduce((t, e) => t + e.amount, 0);
  const rows = items.map((e) => `
    <tr><td>${escape(e.label)}</td><td>${escape(e.category)}</td>
    <td class="num">${fmtMoney(e.amount)}</td>
    <td class="num"><button class="mini" data-edit="${e.id}">Edit</button>
    <button class="mini danger" data-del="${e.id}">Delete</button></td></tr>`).join('');
  return `<div class="card">
    <h2>${g.label} — <span id="total-${groupKey}">${fmtMoney(total)}</span></h2>
    <p class="hint">${g.blurb}</p>
    <table class="tbl"><thead><tr><th>Item</th><th>Category</th><th class="num">Amount / mo</th><th></th></tr></thead>
    <tbody>${rows}</tbody></table>
    <form class="addform" data-add-group="${groupKey}">
      <input name="label" required maxlength="60" placeholder="New ${g.label.toLowerCase()} item" aria-label="Item name">
      <input name="category" required maxlength="30" placeholder="Category" aria-label="Category">
      <input name="amount" required type="number" min="1" max="100000" step="1" placeholder="$ / month" aria-label="Amount per month">
      <button class="btn small" type="submit">Add item</button>
    </form></div>`;
}

export function plannerPage(summary, expenses) {
  const split = summary.remaining > 0
    ? `Put ${fmtMoney(Math.floor(summary.remaining / 2))} toward savings and keep ${fmtMoney(summary.remaining - Math.floor(summary.remaining / 2))} as a buffer.`
    : 'Nothing left unassigned — every dollar has a job.';
  return `
  <h1>Budget planner</h1>
  <p class="lede">Income <strong id="plan-income">${fmtMoney(summary.totalIncome)}</strong> · planned out <strong id="plan-expenses">${fmtMoney(summary.totalExpenses)}</strong> · <strong id="plan-remaining">${fmtMoney(summary.remaining)}</strong> left to assign.</p>
  <div class="card tip"><strong>Suggestion:</strong> ${split} <a href="#/goals">See your savings goals →</a></div>
  <section class="grid1">
    ${groupSection(summary, expenses, 'needs')}
    ${groupSection(summary, expenses, 'wants')}
    ${groupSection(summary, expenses, 'savings')}
  </section>
  <div class="card">
    <h2>Income sources</h2>
    <p class="hint">Edit income on the Transactions page — the planner totals update everywhere at once.</p>
    <p><a class="btn" href="#/transactions">Edit income &amp; transactions →</a></p>
  </div>`;
}

export function transactionsPage(summary, income, expenses, filter) {
  const groups = ['all', 'needs', 'wants', 'savings'];
  const shown = filter === 'all' ? expenses : expenses.filter((e) => e.group === filter);
  const rows = shown.map((e) => `
    <tr><td>${escape(e.label)}</td><td>${escape(e.category)}</td><td>${GROUPS[e.group].label}</td>
    <td class="num">${fmtMoney(e.amount)}</td>
    <td class="num"><button class="mini" data-edit="${e.id}">Edit</button>
    <button class="mini danger" data-del="${e.id}">Delete</button></td></tr>`).join('');
  const incRows = income.map((s) => `
    <tr><td>${escape(s.label)}</td><td>Income</td><td>—</td>
    <td class="num">${fmtMoney(s.amount)}</td>
    <td class="num"><button class="mini" data-edit-inc="${s.id}">Edit</button>
    <button class="mini danger" data-del-inc="${s.id}">Delete</button></td></tr>`).join('');
  const tabs = groups.map((g) => `<button class="tab ${filter === g ? 'active' : ''}" data-filter="${g}">${g === 'all' ? 'All' : GROUPS[g].label}</button>`).join('');
  return `
  <h1>Transactions</h1>
  <p class="lede">Every planned item for November 2026. Add, edit or delete — totals on every page update instantly and are saved on this device.</p>
  <div class="tabs" role="tablist">${tabs}</div>
  <div class="card">
    <table class="tbl"><thead><tr><th>Item</th><th>Category</th><th>Group</th><th class="num">Amount / mo</th><th></th></tr></thead>
    <tbody id="tx-rows">${rows}</tbody></table>
    <p class="hint" id="tx-total">Showing ${shown.length} of ${expenses.length} expense items · ${fmtMoney(summary.totalExpenses)} planned out.</p>
  </div>
  <div class="card">
    <h2>Income</h2>
    <table class="tbl"><thead><tr><th>Source</th><th>Category</th><th>Group</th><th class="num">Amount / mo</th><th></th></tr></thead>
    <tbody>${incRows}</tbody></table>
    <form class="addform" data-add-income="1">
      <input name="label" required maxlength="60" placeholder="New income source" aria-label="Income source">
      <input name="amount" required type="number" min="1" max="1000000" step="1" placeholder="$ / month" aria-label="Amount per month">
      <button class="btn small" type="submit">Add income</button>
    </form>
  </div>
  <div class="card rowbtns">
    <button class="btn" id="export-json">Download budget as JSON</button>
    <button class="btn" id="export-summary">Copy summary text</button>
    <button class="btn danger" id="reset-data">Reset to example data</button>
  </div>`;
}

export function goalsPage(goals) {
  const cards = goals.map((g) => {
    const p = goalProgress(g);
    return `<div class="card goal">
      <h2>${escape(g.label)}</h2>
      <div class="goal-nums"><strong>${fmtMoney(g.saved)}</strong> saved of ${fmtMoney(g.target)} · ${fmtPct(p)}</div>
      <div class="bar big"><div class="bar-fill ok" style="width:${Math.min(100, p)}%"></div></div>
      <p class="hint">${fmtMoney(g.target - g.saved)} to go.${g.target - g.saved <= 0 ? ' Goal reached! 🎉' : ''}</p>
      <form class="addform" data-goal="${g.id}">
        <input name="amount" required type="number" min="1" max="1000000" step="1" placeholder="$ to add" aria-label="Amount to add to goal">
        <button class="btn small" type="submit">Add to goal</button>
      </form></div>`;
  }).join('');
  const totalSaved = goals.reduce((t, g) => t + g.saved, 0);
  const totalTarget = goals.reduce((t, g) => t + g.target, 0);
  return `
  <h1>Savings goals</h1>
  <p class="lede">${fmtMoney(totalSaved)} saved toward ${fmtMoney(totalTarget)} of goals — ${fmtPct(totalSaved / totalTarget * 100)} of the way there, across ${goals.length} goals.</p>
  <section class="grid2">${cards}</section>
  <div class="card">
    <h2>Add a goal</h2>
    <form class="addform" data-add-goal="1">
      <input name="label" required maxlength="60" placeholder="Goal name, e.g. New laptop" aria-label="Goal name">
      <input name="target" required type="number" min="1" max="10000000" step="1" placeholder="Target $" aria-label="Target amount">
      <input name="saved" type="number" min="0" max="10000000" step="1" placeholder="Already saved $ (optional)" aria-label="Already saved">
      <button class="btn small" type="submit">Add goal</button>
    </form>
  </div>`;
}

export function guidePage(summary) {
  return `
  <h1>How to run a household budget</h1>
  <p class="lede">A budget is a plan you make before the month starts — not a report of where the money went. This page explains the method behind this site, using this household's own numbers.</p>
  <section class="grid2">
    <div class="card"><h2>1 · Start with income</h2>
      <p>List every source, after tax, for the month. This household: ${fmtMoney(summary.totalIncome)} — two salaries and freelance work. If income varies, budget on the lowest recent month, not the best one.</p></div>
    <div class="card"><h2>2 · Needs first — 50%</h2>
      <p>Rent, groceries, utilities, transport, insurance. Here: ${fmtMoney(summary.needs)} (${fmtPct(summary.needsPct)} of income). If needs pass 50%, the fix is usually housing or transport, not coffee.</p></div>
    <div class="card"><h2>3 · Wants — 30%</h2>
      <p>Dining out, streaming, travel, clothes. Here: ${fmtMoney(summary.wants)} (${fmtPct(summary.wantsPct)} of income) — well under the 30% cap, which is what funds the savings below.</p></div>
    <div class="card"><h2>4 · Savings &amp; debt — 20%</h2>
      <p>Emergency fund, retirement, extra loan payments. Here: ${fmtMoney(summary.savings)} (${fmtPct(summary.savingsPct)} of income). Pay yourself first: move it on payday, before spending starts.</p></div>
  </section>
  <div class="card"><h2>What to do with money left over</h2>
    <p>This month ${fmtMoney(summary.remaining)} (${fmtPct(summary.remainingPct)} of income) is unassigned. Give every dollar a job before the month starts: half to the furthest-behind savings goal, half kept as a buffer for the surprise bill that always comes.</p>
    <h2>Three habits that make it stick</h2>
    <ul class="tips">
      <li><strong>Weekly 10-minute check-in:</strong> compare planned vs actual every Sunday; adjust next week, not next month.</li>
      <li><strong>One account per job:</strong> bills, spending and savings in separate accounts, so a balance always means what it says.</li>
      <li><strong>Review the big three yearly:</strong> housing, transport and food are where a household budget is won or lost.</li>
    </ul>
    <h2>About the numbers here</h2>
    <p>All figures are example data for a fictional four-person household, stored only in your browser (localStorage). Nothing is sent anywhere. Use the Transactions page to replace them with your own — the dashboard, planner and guide all recompute from the same numbers.</p>
  </div>`;
}

export function missingPage() {
  return `<h1>Page not found</h1><p class="lede">That section does not exist. <a href="#/">Back to the dashboard →</a></p>`;
}
