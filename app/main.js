// main.js — hash routing and the controls that change the figures.

import { state, money, totalBudgeted } from './data.js';
import { renderDashboard, renderBudget, renderTransactions, renderBills } from './views.js';

const ROUTES = {
  '': { name: 'dashboard', render: renderDashboard },
  'budget': { name: 'budget', render: renderBudget },
  'transactions': { name: 'transactions', render: renderTransactions },
  'bills': { name: 'bills', render: renderBills },
};

const view = document.getElementById('view');

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  return ROUTES[hash] || ROUTES[''];
}

function paint() {
  const route = currentRoute();
  view.innerHTML = route.render();
  document.querySelectorAll('[data-nav]').forEach((link) => {
    link.classList.toggle('active', link.dataset.nav === route.name);
  });
  wireControls();
  window.scrollTo(0, 0);
}

function wireBudgetInputs() {
  document.querySelectorAll('[data-budget]').forEach((input) => {
    input.addEventListener('change', () => {
      const value = Number(input.value);
      if (Number.isFinite(value) && value >= 0) {
        state.budgets[input.dataset.budget] = value;
      }
      paint();
    });
  });
}

function wireTransactionForm() {
  const form = document.getElementById('tx-form');
  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const label = document.getElementById('tx-label').value.trim();
      const category = document.getElementById('tx-category').value;
      const amount = Number(document.getElementById('tx-amount').value);
      const date = document.getElementById('tx-date').value;
      if (!label || !Number.isFinite(amount) || amount <= 0 || !date) return;
      state.transactions.push({ id: state.nextTxId++, date, label, category, amount });
      paint();
    });
  }
  document.querySelectorAll('[data-remove-tx]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = Number(button.dataset.removeTx);
      state.transactions = state.transactions.filter((tx) => tx.id !== id);
      paint();
    });
  });
}

function wireBillButtons() {
  document.querySelectorAll('[data-pay-bill]').forEach((button) => {
    button.addEventListener('click', () => {
      const bill = state.bills.find((b) => b.id === Number(button.dataset.payBill));
      if (bill) bill.paid = true;
      paint();
    });
  });
  document.querySelectorAll('[data-unpay-bill]').forEach((button) => {
    button.addEventListener('click', () => {
      const bill = state.bills.find((b) => b.id === Number(button.dataset.unpayBill));
      if (bill) bill.paid = false;
      paint();
    });
  });
}

function wireGoalForms() {
  document.querySelectorAll('[data-goal-form]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const goal = state.goals.find((g) => g.id === Number(form.dataset.goalForm));
      const input = form.querySelector('input[type="number"]');
      const amount = Number(input.value);
      if (goal && Number.isFinite(amount) && amount > 0) {
        goal.saved = Math.min(goal.target, goal.saved + amount);
      }
      paint();
    });
  });
}

function wireControls() {
  wireBudgetInputs();
  wireTransactionForm();
  wireBillButtons();
  wireGoalForms();
  const total = document.getElementById('budget-total');
  if (total) total.textContent = money(totalBudgeted());
}

window.addEventListener('hashchange', paint);
paint();
