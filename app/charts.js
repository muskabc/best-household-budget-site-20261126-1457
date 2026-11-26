// Small hand-drawn SVG charts. Every function returns an SVG string built from
// the numbers it is given — no library, no canvas, no network.

export function money(n, { cents = false } = {}) {
  const sign = n < 0 ? '−' : '';
  const abs = Math.abs(n);
  const text = abs.toLocaleString('en-US', {
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  });
  return `${sign}$${text}`;
}

export function pct(part, whole, digits = 0) {
  if (!whole) return '0%';
  return `${((part / whole) * 100).toFixed(digits)}%`;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Donut of category shares. items: [{label, value, color}]
export function donut(items, { size = 240, thickness = 34, centreTop = '', centreBottom = '' } = {}) {
  const total = items.reduce((a, i) => a + i.value, 0) || 1;
  const r = (size - thickness) / 2;
  const c = size / 2;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const arcs = items.map((item) => {
    const frac = item.value / total;
    const len = Math.max(frac * circ - 2, 0);
    const el = `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${item.color}" stroke-width="${thickness}" stroke-dasharray="${len.toFixed(1)} ${(circ - len).toFixed(1)}" stroke-dashoffset="${(-offset * circ).toFixed(1)}" transform="rotate(-90 ${c} ${c})"><title>${esc(item.label)}: ${money(item.value)} (${pct(item.value, total, 1)})</title></circle>`;
    offset += frac;
    return el;
  }).join('');
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category">${arcs}` +
    `<text x="${c}" y="${c - 6}" text-anchor="middle" class="chart-centre-top">${esc(centreTop)}</text>` +
    `<text x="${c}" y="${c + 18}" text-anchor="middle" class="chart-centre-bottom">${esc(centreBottom)}</text></svg>`;
}

// Horizontal bars with a budget marker. rows: [{label, value, budget, color, href}]
export function budgetBars(rows, { width = 640 } = {}) {
  const max = Math.max(...rows.map((r) => Math.max(r.value, r.budget)), 1);
  const rowH = 34;
  const labelW = 150;
  const valueW = 150;
  const barW = width - labelW - valueW;
  const height = rows.length * rowH + 8;
  const body = rows.map((row, i) => {
    const y = i * rowH + 6;
    const w = (row.value / max) * barW;
    const bw = (row.budget / max) * barW;
    const over = row.value > row.budget;
    return `<g class="bar-row">
      <text x="0" y="${y + 15}" class="bar-label">${esc(row.label)}</text>
      <rect x="${labelW}" y="${y}" width="${barW}" height="16" rx="4" class="bar-track"/>
      <rect x="${labelW}" y="${y}" width="${w.toFixed(1)}" height="16" rx="4" fill="${row.color}"><title>${esc(row.label)}: spent ${money(row.value)} of ${money(row.budget)}</title></rect>
      <line x1="${labelW + bw}" y1="${y - 3}" x2="${labelW + bw}" y2="${y + 19}" class="bar-budget-line"/>
      <text x="${labelW + barW + 10}" y="${y + 13}" class="bar-value ${over ? 'is-over' : ''}">${money(row.value)} / ${money(row.budget)}</text>
    </g>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Spending against budget by category">${body}</svg>`;
}

// Grouped monthly bars: income vs spending, with the savings line as dots.
// months: [{label, income, spend, saved}]
export function yearChart(months, { width = 900, height = 320 } = {}) {
  const padL = 56, padR = 12, padT = 18, padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const max = Math.max(...months.map((m) => Math.max(m.income, m.spend)), 1) * 1.08;
  const slot = plotW / months.length;
  const barW = Math.min(slot * 0.34, 22);
  const y = (v) => padT + plotH - (v / max) * plotH;
  const grid = [0, 0.25, 0.5, 0.75, 1].map((f) => {
    const gy = padT + plotH * (1 - f);
    return `<line x1="${padL}" y1="${gy}" x2="${width - padR}" y2="${gy}" class="grid-line"/><text x="${padL - 8}" y="${gy + 4}" text-anchor="end" class="axis-label">${money(max * f)}</text>`;
  }).join('');
  const bars = months.map((m, i) => {
    const cx = padL + slot * i + slot / 2;
    return `<rect x="${(cx - barW - 2).toFixed(1)}" y="${y(m.income).toFixed(1)}" width="${barW}" height="${(padT + plotH - y(m.income)).toFixed(1)}" rx="3" class="bar-income"><title>${esc(m.label)} income ${money(m.income)}</title></rect>` +
      `<rect x="${(cx + 2).toFixed(1)}" y="${y(m.spend).toFixed(1)}" width="${barW}" height="${(padT + plotH - y(m.spend)).toFixed(1)}" rx="3" class="bar-spend"><title>${esc(m.label)} spending ${money(m.spend)}</title></rect>` +
      `<text x="${cx.toFixed(1)}" y="${height - 12}" text-anchor="middle" class="axis-label">${esc(m.label.split(' ')[0])}</text>`;
  }).join('');
  const line = months.map((m, i) => {
    const cx = padL + slot * i + slot / 2;
    return `${i === 0 ? 'M' : 'L'}${cx.toFixed(1)},${y(Math.max(m.saved, 0)).toFixed(1)}`;
  }).join(' ');
  const dots = months.map((m, i) => {
    const cx = padL + slot * i + slot / 2;
    return `<circle cx="${cx.toFixed(1)}" cy="${y(Math.max(m.saved, 0)).toFixed(1)}" r="3.5" class="saved-dot"><title>${esc(m.label)} kept ${money(m.saved)}</title></circle>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Income and spending by month">${grid}${bars}<path d="${line}" class="saved-line"/>${dots}</svg>`;
}

// One category's 12-month trend as a filled line. points: [{label, value}]
export function sparkline(points, { width = 300, height = 84, color = '#2f5d50' } = {}) {
  const max = Math.max(...points.map((p) => p.value), 1) * 1.1;
  const min = Math.min(...points.map((p) => p.value), 0);
  const span = max - min || 1;
  const stepX = width / (points.length - 1);
  const xy = points.map((p, i) => [i * stepX, height - 8 - ((p.value - min) / span) * (height - 22)]);
  const line = xy.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const area = `${line} L${width},${height} L0,${height} Z`;
  const last = xy[xy.length - 1];
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Monthly trend"><path d="${area}" fill="${color}" opacity="0.14"/><path d="${line}" fill="none" stroke="${color}" stroke-width="2.2"/><circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="3.4" fill="${color}"/></svg>`;
}

// Stacked single bar for the 50/30/20-style split. parts: [{label, value, color}]
export function stackBar(parts, { width = 640, height = 30 } = {}) {
  const total = parts.reduce((a, p) => a + p.value, 0) || 1;
  let x = 0;
  const segs = parts.map((p) => {
    const w = (p.value / total) * width;
    const el = `<rect x="${x.toFixed(1)}" y="0" width="${Math.max(w - 2, 0).toFixed(1)}" height="${height}" rx="4" fill="${p.color}"><title>${esc(p.label)}: ${money(p.value)} (${pct(p.value, total, 1)})</title></rect>`;
    x += w;
    return el;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="How the month splits">${segs}</svg>`;
}
