// charts.js — inline SVG charts drawn from the household figures.

import { money } from './data.js';

function polar(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function arcPath(cx, cy, rOuter, rInner, startDeg, endDeg) {
  const [x1, y1] = polar(cx, cy, rOuter, startDeg);
  const [x2, y2] = polar(cx, cy, rOuter, endDeg);
  const [x3, y3] = polar(cx, cy, rInner, endDeg);
  const [x4, y4] = polar(cx, cy, rInner, startDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} L ${x3.toFixed(2)} ${y3.toFixed(2)} A ${rInner} ${rInner} 0 ${large} 0 ${x4.toFixed(2)} ${y4.toFixed(2)} Z`;
}

// Donut of spending share. slices: [{label, value, color}]
export function donutChart(slices, centreLabel) {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  if (total <= 0) return '<p class="empty-note">No spending recorded yet this month.</p>';
  let angle = 0;
  const paths = slices
    .filter((s) => s.value > 0)
    .map((s) => {
      const sweep = (s.value / total) * 360;
      const d = arcPath(110, 110, 100, 62, angle, Math.min(angle + sweep, 359.99));
      angle += sweep;
      return `<path d="${d}" fill="${s.color}"><title>${s.label}: ${money(s.value)}</title></path>`;
    })
    .join('');
  return `<svg class="donut" viewBox="0 0 220 220" role="img" aria-label="Spending by category">${paths}` +
    `<text x="110" y="104" text-anchor="middle" class="donut-centre-top">${centreLabel}</text>` +
    `<text x="110" y="126" text-anchor="middle" class="donut-centre-sub">spent so far</text></svg>`;
}

// Horizontal bars comparing spent against budget. rows: [{label, spent, budget, color}]
export function budgetBars(rows) {
  const max = Math.max(...rows.map((r) => Math.max(r.spent, r.budget)), 1);
  const rowH = 34;
  const height = rows.length * rowH + 8;
  const bars = rows.map((r, i) => {
    const y = i * rowH + 6;
    const spentW = Math.max(2, (r.spent / max) * 360);
    const budgetX = 150 + (r.budget / max) * 360;
    const over = r.spent > r.budget;
    return `<g>
      <text x="0" y="${y + 15}" class="bar-label">${r.label}</text>
      <rect x="150" y="${y}" width="360" height="16" rx="4" class="bar-track"></rect>
      <rect x="150" y="${y}" width="${spentW.toFixed(1)}" height="16" rx="4" fill="${over ? '#c0392b' : r.color}"></rect>
      <line x1="${budgetX.toFixed(1)}" y1="${y - 3}" x2="${budgetX.toFixed(1)}" y2="${y + 19}" class="bar-budget-line"></line>
      <text x="520" y="${y + 13}" class="bar-value">${money(r.spent)} / ${money(r.budget)}</text>
    </g>`;
  }).join('');
  return `<svg class="bars" viewBox="0 0 640 ${height}" role="img" aria-label="Spent against budget by category">${bars}</svg>` +
    '<p class="chart-note">The dark tick on each bar is the budget for that category; a red bar has gone past it.</p>';
}

// One stacked bar for the 50/30/20 comparison. parts: [{label, pct, color}], guide: [50,30,20]
export function stackedGuideBar(parts) {
  let x = 0;
  const segs = parts.map((p) => {
    const w = Math.max(0, p.pct) * 6.4;
    const seg = `<rect x="${x.toFixed(1)}" y="0" width="${w.toFixed(1)}" height="26" fill="${p.color}"><title>${p.label}: ${p.pct.toFixed(1)}%</title></rect>`;
    x += w;
    return seg;
  }).join('');
  const ticks = [50, 80].map((pct) => {
    const tx = pct * 6.4;
    return `<line x1="${tx}" y1="-4" x2="${tx}" y2="30" class="bar-budget-line"></line>`;
  }).join('');
  const track = '<rect x="0" y="0" width="640" height="26" fill="#efe9da"></rect>';
  return `<svg class="stacked" viewBox="0 0 640 30" role="img" aria-label="Needs, wants and saving against the 50 30 20 guide">${track}${segs}${ticks}</svg>` +
    '<p class="chart-note">The pale stretch is income not yet spent or saved this month.</p>';
}
