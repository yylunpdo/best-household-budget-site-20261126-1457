// HomeBudget arithmetic. Pure functions over plain data — no DOM, no
// storage — so Node can import this file and test every number directly.
// All money is whole dollars; percentages are rounded to one decimal.

export function sum(items) {
  return items.reduce((total, item) => total + item.amount, 0);
}

export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 1000) / 10;
}

// Full monthly summary from the income and expense lists.
export function summarize(income, expenses) {
  const totalIncome = sum(income);
  const byGroup = { needs: 0, wants: 0, savings: 0 };
  for (const item of expenses) {
    if (byGroup[item.group] !== undefined) byGroup[item.group] += item.amount;
  }
  const totalExpenses = byGroup.needs + byGroup.wants + byGroup.savings;
  const remaining = totalIncome - totalExpenses;
  return {
    totalIncome,
    totalExpenses,
    remaining,
    needs: byGroup.needs,
    wants: byGroup.wants,
    savings: byGroup.savings,
    needsPct: pct(byGroup.needs, totalIncome),
    wantsPct: pct(byGroup.wants, totalIncome),
    savingsPct: pct(byGroup.savings, totalIncome),
    remainingPct: pct(remaining, totalIncome),
    // The 50/30/20 rule: needs at most 50%, wants at most 30%,
    // savings at least 20% of income.
    rule: {
      needsOk: totalIncome === 0 || byGroup.needs <= totalIncome * 0.5,
      wantsOk: totalIncome === 0 || byGroup.wants <= totalIncome * 0.3,
      savingsOk: totalIncome === 0 || byGroup.savings >= totalIncome * 0.2,
    },
  };
}

// Totals per spending category, biggest first (drives the bar chart).
export function byCategory(expenses) {
  const map = new Map();
  for (const item of expenses) {
    map.set(item.category, (map.get(item.category) || 0) + item.amount);
  }
  return [...map.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

// Savings rate over the monthly history (saved = income - expenses).
export function historyWithSaved(history) {
  return history.map((row) => ({ ...row, saved: row.income - row.expenses }));
}

export function goalProgress(goal) {
  if (!goal.target) return 0;
  return Math.round((goal.saved / goal.target) * 1000) / 10;
}

// How the unallocated remainder could be split: half to the savings goal
// furthest from its target share, half kept as a buffer. Returns whole
// dollars that add up exactly to `remaining`.
export function suggestSplit(remaining) {
  if (remaining <= 0) return { toSavings: 0, toBuffer: 0 };
  const toSavings = Math.floor(remaining / 2);
  return { toSavings, toBuffer: remaining - toSavings };
}

export function fmtMoney(n) {
  const sign = n < 0 ? '-' : '';
  return `${sign}$${Math.abs(n).toLocaleString('en-US')}`;
}

export function fmtPct(n) {
  return `${n.toFixed(1)}%`;
}
