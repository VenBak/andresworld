// Small SVG figure builders for generated questions. All return markup strings
// with a viewBox so they scale to the container.
import { median, fmt } from './util.js';

const AX = 'stroke="currentColor" stroke-width="1" fill="none"';
const ticks = (lo, hi, n = 5) => {
  const span = hi - lo || 1;
  const raw = span / n, mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= n) || mag * 10;
  const out = []; for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(+v.toFixed(10));
  return out;
};

export function quartiles(data) {
  // Quartiles as medians of the lower and upper halves (median excluded for odd n).
  const s = data.slice().sort((a, b) => a - b); const n = s.length, h = n >> 1;
  const lo = s.slice(0, h), hi = s.slice(n % 2 ? h + 1 : h);
  return { q1: median(lo), q2: median(s), q3: median(hi), min: s[0], max: s[n - 1], sorted: s };
}

export function boxStats(data) {
  const q = quartiles(data); const iqr = q.q3 - q.q1;
  const lf = q.q1 - 1.5 * iqr, uf = q.q3 + 1.5 * iqr;
  const inside = q.sorted.filter((v) => v >= lf && v <= uf);
  return { ...q, iqr, lf, uf, wlo: Math.min(...inside), whi: Math.max(...inside), outliers: q.sorted.filter((v) => v < lf || v > uf) };
}

export function boxplotSVG(data, label = 'x') {
  const b = boxStats(data);
  const W = 260, H = 300, L = 46, T = 14, B = 34;
  const lo = Math.min(b.min, b.lf > b.min ? b.min : b.wlo), hi = b.max;
  const pad = (hi - lo) * 0.08 || 1;
  const y = (v) => T + (H - T - B) * (1 - (v - (lo - pad)) / (hi - lo + 2 * pad));
  const cx = (W + L) / 2, bw = 60;
  const tk = ticks(lo - pad, hi + pad, 6);
  return `<svg class="gsvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Boxplot of ${label}">
  ${tk.map((t) => `<line x1="${L}" x2="${W - 8}" y1="${y(t)}" y2="${y(t)}" stroke="currentColor" stroke-opacity=".12"/><text x="${L - 6}" y="${y(t) + 4}" text-anchor="end" class="tk">${t}</text>`).join('')}
  <line x1="${L}" x2="${L}" y1="${T}" y2="${H - B}" ${AX}/>
  <line x1="${cx}" x2="${cx}" y1="${y(b.whi)}" y2="${y(b.q3)}" ${AX} stroke-dasharray="4 3"/>
  <line x1="${cx}" x2="${cx}" y1="${y(b.q1)}" y2="${y(b.wlo)}" ${AX} stroke-dasharray="4 3"/>
  <line x1="${cx - 16}" x2="${cx + 16}" y1="${y(b.whi)}" y2="${y(b.whi)}" ${AX}/>
  <line x1="${cx - 16}" x2="${cx + 16}" y1="${y(b.wlo)}" y2="${y(b.wlo)}" ${AX}/>
  <rect x="${cx - bw / 2}" y="${y(b.q3)}" width="${bw}" height="${Math.max(1, y(b.q1) - y(b.q3))}" fill="var(--fig-fill)" stroke="var(--accent-2)" stroke-width="1.5"/>
  <line x1="${cx - bw / 2}" x2="${cx + bw / 2}" y1="${y(b.q2)}" y2="${y(b.q2)}" stroke="var(--bad)" stroke-width="2"/>
  ${b.outliers.map((o) => `<text x="${cx}" y="${y(o) + 5}" text-anchor="middle" class="plus">+</text>`).join('')}
  <text x="${cx}" y="${H - 10}" text-anchor="middle" class="lb">${label}</text></svg>`;
}

export function histogramSVG(data, bins, label = 'x') {
  const lo = Math.min(...data), hi = Math.max(...data), w = (hi - lo) / bins || 1;
  const counts = Array(bins).fill(0);
  data.forEach((v) => { counts[Math.min(bins - 1, Math.floor((v - lo) / w))]++; });
  const W = 360, H = 220, L = 34, T = 10, B = 34, mx = Math.max(...counts);
  const bx = (i) => L + ((W - L - 10) * i) / bins, by = (c) => T + (H - T - B) * (1 - c / mx);
  return `<svg class="gsvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Histogram of ${label}">
  ${counts.map((c, i) => `<rect x="${bx(i) + 1}" y="${by(c)}" width="${bx(1) - bx(0) - 2}" height="${H - B - by(c)}" fill="var(--accent-2)" fill-opacity=".85"/>`).join('')}
  <line x1="${L}" x2="${W - 10}" y1="${H - B}" y2="${H - B}" ${AX}/><line x1="${L}" x2="${L}" y1="${T}" y2="${H - B}" ${AX}/>
  ${ticks(0, mx, 4).map((t) => `<text x="${L - 6}" y="${by(t) + 4}" text-anchor="end" class="tk">${t}</text>`).join('')}
  ${[0, bins].map((i) => `<text x="${bx(i)}" y="${H - B + 16}" text-anchor="middle" class="tk">${fmt(lo + i * w, 1)}</text>`).join('')}
  <text x="${(W + L) / 2}" y="${H - 4}" text-anchor="middle" class="lb">${label}</text></svg>`;
}

// ROC from [{fpr,tpr}] points (already including (0,0) and (1,1)).
export function rocSVG(pts, title = 'ROC') {
  const S = 240, M = 36;
  const x = (v) => M + (S - M - 8) * v, y = (v) => S - M + 8 - (S - M) * v;
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.fpr)},${y(p.tpr)}`).join('');
  return `<svg class="gsvg" viewBox="0 0 ${S} ${S + 10}" role="img" aria-label="${title}">
  ${[0, 0.25, 0.5, 0.75, 1].map((t) => `<line x1="${x(t)}" x2="${x(t)}" y1="${y(0)}" y2="${y(1)}" stroke="currentColor" stroke-opacity=".1"/><line x1="${x(0)}" x2="${x(1)}" y1="${y(t)}" y2="${y(t)}" stroke="currentColor" stroke-opacity=".1"/><text x="${x(t)}" y="${y(0) + 14}" text-anchor="middle" class="tk">${t}</text><text x="${x(0) - 5}" y="${y(t) + 4}" text-anchor="end" class="tk">${t}</text>`).join('')}
  <line x1="${x(0)}" y1="${y(0)}" x2="${x(1)}" y2="${y(1)}" stroke="currentColor" stroke-opacity=".35" stroke-dasharray="4 3"/>
  <path d="${d}" fill="none" stroke="var(--accent-2)" stroke-width="2.5"/>
  <text x="${x(0.5)}" y="${S + 8}" text-anchor="middle" class="lb">FPR</text>
  <text x="10" y="${y(0.5)}" class="lb" transform="rotate(-90 10 ${y(0.5)})" text-anchor="middle">TPR</text></svg>`;
}

// ROC points from scores + labels (1 = positive). Ties handled by moving diagonally.
export function rocPoints(scores, labels) {
  const P = labels.filter((l) => l).length, N = labels.length - P;
  const idx = scores.map((s, i) => i).sort((a, b) => scores[b] - scores[a]);
  const pts = [{ fpr: 0, tpr: 0 }]; let tp = 0, fp = 0, k = 0;
  while (k < idx.length) {
    const s = scores[idx[k]];
    while (k < idx.length && scores[idx[k]] === s) { labels[idx[k]] ? tp++ : fp++; k++; }
    pts.push({ fpr: fp / N, tpr: tp / P });
  }
  return pts;
}

export function scatterSVG(points, opts = {}) {
  // points: [{x,y,c}] c: class index; arrows: [{x0,y0,x1,y1,label}]
  const W = opts.W || 320, H = opts.H || 280, M = 34;
  const xs = points.map((p) => p.x), ys = points.map((p) => p.y);
  const [x0, x1] = opts.xr || [Math.min(...xs) - 0.5, Math.max(...xs) + 0.5];
  const [y0, y1] = opts.yr || [Math.min(...ys) - 0.5, Math.max(...ys) + 0.5];
  const X = (v) => M + (W - M - 10) * (v - x0) / (x1 - x0), Y = (v) => H - M - (H - M - 10) * (v - y0) / (y1 - y0);
  const col = ['var(--accent-2)', 'var(--bad)', 'var(--good)'];
  const mark = (p) => opts.dots ? `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="2.6" fill="currentColor" fill-opacity=".38"/>` : p.c === 1 ? `<path d="M${X(p.x) - 4},${Y(p.y) - 4}l8,8m0,-8l-8,8" stroke="${col[1]}" stroke-width="2"/>` : `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="4" fill="none" stroke="${col[p.c || 0]}" stroke-width="1.8"/>`;
  return `<svg class="gsvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Scatter plot">
  <defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="currentColor"/></marker></defs>
  <line x1="${M}" x2="${W - 10}" y1="${H - M}" y2="${H - M}" ${AX}/><line x1="${M}" x2="${M}" y1="10" y2="${H - M}" ${AX}/>
  ${ticks(x0, x1, 5).map((t) => `<text x="${X(t)}" y="${H - M + 15}" text-anchor="middle" class="tk">${t}</text>`).join('')}
  ${ticks(y0, y1, 5).map((t) => `<text x="${M - 6}" y="${Y(t) + 4}" text-anchor="end" class="tk">${t}</text>`).join('')}
  ${points.map(mark).join('')}
  ${(opts.lines || []).map((l) => `<line x1="${X(l.x0)}" y1="${Y(l.y0)}" x2="${X(l.x1)}" y2="${Y(l.y1)}" stroke="${l.color || 'currentColor'}" stroke-width="2"/>${l.label ? `<text x="${X(l.x1) + 4}" y="${Y(l.y1) - 4}" class="lb" fill="${l.color || 'currentColor'}">${l.label}</text>` : ''}`).join('')}
  ${(opts.arrows || []).map((a) => `<line x1="${X(a.x0)}" y1="${Y(a.y0)}" x2="${X(a.x1)}" y2="${Y(a.y1)}" stroke="currentColor" stroke-width="2.2" marker-end="url(#ah)"/>`).join('')}
  <text x="${(W + M) / 2}" y="${H - 4}" text-anchor="middle" class="lb">${opts.xl || 'x₁'}</text>
  <text x="11" y="${(H - M) / 2}" class="lb" text-anchor="middle" transform="rotate(-90 11 ${(H - M) / 2})">${opts.yl || 'x₂'}</text></svg>`;
}

export function tableHTML(header, rows, opts = {}) {
  return `<table class="dt${opts.num ? ' num' : ''}">${opts.caption ? `<caption>${opts.caption}</caption>` : ''}<tr>${header.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.map((r, i) => `<tr${opts.rowClass ? ` class="${opts.rowClass(i)}"` : ''}>${r.map((c, j) => (j === 0 && opts.rowHead ? `<th>${c}</th>` : `<td>${c}</td>`)).join('')}</tr>`).join('')}</table>`;
}

export function confusionHTML(M, labels, caption = 'Confusion matrix (rows: actual class, columns: predicted class)') {
  return `<table class="cm"><caption>${caption}</caption><tr><th></th>${labels.map((l) => `<th>Pred. ${l}</th>`).join('')}</tr>${M.map((r, i) => `<tr><th>Actual ${labels[i]}</th>${r.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</table>`;
}
