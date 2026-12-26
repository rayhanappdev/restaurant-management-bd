// Dependency-free SVG charts for the admin dashboard.
import { esc } from '../utils/dom.js';
import { taka } from '../utils/format.js';

export function barChart(data, { height = 180 } = {}) {
  if (!data.length) return '<p class="muted">No data yet.</p>';
  const max = Math.max(...data.map((d) => d.revenue), 1);
  const w = 560; const pad = 34; const bw = (w - pad * 2) / data.length;
  const bars = data.map((d, i) => {
    const h = Math.max(4, ((height - 46) * d.revenue) / max);
    const x = pad + i * bw + bw * 0.18;
    const y = height - 26 - h;
    return `<g><rect x="${x}" y="${y}" width="${bw * 0.64}" height="${h}" rx="5" class="chart-bar">
      <title>${esc(d.date)} — ${taka(d.revenue)} (${d.orders} orders)</title></rect>
      <text x="${x + bw * 0.32}" y="${height - 8}" text-anchor="middle" class="chart-label">${esc(d.label)}</text>
      <text x="${x + bw * 0.32}" y="${y - 6}" text-anchor="middle" class="chart-value">${d.revenue ? taka(d.revenue) : ''}</text></g>`;
  }).join('');
  return `<svg viewBox="0 0 ${w} ${height}" class="chart" role="img" aria-label="Revenue last 7 days">${bars}</svg>`;
}

export function progressRows(rows) {
  const max = Math.max(...rows.map((r) => r.qty), 1);
  return rows.map((r) => `<div class="progress-row">
    <div class="progress-head"><span>${esc(r.name)}</span><strong>${r.qty} sold · ${taka(r.revenue)}</strong></div>
    <div class="progress-track"><div class="progress-fill" style="width:${(r.qty / max) * 100}%"></div></div>
  </div>`).join('') || '<p class="muted">No sales yet.</p>';
}
