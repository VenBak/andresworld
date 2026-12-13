import { Frac, mcq, statements, fmt } from '../util.js';
import { confusionHTML, rocSVG, rocPoints, tableHTML } from '../svg.js';

const METRICS = {
  precision: { name: 'precision', def: 'TP/(TP+FP)', f: (c) => new Frac(c.TP, c.TP + c.FP), w: (c) => new Frac(c.TP, c.TP + c.FN) },
  recall: { name: 'recall (true positive rate)', def: 'TP/(TP+FN)', f: (c) => new Frac(c.TP, c.TP + c.FN), w: (c) => new Frac(c.TP, c.TP + c.FP) },
  fpr: { name: 'false positive rate', def: 'FP/(FP+TN)', f: (c) => new Frac(c.FP, c.FP + c.TN), w: (c) => new Frac(c.FP, c.FP + c.TP) },
  accuracy: { name: 'accuracy', def: '(TP+TN)/N', f: (c) => new Frac(c.TP + c.TN, c.N), w: (c) => new Frac(c.FP + c.FN, c.N) },
  error: { name: 'error rate', def: '(FP+FN)/N', f: (c) => new Frac(c.FP + c.FN, c.N), w: (c) => new Frac(c.TP + c.TN, c.N) },
  specificity: { name: 'specificity (true negative rate)', def: 'TN/(TN+FP)', f: (c) => new Frac(c.TN, c.TN + c.FP), w: (c) => new Frac(c.FP, c.TN + c.FP) },
  f1: { name: '$F_1$ score', def: '2TP/(2TP+FP+FN)', f: (c) => new Frac(2 * c.TP, 2 * c.TP + c.FP + c.FN), w: (c) => new Frac(c.TP, c.TP + c.FP + c.FN) },
};

const SCEN = [['a virus infection', 'infected', 'healthy'], ['spam', 'spam', 'not spam'], ['fraud', 'fraudulent', 'legitimate'], ['chronic kidney disease', 'CKD = 1', 'CKD = 0']];

function cm2(r) {
  const c = { TP: r.int(20, 150), FN: r.int(3, 40), FP: r.int(3, 40), TN: r.int(20, 150) };
  c.N = c.TP + c.FN + c.FP + c.TN; return c;
}

function scoredSet(r) {
  const P = r.int(3, 5), N = r.int(3, 5);
  const vals = r.sample(Array.from({ length: 19 }, (_, i) => (i + 1) * 5), P + N).map((v) => v / 100);
  const labels = r.shuffle([...Array(P).fill(1), ...Array(N).fill(0)]);
  const idx = vals.map((_, i) => i).sort((a, b) => vals[b] - vals[a]);
  return { scores: idx.map((i) => vals[i]), labels: idx.map((i) => labels[i]), P, N };
}
const scoreTable = (d) => tableHTML(['Observation', ...d.scores.map((_, i) => i + 1)], [['Score', ...d.scores.map((s) => s.toFixed(2))], ['True class', ...d.labels.map((l) => (l ? '<strong>+</strong>' : '−'))]], { rowHead: true, caption: 'Classifier scores (higher = more likely positive)' });

export default [
  {
    id: 'eval-two-metrics', topic: 'eval', title: 'Two metrics from a confusion matrix',
    make(r) {
      const c = cm2(r);
      const [a, b] = r.sample(Object.keys(METRICS), 2);
      const ca = METRICS[a].f(c), wa = METRICS[a].w(c), cb = METRICS[b].f(c), wb = METRICS[b].w(c);
      if (ca.eq(wa) || cb.eq(wb)) return null;
      const s = r.pick(SCEN);
      const opt = (x, y) => `${METRICS[a].name} $= ${x.tex()}$, ${METRICS[b].name} $= ${y.tex()}$`;
      return mcq(r, {
        topic: 'eval', title: 'Two metrics from a confusion matrix',
        fig: confusionHTML([[c.TP, c.FN], [c.FP, c.TN]], ['positive', 'negative']),
        prompt: `A classifier detects ${s[0]} (positive: ${s[1]}; negative: ${s[2]}). Its confusion matrix on a test set is shown. What are the ${METRICS[a].name} and the ${METRICS[b].name}?`,
        correct: opt(ca, cb), distractors: [opt(ca, wb), opt(wa, cb), opt(wa, wb)],
        explanation: `TP $=${c.TP}$, FN $=${c.FN}$, FP $=${c.FP}$, TN $=${c.TN}$, $N=${c.N}$. ${METRICS[a].name} $= ${METRICS[a].def} = ${ca.tex()}$; ${METRICS[b].name} $= ${METRICS[b].def} = ${cb.tex()}$.`,
      });
    },
  },
  {
    id: 'eval-multiclass', topic: 'eval', title: 'Multi-class confusion matrix',
    make(r) {
      const K = r.pick([3, 4]);
      const balanced = r.chance(0.5);
      const sizes = Array.from({ length: K }, () => (balanced ? 200 : r.pick([80, 150, 300, 500])));
      if (!balanced && new Set(sizes).size < 2) return null;
      const M = sizes.map((n) => { const row = Array(K).fill(0); return row; });
      const a = r.int(0, K - 1); let b = r.int(0, K - 1); if (b === a) b = (a + 1) % K;
      sizes.forEach((n, i) => {
        let left = n;
        for (let j = 0; j < K; j++) if (j !== i) { const v = i === a && j === b ? Math.round(n * (0.1 + r.next() * 0.1)) : r.int(0, Math.round(n * 0.03)); M[i][j] = v; left -= v; }
        M[i][i] = left;
      });
      const N = sizes.reduce((s, v) => s + v, 0), off = N - M.reduce((s, row, i) => s + row[i], 0);
      const k = r.int(0, K - 1), rs = sizes[k], cs = M.reduce((s, row) => s + row[k], 0);
      if (M[b][a] >= M[a][b] || cs === rs) return null;
      const T = [
        { g: 0, s: `The error rate of the classifier is $\\frac{${off}}{${N}}$.`, why: 'Sum of the off-diagonal cells over all observations.' },
        { g: 1, s: `The main confusion is observations of class ${a + 1} being classified as class ${b + 1}.`, why: `${M[a][b]} is the largest off-diagonal cell.` },
        { g: 2, s: balanced ? 'The data has no class-imbalance problem.' : 'The classes are not equally represented in the test data.', why: `Class sizes: ${sizes.join(', ')}.` },
        { g: 3, s: `The recall of class ${k + 1} is $${new Frac(M[k][k], rs).tex()}$.`, why: `Diagonal over row sum: ${M[k][k]}/${rs}.` },
      ];
      const F = [
        { g: 0, s: `The error rate of the classifier is $\\frac{${N - off}}{${N}}$.`, why: 'That is the accuracy.' },
        { g: 1, s: `The main confusion is observations of class ${b + 1} being classified as class ${a + 1}.`, why: `Only ${M[b][a]} such cases; the reverse has ${M[a][b]}.` },
        { g: 2, s: balanced ? 'The classification problem has class-imbalance issues that should be addressed.' : 'Every class has the same number of observations.', why: `Class sizes: ${sizes.join(', ')}.` },
        { g: 3, s: `The recall of class ${k + 1} is $${new Frac(M[k][k], cs).tex()}$.`, why: `That divides by the column sum (precision); recall uses the row sum ${rs}.` },
      ];
      return statements(r, { topic: 'eval', title: 'Multi-class confusion matrix', fig: confusionHTML(M, M.map((_, i) => `class ${i + 1}`)), lead: 'The figure gives the confusion matrix of a classifier (rows: actual class).', trues: T, falses: F });
    },
  },
  {
    id: 'eval-auc', topic: 'eval', title: 'AUC from scores',
    make(r) {
      const d = scoredSet(r);
      let good = 0;
      d.scores.forEach((s, i) => { if (d.labels[i]) d.scores.forEach((t, j) => { if (!d.labels[j] && s > t) good++; }); });
      const PN = d.P * d.N, auc = new Frac(good, PN);
      if (good === PN || good === 0) return null;
      const acc = new Frac(d.scores.filter((s, i) => (s >= 0.5) === !!d.labels[i]).length, d.P + d.N);
      const pool = [new Frac(PN - good, PN), acc, new Frac(Math.min(good + 1, PN), PN), new Frac(Math.max(good - 1, 0), PN), new Frac(good, (d.P + d.N) ** 2 / 4 | 0 || 1), new Frac(d.P, d.P + d.N)];
      return mcq(r, {
        topic: 'eval', title: 'AUC from scores', fig: scoreTable(d),
        prompt: 'A classifier assigns the scores shown to a test set. An ROC curve is drawn by lowering the threshold from above the highest score to below the lowest. What is the area under the ROC curve (AUC)?',
        correct: `$\\text{AUC} = ${auc.tex()}$`, distractors: pool.map((p) => `$\\text{AUC} = ${p.tex()}$`),
        explanation: `<div class="row"><div class="mini">${rocSVG(rocPoints(d.scores, d.labels))}</div><p>Each step up is a positive (size $\\frac1{${d.P}}$), each step right a negative (size $\\frac1{${d.N}}$). Equivalently, AUC is the fraction of (positive, negative) pairs where the positive scores higher: $\\frac{${good}}{${d.P}\\cdot${d.N}} = ${auc.tex()}$.</p></div>`,
      });
    },
  },
  {
    id: 'eval-threshold', topic: 'eval', title: 'TPR and FPR at a threshold',
    make(r) {
      const d = scoredSet(r);
      const t = r.pick(d.scores.slice(1, -1));
      const pred = d.scores.map((s) => s >= t);
      const TP = pred.filter((p, i) => p && d.labels[i]).length, FP = pred.filter((p, i) => p && !d.labels[i]).length;
      const tpr = new Frac(TP, d.P), fpr = new Frac(FP, d.N);
      const prec = TP + FP ? new Frac(TP, TP + FP) : new Frac(0);
      const pair = (a, b) => `$(\\text{FPR}, \\text{TPR}) = (${a.tex()},\\ ${b.tex()})$`;
      return mcq(r, {
        topic: 'eval', title: 'TPR and FPR at a threshold', fig: scoreTable(d),
        prompt: `Observations with score $\\ge ${t.toFixed(2)}$ are classified as positive. Which point of the ROC curve does this threshold give?`,
        correct: pair(fpr, tpr), distractors: [pair(tpr, fpr), pair(new Frac(1).sub(prec), prec), pair(new Frac(d.N - FP, d.N), tpr), pair(fpr, new Frac(d.P - TP, d.P)), pair(new Frac(FP, d.P + d.N), new Frac(TP, d.P + d.N))],
        explanation: `With threshold ${t.toFixed(2)}: TP $=${TP}$ of ${d.P} positives, FP $=${FP}$ of ${d.N} negatives. $\\text{TPR} = ${tpr.tex()}$, $\\text{FPR} = ${fpr.tex()}$.`,
      });
    },
  },
  {
    id: 'eval-roc-statements', topic: 'eval', title: 'Reading an ROC curve',
    make(r) {
      const d = scoredSet(r);
      const pts = rocPoints(d.scores, d.labels);
      let good = 0; d.scores.forEach((s, i) => { if (d.labels[i]) d.scores.forEach((t, j) => { if (!d.labels[j] && s > t) good++; }); });
      const auc = good / (d.P * d.N);
      if (auc === 1 || auc === 0 || Math.abs(auc - 0.5) < 0.05) return null;
      const mid = pts[Math.floor(pts.length / 2)];
      if (Math.abs(mid.tpr - mid.fpr) < 1e-9) return null;
      const T = [
        { g: 'auc', s: `The AUC is ${auc > 0.5 ? 'larger' : 'smaller'} than that of random guessing.`, why: `AUC $= ${fmt(auc, 3)}$; random gives 0.5.` },
        { s: 'The curve starts at (0, 0) for a threshold above the highest score.', why: 'Everything is predicted negative.' },
        { g: 'pt', s: `There is a threshold with FPR $= ${fmt(mid.fpr, 2)}$ and TPR $= ${fmt(mid.tpr, 2)}$.`, why: 'That point lies on the curve.' },
        { s: `The test set contains ${d.P} positive and ${d.N} negative observations.`, why: `Vertical steps are $1/${d.P}$, horizontal steps $1/${d.N}$.` },
      ];
      const F = [
        { g: 'auc', s: `The AUC is ${auc > 0.5 ? 'smaller' : 'larger'} than that of random guessing.`, why: `AUC $= ${fmt(auc, 3)}$.` },
        { s: 'The curve plots precision against recall.', why: 'ROC plots TPR against FPR.' },
        { g: 'pt', s: `There is a threshold with FPR $= ${fmt(mid.tpr, 2)}$ and TPR $= ${fmt(mid.fpr, 2)}$.`, why: 'Swapped coordinates; this point is not on the curve.' },
        { s: 'The AUC depends on which single threshold we choose.', why: 'It summarises all thresholds.' },
      ];
      if (pts.some((p) => Math.abs(p.fpr - mid.tpr) < 1e-9 && Math.abs(p.tpr - mid.fpr) < 1e-9)) return null;
      return statements(r, { topic: 'eval', title: 'Reading an ROC curve', fig: `<div class="mini">${rocSVG(pts)}</div>`, lead: 'The figure shows the ROC curve of a scoring classifier on a test set (TPR against FPR).', trues: T, falses: F });
    },
  },
];
