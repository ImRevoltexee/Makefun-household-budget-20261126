// data.js — the sample household month and the arithmetic over it.

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', group: 'needs', color: '#2e6f5e' },
  { id: 'groceries', name: 'Groceries', group: 'needs', color: '#7fb069' },
  { id: 'transport', name: 'Transport', group: 'needs', color: '#e0a458' },
  { id: 'utilities', name: 'Utilities', group: 'needs', color: '#5b8e7d' },
  { id: 'health', name: 'Health', group: 'needs', color: '#bc6c25' },
  { id: 'dining', name: 'Eating out', group: 'wants', color: '#d1495b' },
  { id: 'leisure', name: 'Leisure', group: 'wants', color: '#7d5ba6' },
  { id: 'kids', name: 'Kids & school', group: 'wants', color: '#4d96ff' },
  { id: 'saving', name: 'Saving', group: 'saving', color: '#1d3557' },
];

export const state = {
  income: [
    { label: 'Maya — salary', amount: 4200 },
    { label: 'Tom — salary', amount: 2850 },
    { label: 'Weekend market stall', amount: 320 },
  ],
  budgets: {
    housing: 1850, groceries: 720, transport: 340, utilities: 310,
    health: 180, dining: 260, leisure: 220, kids: 240, saving: 900,
  },
  transactions: [
    { id: 1, date: '2026-11-02', label: 'Rent — Maple Street flat', category: 'housing', amount: 1650 },
    { id: 2, date: '2026-11-03', label: 'Weekly shop — FreshMart', category: 'groceries', amount: 142.6 },
    { id: 3, date: '2026-11-04', label: 'Bus passes, two adults', category: 'transport', amount: 96 },
    { id: 4, date: '2026-11-05', label: 'Electricity direct debit', category: 'utilities', amount: 118.4 },
    { id: 5, date: '2026-11-06', label: 'Transfer to emergency fund', category: 'saving', amount: 500 },
    { id: 6, date: '2026-11-08', label: 'Dentist — check-up and clean', category: 'health', amount: 85 },
    { id: 7, date: '2026-11-09', label: 'Groceries — market and bakery', category: 'groceries', amount: 118.25 },
    { id: 8, date: '2026-11-11', label: 'Pizza night with neighbours', category: 'dining', amount: 64.5 },
    { id: 9, date: '2026-11-12', label: 'School trip payment', category: 'kids', amount: 45 },
    { id: 10, date: '2026-11-14', label: 'Petrol for the family car', category: 'transport', amount: 72.3 },
    { id: 11, date: '2026-11-15', label: 'Cinema tickets, four seats', category: 'leisure', amount: 52 },
    { id: 12, date: '2026-11-17', label: 'Groceries — FreshMart', category: 'groceries', amount: 131.9 },
    { id: 13, date: '2026-11-19', label: 'Water and broadband', category: 'utilities', amount: 96.75 },
    { id: 14, date: '2026-11-20', label: 'Coffee and cake, Saturday', category: 'dining', amount: 28.4 },
    { id: 15, date: '2026-11-21', label: 'Kids shoes, two pairs', category: 'kids', amount: 89 },
    { id: 16, date: '2026-11-22', label: 'Transfer to holiday pot', category: 'saving', amount: 250 },
  ],
  bills: [
    { id: 1, name: 'Rent — Maple Street flat', due: '2026-12-01', amount: 1650, paid: false },
    { id: 2, name: 'Council tax instalment', due: '2026-11-28', amount: 154, paid: false },
    { id: 3, name: 'Home insurance', due: '2026-11-30', amount: 62.5, paid: false },
    { id: 4, name: 'Mobile phones, family plan', due: '2026-12-03', amount: 58, paid: false },
    { id: 5, name: 'Electricity direct debit', due: '2026-11-05', amount: 118.4, paid: true },
    { id: 6, name: 'Broadband and water', due: '2026-11-19', amount: 96.75, paid: true },
  ],
  goals: [
    { id: 1, name: 'Emergency fund', target: 6000, saved: 4150, note: 'Three months of essentials' },
    { id: 2, name: 'Summer holiday in Cornwall', target: 1800, saved: 940, note: 'Cottage deposit due in January' },
    { id: 3, name: 'New boiler', target: 2400, saved: 610, note: 'Old one is on its last winter' },
  ],
  nextTxId: 17,
};

export function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function totalIncome() {
  return state.income.reduce((sum, row) => sum + row.amount, 0);
}

export function spentByCategory() {
  const spent = {};
  for (const cat of CATEGORIES) spent[cat.id] = 0;
  for (const tx of state.transactions) spent[tx.category] += tx.amount;
  return spent;
}

export function totalSpent() {
  return state.transactions.reduce((sum, tx) => sum + tx.amount, 0);
}

export function totalBudgeted() {
  return CATEGORIES.reduce((sum, cat) => sum + (state.budgets[cat.id] || 0), 0);
}

export function groupTotals() {
  const spent = spentByCategory();
  const groups = { needs: 0, wants: 0, saving: 0 };
  for (const cat of CATEGORIES) groups[cat.group] += spent[cat.id];
  return groups;
}

export function categoryName(id) {
  const cat = CATEGORIES.find((c) => c.id === id);
  return cat ? cat.name : id;
}

export function categoryColor(id) {
  const cat = CATEGORIES.find((c) => c.id === id);
  return cat ? cat.color : '#999999';
}
