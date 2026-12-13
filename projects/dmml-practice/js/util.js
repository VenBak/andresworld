// Shared helpers: seeded RNG, exact fractions, formatting, MCQ builders.

export function hashStr(s) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h >>> 0;
}

export function rng(seed) {
  let a = (typeof seed === 'string' ? hashStr(seed) : seed) >>> 0;
  const next = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r = {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
    shuffle(arr) {
      const a2 = arr.slice();
      for (let i = a2.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a2[i], a2[j]] = [a2[j], a2[i]]; }
      return a2;
    },
    sample(arr, k) { return r.shuffle(arr).slice(0, k); },
    normal() { let u = 0, v = 0; while (u === 0) u = next(); while (v === 0) v = next(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); },
  };
  return r;
}

export const newSeed = () => (Math.random() * 4294967296) >>> 0;

// ---------- exact fractions ----------
export function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; }

export class Frac {
  constructor(n, d = 1) {
    if (d === 0) throw new Error('zero denominator');
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d); this.n = n / g; this.d = d / g;
  }
  static of(x) { return x instanceof Frac ? x : new Frac(x, 1); }
  add(o) { o = Frac.of(o); return new Frac(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { o = Frac.of(o); return new Frac(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { o = Frac.of(o); return new Frac(this.n * o.n, this.d * o.d); }
  div(o) { o = Frac.of(o); return new Frac(this.n * o.d, this.d * o.n); }
  get v() { return this.n / this.d; }
  eq(o) { o = Frac.of(o); return this.n === o.n && this.d === o.d; }
  tex() {
    if (this.d === 1) return String(this.n);
    const s = this.n < 0 ? '-' : '';
    return `${s}\\frac{${Math.abs(this.n)}}{${this.d}}`;
  }
  key() { return `${this.n}/${this.d}`; }
}

// a*sqrt(b) simplification of sqrt(n)
export function sqrtTex(n) {
  if (n === 0) return '0';
  let a = 1, b = n;
  for (let k = Math.floor(Math.sqrt(n)); k >= 2; k--) { if (n % (k * k) === 0) { a = k; b = n / (k * k); break; } }
  if (b === 1) return String(a);
  return (a === 1 ? '' : a) + `\\sqrt{${b}}`;
}

export const isSquare = (n) => Number.isInteger(Math.sqrt(n));

export function fmt(x, d = 2) {
  if (!isFinite(x)) return String(x);
  const v = Math.round(x * 10 ** d) / 10 ** d;
  return v.toFixed(d).replace(/^-0\.?0*$/, '0');
}
export const fmtTrim = (x, d = 3) => String(Math.round(x * 10 ** d) / 10 ** d);
export const pct = (x, d = 1) => `${fmt(100 * x, d)}\\%`;

export const sum = (a) => a.reduce((s, x) => s + x, 0);
export const mean = (a) => sum(a) / a.length;
export function median(a) {
  const s = a.slice().sort((x, y) => x - y); const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const vecTex = (v) => `\\begin{pmatrix}${v.join('\\\\')}\\end{pmatrix}`;
export const rowTex = (v) => `(${v.join(',\\ ')})`;
export const matTex = (M, f = (x) => x) => `\\begin{pmatrix}${M.map((r) => r.map(f).join(' & ')).join('\\\\')}\\end{pmatrix}`;

export const LETTERS = ['A', 'B', 'C', 'D', 'E'];

/**
 * Build a 4-option MCQ from one correct option and a pool of distractors.
 * Options are compared on their `key` (or html) to avoid duplicates.
 */
export function mcq(r, q) {
  const seen = new Set();
  const norm = (o) => (typeof o === 'string' ? { html: o, key: o } : { key: o.key ?? o.html, ...o });
  const correct = norm(q.correct);
  seen.add(correct.key);
  const ds = [];
  for (const d0 of q.distractors) {
    const d = norm(d0);
    if (seen.has(d.key)) continue;
    seen.add(d.key); ds.push(d);
    if (ds.length === 3) break;
  }
  if (ds.length < 3) return null; // caller should retry with a new seed
  const opts = q.keepOrder ? [correct, ...ds] : r.shuffle([correct, ...ds]);
  return {
    type: 'mcq', topic: q.topic, title: q.title, prompt: q.prompt, fig: q.fig || '',
    options: opts.map((o) => o.html), feedback: opts.map((o) => o.fb || ''),
    answer: opts.indexOf(correct), explanation: q.explanation || '',
  };
}

/**
 * Statement question in the exam's style: "Which statement is correct / incorrect?"
 * trues / falses: arrays of {s, why}.
 */
export function statements(r, q) {
  const mode = q.mode || (r.chance(0.5) ? 'correct' : 'incorrect');
  const T = r.shuffle(q.trues), F = r.shuffle(q.falses);
  // Statements sharing a group key `g` (e.g. a claim and its negation) never appear together.
  const used = new Set();
  const take = (list, k) => {
    const out = [];
    for (const it of list) {
      if (out.length === k) break;
      if (it.g !== undefined && used.has(it.g)) continue;
      if (it.g !== undefined) used.add(it.g);
      out.push(it);
    }
    return out.length === k ? out : null;
  };
  let picked, answerItem;
  if (mode === 'correct') {
    const t = take(T, 1), f = t && take(F, 3);
    if (!t || !f) return null;
    answerItem = t[0]; picked = [...t, ...f];
  } else {
    const f = take(F, 1), t = f && take(T, 3);
    if (!t || !f) return null;
    answerItem = f[0]; picked = [...t, ...f];
  }
  const opts = r.shuffle(picked);
  const isTrue = (o) => T.includes(o);
  const word = mode === 'correct' ? 'correct' : '<em>incorrect</em>';
  return {
    type: 'mcq', topic: q.topic, title: q.title,
    prompt: `${q.lead ? q.lead + ' ' : ''}Which statement is ${word}?`,
    fig: q.fig || '',
    options: opts.map((o) => o.s),
    feedback: opts.map((o) => `${isTrue(o) ? 'True' : 'False'}. ${o.why || ''}`),
    answer: opts.indexOf(answerItem),
    explanation: q.explanation || '',
  };
}
