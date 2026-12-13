import { mcq, statements, fmt, matTex, rowTex, Frac } from '../util.js';
import { scatterSVG } from '../svg.js';

// Jacobi eigen-decomposition of a symmetric matrix. Returns {values, vectors (columns)} sorted desc.
export function eigSym(A0) {
  const n = A0.length; const A = A0.map((r) => r.slice());
  const V = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 100; sweep++) {
    let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i][j] ** 2;
    if (off < 1e-20) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(A[p][q]) < 1e-15) continue;
      const th = (A[q][q] - A[p][p]) / (2 * A[p][q]);
      const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1));
      const c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const akp = A[k][p], akq = A[k][q]; A[k][p] = c * akp - s * akq; A[k][q] = s * akp + c * akq; }
      for (let k = 0; k < n; k++) { const apk = A[p][k], aqk = A[q][k]; A[p][k] = c * apk - s * aqk; A[q][k] = s * apk + c * aqk; }
      for (let k = 0; k < n; k++) { const vkp = V[k][p], vkq = V[k][q]; V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq; }
    }
  }
  const idx = A.map((_, i) => i).sort((a, b) => A[b][b] - A[a][a]);
  return { values: idx.map((i) => A[i][i]), vectors: V.map((row) => idx.map((i) => row[i])) };
}

const r2 = (x) => Math.round(x * 100) / 100;

function gramSchmidt(M) {
  const n = M.length, cols = [];
  for (let j = 0; j < n; j++) {
    let v = M.map((row) => row[j]);
    for (const u of cols) { const d = v.reduce((s, x, i) => s + x * u[i], 0); v = v.map((x, i) => x - d * u[i]); }
    const nv = Math.hypot(...v); cols.push(v.map((x) => x / nv));
  }
  return M.map((_, i) => cols.map((c) => c[i]));
}

// Thresholded claim helper for variance statements.
function claim(r, label, value) {
  const grid = [1, 2, 3, 4, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 97, 99];
  const pct = value * 100;
  const ok = grid.filter((t) => Math.abs(pct - t) >= 1.2 && Math.abs(pct - t) <= 12);
  if (!ok.length) return null;
  const t = r.pick(ok);
  const more = { g: label, s: `${label} account${/s$/.test(label.split(' ').pop()) ? '' : 's'} for more than ${t}% of the variance.`, why: `${label}: ${fmt(pct, 1)}%.` };
  const less = { g: label, s: `${label} account${/s$/.test(label.split(' ').pop()) ? '' : 's'} for less than ${t}% of the variance.`, why: `${label}: ${fmt(pct, 1)}%.` };
  return pct > t ? { t: more, f: less } : { t: less, f: more };
}

export default [
  {
    id: 'pca-variance', topic: 'pca', title: 'Variance explained',
    make(r) {
      const M = r.int(5, 6);
      let s = Array.from({ length: M }, () => r2(0.2 + r.next() * 3)).sort((a, b) => b - a);
      if (new Set(s).size < M) return null;
      const s2 = s.map((v) => v * v), tot = s2.reduce((a, b) => a + b, 0);
      const fr = s2.map((v) => v / tot);
      const cum = (k) => fr.slice(0, k).reduce((a, b) => a + b, 0);
      const k = r.int(2, 3), j = r.int(2, M);
      const cs = [
        claim(r, 'The first principal component', fr[0]),
        claim(r, `The first ${k} principal components`, cum(k)),
        claim(r, 'The last two principal components', fr[M - 1] + fr[M - 2]),
        claim(r, `Principal component ${j}`, fr[j - 1]),
      ].filter(Boolean);
      if (cs.length < 4) return null;
      const sTex = `\\mathbf S = \\operatorname{diag}(${s.map((v) => v.toFixed(2)).join(',\\ ')})`;
      return statements(r, {
        topic: 'pca', title: 'Variance explained',
        lead: `A PCA is carried out on a data set with ${M} attributes: the mean is subtracted and the SVD of the centred data gives the singular values $$${sTex}.$$ The variance explained by a component is proportional to the square of its singular value.`,
        trues: cs.map((c) => c.t), falses: cs.map((c) => c.f),
        explanation: `$\\sum_k \\sigma_k^2 = ${s.map((v) => `${v.toFixed(2)}^2`).join('+')} = ${fmt(tot, 4)}$. Fractions: ${fr.map((f, i) => `PC${i + 1} ${fmt(100 * f, 1)}\\%`).join(', ')}. Cumulative first ${k}: ${fmt(100 * cum(k), 1)}\\%.`.replace(/\\%/g, '%'),
      });
    },
  },
  {
    id: 'pca-cumulative', topic: 'pca', title: 'How many components?',
    make(r) {
      const M = r.int(4, 6);
      const s = Array.from({ length: M }, () => r2(0.2 + r.next() * 3)).sort((a, b) => b - a);
      const s2 = s.map((v) => v * v), tot = s2.reduce((a, b) => a + b, 0);
      const target = r.pick([80, 90, 95]);
      let c = 0, k = 0; while (k < M && (c += s2[k] / tot) * 100 < target) k++;
      const need = k + 1;
      let cAbs = 0, kAbs = 0; const sTot = s.reduce((a, b) => a + b, 0); while (kAbs < M && (cAbs += s[kAbs] / sTot) * 100 < target) kAbs++;
      const wrongAbs = kAbs + 1;
      if (need > M) return null;
      return mcq(r, {
        topic: 'pca', title: 'How many components?',
        prompt: `The singular values of a mean-centred data matrix are $${s.map((v) => v.toFixed(2)).join(',\\ ')}$. What is the smallest number of principal components that together explain at least ${target}% of the variance?`,
        correct: String(need), distractors: r.shuffle([wrongAbs, need + 1, need - 1, 1, M].filter((v) => v >= 1 && v <= M).map(String)).concat(['0', String(M + 1)]),
        explanation: `Variance fractions use $\\sigma_k^2$: ${s2.map((v, i) => `PC${i + 1}: ${fmt(100 * v / tot, 1)}%`).join(', ')}. Cumulative sums reach ${target}% after ${need} components.${wrongAbs !== need ? ` (Using $\\sigma_k$ instead of $\\sigma_k^2$ would wrongly give ${wrongAbs}.)` : ''}`,
      });
    },
  },
  {
    id: 'pca-project', topic: 'pca', title: 'Projection onto principal components',
    make(r) {
      const N = r.pick([3, 4]), M = 3;
      const X = Array.from({ length: N }, () => Array.from({ length: M }, () => r.int(0, 5)));
      const mu = Array.from({ length: M }, (_, j) => X.reduce((s, row) => s + row[j], 0) / N);
      const Xc = X.map((row) => row.map((v, j) => v - mu[j]));
      const C = Array.from({ length: M }, (_, i) => Array.from({ length: M }, (_, j) => Xc.reduce((s, row) => s + row[i] * row[j], 0)));
      const { values, vectors } = eigSym(C);
      if (values[1] < 0.8 || values[0] - values[1] < 0.8) return null;
      const V = vectors.map((row) => row.map(r2));
      const S = values.map((v) => r2(Math.sqrt(Math.max(0, v))));
      const i = r.int(0, N - 1);
      const proj = (x, W, cols = [0, 1]) => cols.map((c) => x.reduce((s, v, k) => s + v * W[k][c], 0));
      const p = proj(Xc[i], V);
      const VT = V[0].map((_, c) => V.map((row) => row[c]));
      const cand = [
        proj(X[i], V), proj(Xc[i], VT), [p[1], p[0]], [p[0], -p[1]], [p[0] / S[0], p[1] / S[1]], proj(Xc[i], V, [0, 2]),
      ];
      const pt = (v) => `$(${fmt(v[0])},\\ ${fmt(v[1])})$`;
      const muTex = mu.map((m) => new Frac(Math.round(m * N), N).tex());
      return mcq(r, {
        topic: 'pca', title: 'Projection onto principal components',
        prompt: `A PCA is carried out on the data matrix $\\mathbf X$ (rows are observations). After subtracting the column means, the SVD $\\tilde{\\mathbf X} = \\mathbf U\\boldsymbol\\Sigma\\mathbf V^T$ gives (rounded) $$\\mathbf X=${matTex(X)},\\quad \\boldsymbol\\Sigma = \\operatorname{diag}(${S.map((v) => v.toFixed(2)).join(',\\ ')}),\\quad \\mathbf V = ${matTex(V, (v) => v.toFixed(2))}.$$ The columns of $\\mathbf V$ are the principal directions. What are the coordinates (two decimals) of the mean-centred observation $\\tilde{\\mathbf x}_${i + 1}$ projected onto the first two principal components?`,
        correct: pt(p), distractors: cand.map(pt),
        explanation: `Column means: $${rowTex(muTex)}$, so $\\tilde{\\mathbf x}_${i + 1} = ${rowTex(Xc[i].map((v) => new Frac(Math.round(v * N), N).tex()))}$. Multiply by the first two <em>columns</em> of $\\mathbf V$: $\\tilde{\\mathbf x}^T\\mathbf v_1 = ${fmt(p[0])}$ and $\\tilde{\\mathbf x}^T\\mathbf v_2 = ${fmt(p[1])}$. Common mistakes: forgetting to centre (${pt(cand[0])}), using rows of $\\mathbf V$, or dividing by the singular values (that gives the row of $\\mathbf U$).`,
      });
    },
  },
  {
    id: 'pca-interpret', topic: 'pca', title: 'Interpreting principal directions',
    make(r) {
      const sets = [['FRESH', 'MILK', 'GROCERY', 'FROZEN', 'PAPER'], ['Height', 'Weight', 'Age', 'Income', 'Sleep'], ['Math', 'Physics', 'History', 'Art', 'Music'], ['Rain', 'Wind', 'Temp', 'Humidity', 'Sun']];
      const names = r.pick(sets), M = 5;
      const A = Array.from({ length: M }, () => Array.from({ length: M }, () => r.normal()));
      const dom = r.int(0, M - 1); A[dom][0] = (r.chance(0.5) ? 1 : -1) * 6;
      const V = gramSchmidt(A).map((row) => row.map(r2));
      const col = (j) => V.map((row) => row[j]);
      const c1 = col(0).map(Math.abs);
      const minI = c1.indexOf(Math.min(...c1));
      const j = r.int(1, 3); const cj = col(j);
      if (cj.some((v) => Math.abs(v) < 0.04)) return null;
      const P = names.filter((_, k) => cj[k] > 0), Nn = names.filter((_, k) => cj[k] < 0);
      if (!P.length || !Nn.length) return null;
      const T = [
        { g: 'pc1', s: `The first principal component mainly captures variation in ${names[dom]}.`, why: `$|V_{${dom + 1},1}| = ${Math.abs(V[dom][0]).toFixed(2)}$ is by far the largest entry of the first column.` },
        { g: 'proj', s: `An object with relatively high ${P.join(', ')} and relatively low ${Nn.join(', ')} has a positive projection onto principal component ${j + 1}.`, why: `Column ${j + 1} is positive for ${P.join(', ')} and negative for ${Nn.join(', ')}.` },
        { g: 'orth', s: 'The columns of $\\mathbf V$ have length one and are mutually orthogonal.', why: '$\\mathbf V$ is orthonormal.' },
        { g: 'rows', s: 'The principal directions are the columns of $\\mathbf V$.', why: 'Projection is $\\tilde{\\mathbf x}^T\\mathbf V$.' },
        { g: 'mean', s: 'An object equal to the mean of the data projects onto the origin of the PCA space.', why: 'Its mean-centred vector is zero.' },
        { g: 'var', s: 'The first principal component explains at least as much variance as the second.', why: 'Singular values are non-increasing.' },
      ];
      const F = [
        { g: 'pc1', s: `The first principal component mainly captures variation in ${names[minI]}.`, why: `Its weight is only $${V[minI][0].toFixed(2)}$.` },
        { g: 'proj', s: `An object with relatively high ${P.join(', ')} and relatively low ${Nn.join(', ')} has a negative projection onto principal component ${j + 1}.`, why: `Positive weights times positive deviations give a positive projection.` },
        { g: 'orth', s: 'The columns of $\\mathbf V$ are not mutually orthonormal.', why: 'They are.' },
        { g: 'rows', s: 'The principal directions are the rows of $\\mathbf V$.', why: 'They are the columns.' },
        { g: 'mean', s: 'An object equal to the mean of the data has a large projection onto the first principal component.', why: 'Its mean-centred vector is zero, so it projects onto the origin.' },
        { g: 'var', s: 'The first principal component explains the least variance.', why: 'It explains the most.' },
        { g: 'pc1', s: `The first principal component shows that most objects have ${V[dom][0] < 0 ? 'low' : 'high'} values of ${names[dom]}.`, why: 'Directions describe variation, not tendencies; the sign of a direction is arbitrary.' },
      ];
      return statements(r, {
        topic: 'pca', title: 'Interpreting principal directions',
        lead: `A PCA on the mean-centred attributes ${names.join(', ')} (in this order) gives the principal directions as the columns of $$\\mathbf V = ${matTex(V, (v) => v.toFixed(2))}.$$`,
        trues: T, falses: F,
      });
    },
  },
  {
    id: 'pca-arrows', topic: 'pca', title: 'Spotting principal directions',
    make(r) {
      const th = r.next() * Math.PI, cx = (r.chance(0.5) ? 1 : -1) * (1 + r.next() * 0.6), cy = 1 + r.next() * 0.6;
      const s1 = 1.1, s2 = 0.28;
      const pts = Array.from({ length: 120 }, () => {
        const a = r.normal() * s1, b = r.normal() * s2;
        return { x: cx + a * Math.cos(th) - b * Math.sin(th), y: cy + a * Math.sin(th) + b * Math.cos(th), c: 0 };
      });
      const L = 2;
      const arrows = (x0, y0, a1, a2) => [a1, a2].map((a) => ({ x0, y0, x1: x0 + L * Math.cos(a), y1: y0 + L * Math.sin(a) }));
      const rng = { xr: [cx - 3.2, cx + 3.2], yr: [cy - 3.2, cy + 3.2], W: 300, H: 300, dots: true };
      const fig = (arr) => `<div class="mini optfig">${scatterSVG(pts, { ...rng, arrows: arr })}</div>`;
      const correct = { html: fig(arrows(cx, cy, th, th + Math.PI / 2)), key: 'c' };
      const ds = [
        { html: fig(arrows(cx, cy, th + Math.PI / 4, th + 3 * Math.PI / 4)), key: 'rot' },
        { html: fig(arrows(cx, cy, th, th + Math.PI / 3)), key: 'nonorth' },
        { html: fig(arrows(0, 0, th, th + Math.PI / 2)), key: 'origin' },
      ];
      return mcq(r, {
        topic: 'pca', title: 'Spotting principal directions',
        prompt: 'A PCA is applied to the data shown (gray points). Which plot shows the correct principal directions of the two principal components (black arrows)?',
        correct, distractors: ds,
        explanation: 'Principal directions start at the mean of the data, are orthogonal, and the first one points along the direction of largest spread. Plots with non-orthogonal arrows, arrows from the origin instead of the mean, or arrows rotated away from the long axis are wrong.',
      });
    },
  },
];
