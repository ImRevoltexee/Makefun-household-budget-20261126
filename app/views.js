// views.js — one render function per page of the budget site.

import {
  CATEGORIES, state, money, totalIncome, spentByCategory, totalSpent,
  totalBudgeted, groupTotals, categoryName, categoryColor,
} from './data.js';
import { donutChart, budgetBars, stackedGuideBar } from './charts.js';

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

function prettyDate(iso) {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function renderDashboard() {
  const income = totalIncome();
  const spent = totalSpent();
  const budgeted = totalBudgeted();
  const spentMap = spentByCategory();
  const left = budgeted - spent;
  const saved = spentMap.saving || 0;
  const savingsRate = income > 0 ? (saved / income) * 100 : 0;
  const slices = CATEGORIES.map((c) => ({ label: c.name, value: spentMap[c.id], color: c.color }));
  const legend = CATEGORIES
    .filter((c) => spentMap[c.id] > 0)
    .sort((a, b) => spentMap[b.id] - spentMap[a.id])
    .map((c) => `<li><span><span class="swatch" style="background:${c.color}"></span>${c.name}</span><span>${money(spentMap[c.id])}</span></li>`)
    .join('');
  const rows = CATEGORIES.map((c) => ({
    label: c.name, spent: spentMap[c.id], budget: state.budgets[c.id] || 0, color: c.color,
  }));
  const incomeRows = state.income
    .map((row) => `<li><span>${escapeHtml(row.label)}</span><span>${money(row.amount)}</span></li>`)
    .join('');
  return `
  <h1>November at a glance</h1>
  <p class="lede">One month of the Hartley household: two salaries and a market stall coming in, sixteen payments going out, and three savings pots quietly filling.</p>
  <section class="cards">
    <div class="card"><p class="card-label">Income this month</p><p class="card-figure">${money(income)}</p><p class="card-note">From ${state.income.length} sources, listed below.</p></div>
    <div class="card"><p class="card-label">Spent so far</p><p class="card-figure">${money(spent)}</p><p class="card-note">${state.transactions.length} transactions recorded.</p></div>
    <div class="card"><p class="card-label">Left to spend</p><p class="card-figure">${money(left)}</p><p class="card-note">Against a total budget of ${money(budgeted)}.</p></div>
    <div class="card"><p class="card-label">Savings rate</p><p class="card-figure">${savingsRate.toFixed(1)}%</p><p class="card-note">${money(saved)} moved to savings pots.</p></div>
  </section>
  <div class="two-col">
    <section class="panel">
      <h2>Where the money went</h2>
      <div class="donut-wrap">${donutChart(slices, money(spent))}<ul class="legend">${legend}</ul></div>
    </section>
    <section class="panel">
      <h2>Money in</h2>
      <ul class="legend">${incomeRows}<li><span><b>Total income</b></span><span><b>${money(income)}</b></span></li></ul>
      <p class="chart-note">Spending is ${((spent / income) * 100).toFixed(0)}% of income with nine days of November left. The budget planner shows which categories are tight.</p>
      <p><a href="#/budget">Open the budget planner</a> · <a href="#/transactions">See every transaction</a></p>
    </section>
  </div>
  <section class="panel">
    <h2>Spent against budget, by category</h2>
    ${budgetBars(rows)}
  </section>`;
}

export function renderBudget() {
  const spentMap = spentByCategory();
  const income = totalIncome();
  const groups = groupTotals();
  const guide = [
    { key: 'needs', label: 'Needs', target: 50, color: '#2e6f5e' },
    { key: 'wants', label: 'Wants', target: 30, color: '#e0a458' },
    { key: 'saving', label: 'Saving', target: 20, color: '#1d3557' },
  ];
  const parts = guide.map((g) => ({
    label: g.label, pct: income > 0 ? (groups[g.key] / income) * 100 : 0, color: g.color,
  }));
  const guideLegend = guide.map((g, i) =>
    `<span><b>${g.label}</b> ${parts[i].pct.toFixed(1)}% of income (guide ${g.target}%)</span>`).join('');
  const rows = CATEGORIES.map((c) => {
    const spent = spentMap[c.id];
    const budget = state.budgets[c.id] || 0;
    const pct = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0;
    const over = spent > budget;
    return `<div class="budget-row">
      <div><span class="cat-name">${c.name}</span><div class="spent-line">${money(spent)} spent</div></div>
      <div class="progress-cell"><div class="progress"><span style="width:${pct.toFixed(1)}%;background:${over ? '#c0392b' : c.color}"></span></div></div>
      <div class="spent-line">${money(budget - spent)} left</div>
      <div><label for="budget-${c.id}">Monthly budget ($)</label><input type="number" id="budget-${c.id}" data-budget="${c.id}" min="0" step="10" value="${budget}"></div>
    </div>`;
  }).join('');
  return `
  <h1>Budget planner</h1>
  <p class="lede">Set what each category may spend this month. Change any amount and the bars, the money-left figures and the dashboard all follow.</p>
  <section class="panel">
    <h2>The 50/30/20 guide</h2>
    <p class="chart-note">A common rule of thumb: about half of income on needs, a third on wants, a fifth saved. The ticks mark the 50% and 80% lines.</p>
    ${stackedGuideBar(parts)}
    <div class="guide-legend">${guideLegend}</div>
  </section>
  <section class="panel">
    <h2>Category budgets</h2>
    ${rows}
    <p class="chart-note">Total budgeted: <b id="budget-total">${money(totalBudgeted())}</b> against income of ${money(income)}.</p>
  </section>`;
}

export function renderTransactions() {
  const rows = [...state.transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((tx) => `<tr>
      <td>${prettyDate(tx.date)}</td>
      <td>${escapeHtml(tx.label)}</td>
      <td class="hide-phone"><span class="swatch" style="background:${categoryColor(tx.category)}"></span>${categoryName(tx.category)}</td>
      <td class="num">${money(tx.amount)}</td>
      <td><button type="button" class="danger" data-remove-tx="${tx.id}">Remove</button></td>
    </tr>`).join('');
  const options = CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
  return `
  <h1>Transactions</h1>
  <p class="lede">Every payment out of the household accounts this month, newest first. Add one and the dashboard totals and charts move with it.</p>
  <section class="panel">
    <h2>Add a transaction</h2>
    <form class="add-form" id="tx-form">
      <div><label for="tx-label">What was it?</label><input type="text" id="tx-label" required placeholder="e.g. Groceries — FreshMart"></div>
      <div><label for="tx-category">Category</label><select id="tx-category">${options}</select></div>
      <div><label for="tx-amount">Amount ($)</label><input type="number" id="tx-amount" min="0.01" step="0.01" required placeholder="42.50"></div>
      <div><label for="tx-date">Date</label><input type="date" id="tx-date" value="2026-11-23" required></div>
      <button type="submit">Add</button>
    </form>
  </section>
  <section class="panel">
    <h2>November payments — ${money(totalSpent())} in total</h2>
    <table>
      <thead><tr><th>Date</th><th>Description</th><th class="hide-phone">Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </section>`;
}

export function renderBills() {
  const today = '2026-11-23';
  const billRows = [...state.bills]
    .sort((a, b) => a.due.localeCompare(b.due))
    .map((bill) => {
      const status = bill.paid
        ? '<span class="paid">Paid</span>'
        : (bill.due <= '2026-11-30' ? '<span class="due-soon">Due soon</span>' : 'Scheduled');
      const action = bill.paid
        ? `<button type="button" class="quiet" data-unpay-bill="${bill.id}">Mark unpaid</button>`
        : `<button type="button" data-pay-bill="${bill.id}">Mark paid</button>`;
      return `<tr><td>${escapeHtml(bill.name)}</td><td>${prettyDate(bill.due)}${bill.due < today && !bill.paid ? ' (overdue)' : ''}</td><td class="num">${money(bill.amount)}</td><td>${status}</td><td>${action}</td></tr>`;
    }).join('');
  const unpaid = state.bills.filter((b) => !b.paid).reduce((sum, b) => sum + b.amount, 0);
  const goalCards = state.goals.map((goal) => {
    const pct = Math.min(100, (goal.saved / goal.target) * 100);
    return `<section class="panel">
      <div class="goal-head"><h2>${escapeHtml(goal.name)}</h2><span><b>${money(goal.saved)}</b> of ${money(goal.target)}</span></div>
      <div class="progress"><span style="width:${pct.toFixed(1)}%;background:#1d3557"></span></div>
      <p class="chart-note">${escapeHtml(goal.note)} — ${pct.toFixed(0)}% there, ${money(goal.target - goal.saved)} to go.</p>
      <form class="goal-add" data-goal-form="${goal.id}">
        <div><label for="goal-amount-${goal.id}">Add to this pot ($)</label><input type="number" id="goal-amount-${goal.id}" min="1" step="1" value="50"></div>
        <button type="submit">Add funds</button>
      </form>
    </section>`;
  }).join('');
  return `
  <h1>Bills &amp; goals</h1>
  <p class="lede">What still has to be paid before the month turns, and the three pots the household is saving towards. ${money(unpaid)} of bills are still outstanding.</p>
  <section class="panel">
    <h2>Upcoming bills</h2>
    <table>
      <thead><tr><th>Bill</th><th>Due</th><th class="num">Amount</th><th>Status</th><th></th></tr></thead>
      <tbody>${billRows}</tbody>
    </table>
  </section>
  ${goalCards}`;
}
