// Router and wiring. Hash routes keep every page reachable by a link and
// working from a plain file open; state lives here and is handed to the views.

import {
  renderOverview, renderBudgets, renderTransactions,
  renderGoals, renderBills, renderTrends, renderPlanner,
} from './views.js';

const app = document.getElementById('app');

const state = {
  budgets: {},        // category id -> overridden monthly budget
  txQuery: '',
  txCategory: 'all',
  txSort: 'date-desc',
  goalMonthly: {},    // goal id -> overridden monthly amount
  trendCategory: 'groceries',
  plan: { incomePct: 0, cuts: {} },
};

const ROUTES = {
  '/': { nav: 'overview', title: 'Overview', render: () => renderOverview() },
  '/budgets': { nav: 'budgets', title: 'Budgets', render: () => renderBudgets(state) },
  '/transactions': { nav: 'transactions', title: 'Transactions', render: () => renderTransactions(state) },
  '/goals': { nav: 'goals', title: 'Savings goals', render: () => renderGoals(state) },
  '/bills': { nav: 'bills', title: 'Bills', render: () => renderBills() },
  '/trends': { nav: 'trends', title: 'Year in review', render: () => renderTrends(state) },
  '/planner': { nav: 'planner', title: 'What-if planner', render: () => renderPlanner(state) },
};

function currentPath() {
  const raw = location.hash.replace(/^#/, '');
  return ROUTES[raw] ? raw : '/';
}

function render({ keepFocus = null } = {}) {
  const path = currentPath();
  const route = ROUTES[path];
  document.title = `${route.title} · The Household Ledger`;
  app.innerHTML = route.render();
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === route.nav);
  });
  wire(path);
  if (keepFocus) {
    const el = document.getElementById(keepFocus);
    if (el) {
      el.focus();
      if (el.setSelectionRange && typeof el.value === 'string') {
        el.setSelectionRange(el.value.length, el.value.length);
      }
    }
  }
}

function wire(path) {
  if (path === '/budgets') {
    app.querySelectorAll('[data-budget]').forEach((input) => {
      input.addEventListener('input', () => {
        state.budgets[input.dataset.budget] = Number(input.value);
        render();
        const again = app.querySelector(`[data-budget="${input.dataset.budget}"]`);
        if (again) again.focus();
      });
    });
    const reset = document.getElementById('resetBudgets');
    if (reset) reset.addEventListener('click', () => { state.budgets = {}; render(); });
  }

  if (path === '/transactions') {
    const search = document.getElementById('txSearch');
    search.addEventListener('input', () => {
      state.txQuery = search.value;
      render({ keepFocus: 'txSearch' });
    });
    document.getElementById('txCategory').addEventListener('change', (e) => {
      state.txCategory = e.target.value;
      render();
    });
    document.getElementById('txSort').addEventListener('change', (e) => {
      state.txSort = e.target.value;
      render();
    });
    document.getElementById('txClear').addEventListener('click', () => {
      state.txQuery = ''; state.txCategory = 'all'; state.txSort = 'date-desc';
      render();
    });
  }

  if (path === '/goals') {
    app.querySelectorAll('[data-goal]').forEach((input) => {
      input.addEventListener('change', () => {
        const v = Math.max(0, Number(input.value) || 0);
        state.goalMonthly[input.dataset.goal] = v;
        render();
      });
    });
  }

  if (path === '/trends') {
    document.getElementById('trendCategory').addEventListener('change', (e) => {
      state.trendCategory = e.target.value;
      render();
    });
  }

  if (path === '/planner') {
    const income = app.querySelector('[data-income]');
    income.addEventListener('input', () => {
      state.plan.incomePct = Number(income.value);
      render();
      const again = app.querySelector('[data-income]');
      if (again) again.focus();
    });
    app.querySelectorAll('[data-cut]').forEach((input) => {
      input.addEventListener('input', () => {
        state.plan.cuts[input.dataset.cut] = Number(input.value);
        render();
        const again = app.querySelector(`[data-cut="${input.dataset.cut}"]`);
        if (again) again.focus();
      });
    });
    document.getElementById('resetPlan').addEventListener('click', () => {
      state.plan = { incomePct: 0, cuts: {} };
      render();
    });
  }
}

window.addEventListener('hashchange', () => {
  render();
  window.scrollTo({ top: 0 });
});

render();
