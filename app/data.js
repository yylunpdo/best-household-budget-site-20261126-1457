// HomeBudget example data: one household, one month (November 2026).
// Every figure below is the source of truth; all totals, percentages and
// the 50/30/20 check on the site are computed from these arrays by calc.js,
// never typed in by hand, so the numbers on screen always add up.
//
// Income: 4200 + 1350 + 300 = 5850.
// Needs:   1450 + 620 + 210 + 180 + 165 + 120 + 150 = 2895  (49.5% of income)
// Wants:   240 + 65 + 55 + 110 + 200 + 90 + 85 = 845       (14.4% of income)
// Savings: 400 + 500 + 250 + 300 = 1450                    (24.8% of income)
// Spent:   2895 + 845 + 1450 = 5190. Left over: 5850 - 5190 = 660.

export const HOUSEHOLD = {
  name: 'The Rivera Household',
  members: 4,
  month: 'November 2026',
  currency: 'USD',
};

export const INCOME = [
  { id: 'inc-1', label: 'Salary — Alex (teacher)', amount: 4200 },
  { id: 'inc-2', label: 'Salary — Sam (nurse, part-time)', amount: 1350 },
  { id: 'inc-3', label: 'Freelance design work', amount: 300 },
];

// group is one of 'needs' | 'wants' | 'savings'. category is the display
// bucket inside the group; the bar chart on the dashboard groups by it.
export const EXPENSES = [
  { id: 'exp-1', label: 'Rent', category: 'Housing', group: 'needs', amount: 1450 },
  { id: 'exp-2', label: 'Groceries', category: 'Food', group: 'needs', amount: 620 },
  { id: 'exp-3', label: 'Electricity, water & gas', category: 'Utilities', group: 'needs', amount: 210 },
  { id: 'exp-4', label: 'Bus passes & fuel', category: 'Transport', group: 'needs', amount: 180 },
  { id: 'exp-5', label: 'Health insurance', category: 'Insurance', group: 'needs', amount: 165 },
  { id: 'exp-6', label: 'Phone & internet', category: 'Utilities', group: 'needs', amount: 120 },
  { id: 'exp-7', label: 'Home maintenance', category: 'Housing', group: 'needs', amount: 150 },
  { id: 'exp-8', label: 'Dining out', category: 'Food', group: 'wants', amount: 240 },
  { id: 'exp-9', label: 'Streaming & apps', category: 'Entertainment', group: 'wants', amount: 65 },
  { id: 'exp-10', label: 'Gym membership', category: 'Health', group: 'wants', amount: 55 },
  { id: 'exp-11', label: 'Clothing', category: 'Shopping', group: 'wants', amount: 110 },
  { id: 'exp-12', label: 'Travel fund', category: 'Travel', group: 'wants', amount: 200 },
  { id: 'exp-13', label: 'Hobbies & books', category: 'Entertainment', group: 'wants', amount: 90 },
  { id: 'exp-14', label: 'Gifts & celebrations', category: 'Shopping', group: 'wants', amount: 85 },
  { id: 'exp-15', label: 'Emergency fund', category: 'Savings', group: 'savings', amount: 400 },
  { id: 'exp-16', label: 'Retirement (401k)', category: 'Savings', group: 'savings', amount: 500 },
  { id: 'exp-17', label: "Kids' education fund", category: 'Savings', group: 'savings', amount: 250 },
  { id: 'exp-18', label: 'Extra loan payment', category: 'Savings', group: 'savings', amount: 300 },
];

// Six months of history. saved is always income - expenses:
// Jun 5700-5020=680, Jul 5850-5190=660, Aug 5850-5110=740,
// Sep 6100-5240=860, Oct 5850-5190=660, Nov 5950-5180=770.
export const HISTORY = [
  { month: 'Jun 2026', income: 5700, expenses: 5020 },
  { month: 'Jul 2026', income: 5850, expenses: 5190 },
  { month: 'Aug 2026', income: 5850, expenses: 5110 },
  { month: 'Sep 2026', income: 6100, expenses: 5240 },
  { month: 'Oct 2026', income: 5850, expenses: 5190 },
  { month: 'Nov 2026', income: 5950, expenses: 5180 },
];

// Savings goals. progress is saved / target, computed by calc.js:
// 4200/6000 = 70.0%, 1150/1800 = 63.9%, 2300/8000 = 28.8%, 5400/20000 = 27.0%.
export const GOALS = [
  { id: 'goal-1', label: 'Emergency fund (3 months)', target: 6000, saved: 4200 },
  { id: 'goal-2', label: 'Family vacation', target: 1800, saved: 1150 },
  { id: 'goal-3', label: 'New car', target: 8000, saved: 2300 },
  { id: 'goal-4', label: 'House deposit', target: 20000, saved: 5400 },
];

export const GROUPS = {
  needs: { label: 'Needs', targetPct: 50, blurb: 'Rent, food, bills, transport — the must-pays.' },
  wants: { label: 'Wants', targetPct: 30, blurb: 'Eating out, fun, travel — the nice-to-haves.' },
  savings: { label: 'Savings & debt', targetPct: 20, blurb: 'Emergency fund, retirement, extra loan payments.' },
};
