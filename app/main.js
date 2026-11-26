// HomeBudget router and interactions. Hash routes, all client-side:
//
//   #/                  dashboard: KPIs, category chart, 50/30/20, history
//   #/planner           add / edit / delete items per Needs-Wants-Savings group
//   #/transactions      full item list with filters, income editing, export
//   #/goals             savings goals with progress and contributions
//   #/guide             the 50/30/20 method, worked on this household's numbers
//
// State lives in localStorage under 'homebudget-v1'; the example data from
// data.js is the starting point and the Reset button restores it.
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { INCOME, EXPENSES, HISTORY, GOALS } from './data.js';
import { summarize, byCategory, fmtMoney } from './calc.js';
import { drawCategoryBars, drawHistoryBars } from './charts.js';
import {
  dashboardPage, plannerPage, transactionsPage, goalsPage, guidePage,
  missingPage,
} from './views.js';

const KEY = 'homebudget-v1';
const app = document.getElementById('app');

function freshState() {
  return {
    income: INCOME.map((x) => ({ ...x })),
    expenses: EXPENSES.map((x) => ({ ...x })),
    goals: GOALS.map((x) => ({ ...x })),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.income) || !Array.isArray(parsed.expenses) || !Array.isArray(parsed.goals)) {
      return freshState();
    }
    return parsed;
  } catch {
    return freshState();
  }
}

let state = loadState();
let txFilter = 'all';

function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
}

function summary() {
  return summarize(state.income, state.expenses);
}

function setActiveNav(name) {
  document.querySelectorAll('.nav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === name);
  });
}

function newId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

function editAmount(current, label) {
  const raw = window.prompt(`New monthly amount for “${label}” ($)`, String(current));
  if (raw === null) return null;
  const value = Number(raw);
  if (!Number.isFinite(value) || value <= 0 || value > 1000000) {
    window.alert('Enter an amount between $1 and $1,000,000.');
    return null;
  }
  return Math.round(value);
}

function wireCommon() {
  app.querySelectorAll('[data-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.expenses = state.expenses.filter((e) => e.id !== btn.dataset.del);
      save();
      render();
    });
  });
  app.querySelectorAll('[data-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = state.expenses.find((e) => e.id === btn.dataset.edit);
      if (!item) return;
      const value = editAmount(item.amount, item.label);
      if (value !== null) {
        item.amount = value;
        save();
        render();
      }
    });
  });
  app.querySelectorAll('[data-del-inc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.income = state.income.filter((s) => s.id !== btn.dataset.delInc);
      save();
      render();
    });
  });
  app.querySelectorAll('[data-edit-inc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = state.income.find((s) => s.id === btn.dataset.editInc);
      if (!item) return;
      const value = editAmount(item.amount, item.label);
      if (value !== null) {
        item.amount = value;
        save();
        render();
      }
    });
  });
}

function renderDashboard() {
  document.title = 'HomeBudget — Household Budget Planner';
  setActiveNav('home');
  const s = summary();
  app.innerHTML = dashboardPage(s, state.income, state.expenses, HISTORY);
  drawCategoryBars(document.getElementById('cat-chart'), byCategory(state.expenses));
  drawHistoryBars(document.getElementById('hist-chart'), HISTORY);
}

function renderPlanner() {
  document.title = 'Budget Planner | HomeBudget';
  setActiveNav('planner');
  app.innerHTML = plannerPage(summary(), state.expenses);
  wireCommon();
  app.querySelectorAll('[data-add-group]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const amount = Math.round(Number(data.get('amount')));
      if (!Number.isFinite(amount) || amount <= 0) return;
      state.expenses.push({
        id: newId('exp'),
        label: String(data.get('label')).trim(),
        category: String(data.get('category')).trim() || 'Other',
        group: form.dataset.addGroup,
        amount,
      });
      save();
      render();
    });
  });
}

function renderTransactions() {
  document.title = 'Transactions | HomeBudget';
  setActiveNav('transactions');
  app.innerHTML = transactionsPage(summary(), state.income, state.expenses, txFilter);
  wireCommon();
  app.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      txFilter = btn.dataset.filter;
      render();
    });
  });
  const incForm = app.querySelector('[data-add-income]');
  if (incForm) {
    incForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(incForm);
      const amount = Math.round(Number(data.get('amount')));
      if (!Number.isFinite(amount) || amount <= 0) return;
      state.income.push({ id: newId('inc'), label: String(data.get('label')).trim(), amount });
      save();
      render();
    });
  }
  const exportBtn = document.getElementById('export-json');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify({ ...state, exportedAt: new Date().toISOString() }, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'homebudget.json';
      a.click();
      URL.revokeObjectURL(a.href);
    });
  }
  const copyBtn = document.getElementById('export-summary');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const s = summary();
      const text = `HomeBudget — November 2026: income ${fmtMoney(s.totalIncome)}, spending ${fmtMoney(s.totalExpenses)} (needs ${fmtMoney(s.needs)}, wants ${fmtMoney(s.wants)}, savings ${fmtMoney(s.savings)}), ${fmtMoney(s.remaining)} left over.`;
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = 'Copied ✓';
      } catch {
        window.prompt('Copy your summary:', text);
      }
    });
  }
  const resetBtn = document.getElementById('reset-data');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (window.confirm('Reset everything to the example household data?')) {
        state = freshState();
        save();
        render();
      }
    });
  }
}

function renderGoals() {
  document.title = 'Savings Goals | HomeBudget';
  setActiveNav('goals');
  app.innerHTML = goalsPage(state.goals);
  app.querySelectorAll('[data-goal]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const goal = state.goals.find((g) => g.id === form.dataset.goal);
      if (!goal) return;
      const amount = Math.round(Number(new FormData(form).get('amount')));
      if (!Number.isFinite(amount) || amount <= 0) return;
      goal.saved += amount;
      save();
      render();
    });
  });
  const addGoal = app.querySelector('[data-add-goal]');
  if (addGoal) {
    addGoal.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(addGoal);
      const target = Math.round(Number(data.get('target')));
      const saved = Math.round(Number(data.get('saved') || 0));
      if (!Number.isFinite(target) || target <= 0) return;
      state.goals.push({
        id: newId('goal'),
        label: String(data.get('label')).trim(),
        target,
        saved: Number.isFinite(saved) && saved > 0 ? saved : 0,
      });
      save();
      render();
    });
  }
}

function render() {
  window.__shotReady = false;
  const [path] = location.hash.replace(/^#/, '').split('?');
  if (path === '/' || path === '') renderDashboard();
  else if (path === '/planner') renderPlanner();
  else if (path === '/transactions') renderTransactions();
  else if (path === '/goals') renderGoals();
  else if (path === '/guide') {
    document.title = 'Budget Guide | HomeBudget';
    setActiveNav('guide');
    app.innerHTML = guidePage(summary());
  } else {
    document.title = 'Not found | HomeBudget';
    app.innerHTML = missingPage();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
