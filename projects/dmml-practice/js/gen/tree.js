import { Frac, mcq, statements, fmt, rowTex } from '../util.js';
import { tableHTML } from '../svg.js';

const giniF = (c) => { const n = c.reduce((a, b) => a + b, 0); return c.reduce((s, k) => s.sub(new Frac(k * k, n * n)), new Frac(1)); };
const errF = (c) => { const n = c.reduce((a, b) => a + b, 0); return new Frac(n - Math.max(...c), n); };
const ent = (c) => { const n = c.reduce((a, b) => a + b, 0); return -c.reduce((s, k) => s + (k ? (k / n) * Math.log2(k / n) : 0), 0); };
const tot = (c) => c.reduce((a, b) => a + b, 0);

const MEAS = {
  gini: { name: 'Gini index', tex: 'I(t) = 1-\\sum_{i=1}^c p(i\\mid t)^2', f: giniF },
  error: { name: 'classification error', tex: 'I(t) = 1-\\max_i p(i\\mid t)', f: errF },
  entropy: { name: 'entropy', tex: 'I(t) = -\\sum_{i=1}^c p(i\\mid t)\\log_2 p(i\\mid t)', f: null },
};
const val = (m, c) => (m === 'entropy' ? ent(c) : MEAS[m].f(c).v);
const show = (m, c) => (m === 'entropy' ? fmt(ent(c), 3) : MEAS[m].f(c).tex());
const GAIN_TEX = '\\Delta = I(\\text{parent}) - \\sum_{j=1}^k \\frac{N(v_j)}{N} I(v_j)';

function gainParts(m, parent, kids) {
  const N = tot(parent);
  if (m === 'entropy') {
    const w = kids.reduce((s, c) => s + (tot(c) / N) * ent(c), 0);
    return { d: ent(parent) - w, w, ip: ent(parent), unw: ent(parent) - kids.reduce((s, c) => s + ent(c), 0) / kids.length };
  }
  const f = MEAS[m].f;
  const w = kids.reduce((s, c) => s.add(new Frac(tot(c), N).mul(f(c))), new Frac(0));
  const unw = kids.reduce((s, c) => s.add(f(c)), new Frac(0)).div(kids.length);
  return { d: f(parent).sub(w), w, ip: f(parent), unw: f(parent).sub(unw) };
}
const T = (x) => (typeof x === 'number' ? fmt(x, 3) : x.tex());

export default [
  {
    id: 'tree-gain', topic: 'tree', title: 'Gain of a split',
    make(r) {
      const themes = [['Red', 'White', 'wine'], ['Spam', 'Ham', 'e-mails'], ['Yes', 'No', 'customers'], ['Mammal', 'Non-mammal', 'animals']];
      const [A, B, what] = r.pick(themes);
      const k = r.chance(0.75) ? 2 : 3;
      const kids = Array.from({ length: k }, () => [r.int(0, 8), r.int(0, 8)]);
      if (kids.some((c) => tot(c) === 0)) return null;
      const parent = [kids.reduce((s, c) => s + c[0], 0), kids.reduce((s, c) => s + c[1], 0)];
      if (!parent[0] || !parent[1]) return null;
      const m = r.pick(['gini', 'error', 'entropy']);
      const g = gainParts(m, parent, kids);
      const others = Object.keys(MEAS).filter((x) => x !== m).map((x) => gainParts(x, parent, kids).d);
      const pool = [g.unw, g.w, g.ip, ...others, typeof g.d === 'number' ? -g.d : g.d.mul(-1)];
      const names = ['left', 'right', 'third'];
      return mcq(r, {
        topic: 'tree', title: 'Gain of a split',
        prompt: `We train a decision tree on ${what} with classes ${A} and ${B}, using the ${MEAS[m].name} $$${MEAS[m].tex}$$ as impurity measure and the gain $$${GAIN_TEX}.$$ Before the split the node holds ${parent[0]} ${A} and ${parent[1]} ${B}. After the split: ${kids.map((c, i) => `${c[0]} ${A} and ${c[1]} ${B} in the ${names[i]} node`).join('; ')}. What is $\\Delta$${m === 'entropy' ? ' (three decimals)' : ''}?`,
        correct: `$\\Delta = ${T(g.d)}$`, distractors: pool.map((p) => `$\\Delta = ${T(p)}$`),
        explanation: `$I(\\text{parent}) = ${show(m, parent)}$; ${kids.map((c, i) => `$I(\\text{${names[i]}}) = ${show(m, c)}$ (weight $\\frac{${tot(c)}}{${tot(parent)}}$)`).join(', ')}. Weighted child impurity $= ${T(g.w)}$, so $\\Delta = ${T(g.ip)} - ${T(g.w)} = ${T(g.d)}$.`,
      });
    },
  },
  {
    id: 'tree-impurity', topic: 'tree', title: 'Node impurity',
    make(r) {
      const c = [r.int(0, 9), r.int(0, 9), r.int(0, 9)];
      if (c.filter(Boolean).length < 2) return null;
      const m = r.pick(['gini', 'error', 'entropy']);
      const pool = ['gini', 'error', 'entropy'].filter((x) => x !== m).map((x) => show(x, c));
      pool.push(m === 'entropy' ? fmt(ent(c) / Math.log2(3), 3) : new Frac(1).sub(MEAS[m].f(c)).tex());
      pool.push(m === 'entropy' ? fmt(-c.reduce((s, k) => s + (k ? (k / tot(c)) * Math.log(k / tot(c)) : 0), 0), 3) : new Frac(Math.max(...c), tot(c)).tex());
      return mcq(r, {
        topic: 'tree', title: 'Node impurity',
        prompt: `A node contains ${c[0]} objects of class 1, ${c[1]} of class 2 and ${c[2]} of class 3. What is its ${MEAS[m].name}, $${MEAS[m].tex}$${m === 'entropy' ? ' (three decimals)' : ''}?`,
        correct: `$${show(m, c)}$`, distractors: pool.map((p) => `$${p}$`),
        explanation: `Class fractions $${rowTex(c.map((k) => new Frac(k, tot(c)).tex()))}$. Gini $=${show('gini', c)}$, entropy $=${show('entropy', c)}$, classification error $=${show('error', c)}$.`,
      });
    },
  },
  {
    id: 'tree-best-split', topic: 'tree', title: 'Best split',
    make(r) {
      const n0 = r.int(6, 10), n1 = r.int(6, 10);
      const attrs = ['Gender', 'Car type', 'Shirt size', 'Region'];
      const splits = attrs.map(() => {
        const a0 = r.int(0, n0), a1 = r.int(0, n1);
        return [[a0, a1], [n0 - a0, n1 - a1]];
      });
      if (splits.some((s) => s.some((c) => tot(c) === 0))) return null;
      const m = r.pick(['gini', 'error']);
      const gains = splits.map((s) => gainParts(m, [n0, n1], s).d);
      const best = gains.reduce((bi, g, i) => (g.v > gains[bi].v ? i : bi), 0);
      if (gains.filter((g) => Math.abs(g.v - gains[best].v) < 1e-9).length > 1) return null;
      const tab = tableHTML(['Attribute', 'Child 1 (C0, C1)', 'Child 2 (C0, C1)'], splits.map((s, i) => [attrs[i], `${s[0][0]}, ${s[0][1]}`, `${s[1][0]}, ${s[1][1]}`]), { rowHead: true, caption: `Parent node: ${n0} objects of class C0 and ${n1} of class C1` });
      return mcq(r, {
        topic: 'tree', title: 'Best split', fig: tab, keepOrder: false,
        prompt: `Four candidate binary splits of the same parent node are shown. Using the ${MEAS[m].name} as impurity measure, which attribute gives the largest gain $\\Delta$?`,
        correct: { html: attrs[best], key: attrs[best] }, distractors: attrs.filter((_, i) => i !== best),
        explanation: `Gains: ${attrs.map((a, i) => `${a}: $${gains[i].tex()}$ $(\\approx ${fmt(gains[i].v, 3)})$`).join(', ')}. The purest children give the largest gain.`,
      });
    },
  },
  {
    id: 'tree-ordinal-split', topic: 'tree', title: 'Binary splits on ordinal attributes',
    make(r) {
      const v = r.pick([['Small', 'Medium', 'Large', 'Extra large'], ['Low', 'Medium', 'High', 'Very high'], ['Poor', 'Fair', 'Good', 'Excellent']]);
      const g = (a, b) => `{${a.map((i) => v[i]).join(', ')}} vs {${b.map((i) => v[i]).join(', ')}}`;
      const valid = [g([0], [1, 2, 3]), g([0, 1], [2, 3]), g([0, 1, 2], [3])];
      const invalid = [g([0, 2], [1, 3]), g([1], [0, 2, 3]), g([0, 3], [1, 2]), g([2], [0, 1, 3]), g([0, 1, 3], [2]), g([1, 3], [0, 2])];
      return mcq(r, {
        topic: 'tree', title: 'Binary splits on ordinal attributes',
        prompt: `An ordinal attribute takes the values ${v.join(' &lt; ')}. Which binary split respects the order of the values?`,
        correct: r.pick(valid), distractors: r.shuffle(invalid),
        explanation: `A binary split of an ordinal attribute must keep each group a contiguous range: ${valid.join('; ')}. Groupings such as {${v[0]}, ${v[2]}} vs {${v[1]}, ${v[3]}} break the order.`,
      });
    },
  },
  {
    id: 'tree-lp-rules', topic: 'tree', title: 'Decision rules with Lp-norms',
    make(r) {
      const c = [r.pick([0, 0.5, 1]), r.pick([0, 0.5, 1])];
      const pA = r.pick(['1', '2', '\\infty']), pB = r.pick(['1', '2', '\\infty']);
      const rA = r.pick([0.25, 0.5]), rB = r.pick([1, 1.5]);
      const norm = (x, p) => (p === '1' ? Math.abs(x[0]) + Math.abs(x[1]) : p === '2' ? Math.hypot(x[0], x[1]) : Math.max(Math.abs(x[0]), Math.abs(x[1])));
      const classify = (x) => (norm([x[0] - c[0], x[1] - c[1]], pA) <= rA ? 1 : norm(x, pB) <= rB ? 2 : 3);
      const grid = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1, 1.25];
      const pts = Array.from({ length: 12 }, () => [r.pick(grid), r.pick(grid)]);
      const near = (x) => Math.abs(norm([x[0] - c[0], x[1] - c[1]], pA) - rA) < 1e-9 || Math.abs(norm(x, pB) - rB) < 1e-9;
      const good = pts.filter((x) => !near(x));
      const Ts = [], Fs = [];
      const seen = new Set();
      for (const x of good) {
        const key = x.join(','); if (seen.has(key)) continue; seen.add(key);
        const k = classify(x);
        Ts.push({ g: key, s: `The point $\\mathbf x = (${x[0]}, ${x[1]})$ is assigned to class ${k}.`, why: `$\\|\\mathbf x - \\mathbf c\\|_{${pA}} = ${fmt(norm([x[0] - c[0], x[1] - c[1]], pA), 3)}$ and $\\|\\mathbf x\\|_{${pB}} = ${fmt(norm(x, pB), 3)}$.` });
        const wk = r.pick([1, 2, 3].filter((q) => q !== k));
        Fs.push({ g: key, s: `The point $\\mathbf x = (${x[0]}, ${x[1]})$ is assigned to class ${wk}.`, why: `It goes to class ${k}: $\\|\\mathbf x - \\mathbf c\\|_{${pA}} = ${fmt(norm([x[0] - c[0], x[1] - c[1]], pA), 3)}$, $\\|\\mathbf x\\|_{${pB}} = ${fmt(norm(x, pB), 3)}$.` });
      }
      if (Ts.length < 4) return null;
      return statements(r, {
        topic: 'tree', title: 'Decision rules with Lp-norms',
        fig: `<div class="tree"><div>A: $\\left\\|\\mathbf x - \\binom{${c[0]}}{${c[1]}}\\right\\|_{${pA}} \\le ${rA}$</div><div>True → <strong>class 1</strong>; False → B</div><div>B: $\\|\\mathbf x\\|_{${pB}} \\le ${rB}$</div><div>True → <strong>class 2</strong>; False → <strong>class 3</strong></div></div>`,
        lead: `A decision tree classifies points $\\mathbf x=(x_1,x_2)$ with the rules shown, where $\\|\\mathbf x\\|_p = \\left(\\sum_k |x_k|^p\\right)^{1/p}$ and $\\|\\mathbf x\\|_\\infty = \\max_k |x_k|$.`,
        trues: Ts, falses: Fs,
      });
    },
  },
  {
    id: 'tree-perfect-split', topic: 'tree', title: "Hunt's algorithm on binary data",
    make(r) {
      const N = r.int(5, 6), M = 6;
      const y = r.shuffle([...Array(Math.ceil(N / 2)).fill(1), ...Array(Math.floor(N / 2)).fill(0)]);
      const names = r.sample(['Soprano', 'Movie', 'Music', 'Program', 'Opera', 'Actor', 'Orchestra', 'Picture', 'Ticket', 'Stage'], M);
      const D = Array.from({ length: N }, () => Array.from({ length: M }, () => (r.chance(0.5) ? 1 : 0)));
      const perf = r.int(0, M - 1), flip = r.chance(0.5);
      D.forEach((row, i) => { row[perf] = flip ? 1 - y[i] : y[i]; });
      const isPerfect = (j) => { const a = D.map((row, i) => row[j] === y[i]); return a.every(Boolean) || a.every((v) => !v); };
      const P = names.filter((_, j) => isPerfect(j)), NP = names.filter((_, j) => !isPerfect(j));
      if (NP.length < 2) return null;
      const T = [
        { s: `A single split on "${r.pick(P)}" separates the two classes perfectly.`, why: `Perfect attributes: ${P.join(', ')}.` },
        { g: 'n', s: 'The optimal (unpruned) tree consists of one split and two leaf nodes.', why: `One split on ${P.join(' or ')} suffices.` },
        { g: 'gain', s: `Splitting on "${P[0]}" gives a gain equal to the impurity of the root node.`, why: 'Both children are pure, so their impurity is 0.' },
      ];
      const F = [
        { s: `A single split on "${r.pick(NP)}" separates the two classes perfectly.`, why: `Only ${P.join(', ')} separate perfectly.` },
        { g: 'n', s: 'The optimal tree needs at least two splits to separate the classes.', why: `One split on ${P.join(' or ')} suffices.` },
        { g: 'n', s: `The optimal tree has ${N} leaf nodes, one per object.`, why: 'Two leaves suffice.' },
        { g: 'gain', s: `Splitting on "${P[0]}" gives a gain of zero.`, why: 'The children are pure, so the gain is maximal.' },
      ];
      const tab = tableHTML(['Object', ...names, 'Class'], D.map((row, i) => [`#${i + 1}`, ...row, y[i] ? 'A' : 'B']), { rowHead: true, rowClass: (i) => (y[i] ? 'red' : '') });
      return statements(r, { topic: 'tree', title: "Hunt's algorithm on binary data", fig: tab, lead: "A decision tree is grown with Hunt's algorithm (Gini impurity, no pruning) to separate class A (red) from class B.", trues: T, falses: F });
    },
  },
];
