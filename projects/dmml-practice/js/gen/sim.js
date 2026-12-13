import { Frac, sqrtTex, isSquare, fmt, mcq, statements, vecTex, rowTex } from '../util.js';
import { tableHTML } from '../svg.js';

const binVec = (r, n) => Array.from({ length: n }, () => (r.chance(0.5) ? 1 : 0));
function counts(x, y) {
  const c = { f11: 0, f00: 0, f10: 0, f01: 0 };
  x.forEach((v, i) => { c[`f${v}${y[i]}`]++; });
  return c;
}
const ones = (v) => v.filter(Boolean).length;
const cosTex = (f11, a, b) => {
  if (f11 === 0) return '0';
  if (isSquare(a * b)) return new Frac(f11, Math.sqrt(a * b)).tex();
  return `\\frac{${f11}}{${sqrtTex(a * b)}}`;
};

const DEF_TEX = String.raw`$$\text{SMC}=\frac{f_{11}+f_{00}}{f_{11}+f_{10}+f_{01}+f_{00}},\quad J=\frac{f_{11}}{f_{11}+f_{10}+f_{01}},\quad \cos(\mathbf x,\mathbf y)=\frac{\mathbf x^T\mathbf y}{\|\mathbf x\|\,\|\mathbf y\|}$$`;

export default [
  {
    id: 'sim-binary', topic: 'sim', title: 'Binary similarity',
    make(r) {
      const n = r.int(6, 10);
      const x = binVec(r, n), y = binVec(r, n), c = counts(x, y);
      if (c.f11 < 1 || c.f00 < 1 || c.f10 + c.f01 < 2) return null;
      const a = ones(x), b = ones(y);
      const m = r.pick(['SMC', 'J', 'cos', 'ham', 'euc']);
      const smc = new Frac(c.f11 + c.f00, n), J = new Frac(c.f11, c.f11 + c.f10 + c.f01);
      const v = {
        SMC: smc.tex(), J: J.tex(), cos: cosTex(c.f11, a, b), ham: String(c.f10 + c.f01), euc: sqrtTex(c.f10 + c.f01),
      };
      const names = { SMC: 'Simple Matching Coefficient', J: 'Jaccard coefficient', cos: 'cosine similarity', ham: 'Hamming (Manhattan, $L_1$) distance', euc: 'Euclidean distance' };
      const pool = [v.SMC, v.J, v.cos, v.ham, v.euc, new Frac(c.f11, n).tex(), new Frac(c.f10 + c.f01, n).tex(), new Frac(c.f11, c.f10 + c.f01).tex(), new Frac(c.f00, n).tex(), String(c.f11), sqrtTex(c.f11 + c.f00), new Frac(c.f11, a + b).tex()];
      const q = mcq(r, {
        topic: 'sim', title: 'Binary similarity',
        prompt: `Let $\\mathbf x = ${rowTex(x)}$ and $\\mathbf y = ${rowTex(y)}$ be two binary vectors. What is the ${names[m]} between $\\mathbf x$ and $\\mathbf y$?`,
        correct: `$${v[m]}$`, distractors: r.shuffle(pool.filter((p) => p !== v[m])).map((p) => `$${p}$`),
        explanation: `Count the four frequencies: $f_{11}=${c.f11}$, $f_{00}=${c.f00}$, $f_{10}=${c.f10}$, $f_{01}=${c.f01}$ (and $\\|\\mathbf x\\|^2=${a}$, $\\|\\mathbf y\\|^2=${b}$).${DEF_TEX}So $\\text{SMC}=${v.SMC}$, $J=${v.J}$, $\\cos=${v.cos}$. The Hamming distance counts mismatches: ${v.ham}; the Euclidean distance is its square root: $${v.euc}$.`,
      });
      return q;
    },
  },
  {
    id: 'sim-average', topic: 'sim', title: 'Averaged similarity',
    make(r) {
      const n = r.int(6, 9);
      const x = binVec(r, n), y = binVec(r, n), c = counts(x, y);
      const a = ones(x), b = ones(y);
      if (c.f11 < 1 || c.f00 < 1 || c.f10 + c.f01 < 1 || !isSquare(a * b)) return null;
      const smc = new Frac(c.f11 + c.f00, n), J = new Frac(c.f11, c.f11 + c.f10 + c.f01), cos = new Frac(c.f11, Math.sqrt(a * b));
      const t = smc.add(J).add(cos).div(3);
      const wrong = [
        smc.add(smc).add(cos).div(3), // J computed with 00 matches
        smc.add(J).add(new Frac(c.f11, a * b)).div(3), // cos without sqrt
        smc.add(J).add(cos).div(2),
        new Frac(c.f11, n).add(J).add(cos).div(3), // SMC with only 11 matches
        smc.add(new Frac(c.f11, n)).add(cos).div(3),
        smc.add(J).add(new Frac(c.f11, a + b)).div(3),
      ];
      return mcq(r, {
        topic: 'sim', title: 'Averaged similarity',
        prompt: `Let $\\mathbf x = ${rowTex(x)}$ and $\\mathbf y = ${rowTex(y)}$. We estimate their similarity robustly as the average of the SMC, the Jaccard similarity and the cosine similarity: $$t = \\tfrac13\\left[\\text{SMC}(\\mathbf x,\\mathbf y)+J(\\mathbf x,\\mathbf y)+\\cos(\\mathbf x,\\mathbf y)\\right].$$ What is $t$?`,
        correct: `$t = ${t.tex()}$`, distractors: wrong.map((w) => `$t = ${w.tex()}$`),
        explanation: `$f_{11}=${c.f11}$, $f_{00}=${c.f00}$, mismatches $=${c.f10 + c.f01}$. $\\text{SMC}=${smc.tex()}$, $J=\\frac{${c.f11}}{${n}-${c.f00}}=${J.tex()}$, $\\cos=\\frac{${c.f11}}{\\sqrt{${a}}\\sqrt{${b}}}=${cos.tex()}$. Average: $t=${t.tex()}$.`,
      });
    },
  },
  {
    id: 'sim-minkowski', topic: 'sim', title: 'Minkowski distances',
    make(r) {
      const d = r.int(3, 5);
      const x = Array.from({ length: d }, () => r.int(-4, 5)), y = Array.from({ length: d }, () => r.int(-4, 5));
      const diff = x.map((v, i) => Math.abs(v - y[i]));
      if (diff.filter(Boolean).length < 2) return null;
      const L1 = diff.reduce((s, v) => s + v, 0), L2s = diff.reduce((s, v) => s + v * v, 0), Li = Math.max(...diff);
      const which = r.pick(['1', '2', '\\infty']);
      const val = { 1: String(L1), 2: sqrtTex(L2s), '\\infty': String(Li) };
      const pool = [String(L1), sqrtTex(L2s), String(Li), String(L2s), sqrtTex(L1), String(Math.min(...diff.filter(Boolean))), String(Math.abs(x.reduce((s, v) => s + v, 0) - y.reduce((s, v) => s + v, 0)))];
      return mcq(r, {
        topic: 'sim', title: 'Minkowski distances',
        prompt: `The Minkowski distance is $d_r(\\mathbf x,\\mathbf y)=\\left(\\sum_k |x_k-y_k|^r\\right)^{1/r}$. For $\\mathbf x=${rowTex(x)}$ and $\\mathbf y=${rowTex(y)}$, what is $d_{${which}}(\\mathbf x,\\mathbf y)$?`,
        correct: `$${val[which]}$`, distractors: pool.filter((p) => p !== val[which]).map((p) => `$${p}$`),
        explanation: `Absolute differences: $${rowTex(diff)}$. $r=1$ (Manhattan): sum $=${L1}$. $r=2$ (Euclidean): $\\sqrt{${L2s}}=${sqrtTex(L2s)}$. $r=\\infty$ (supremum): the largest difference $=${Li}$.`,
      });
    },
  },
  {
    id: 'sim-cosine-corr', topic: 'sim', title: 'Cosine and correlation',
    make(r) {
      const d = r.int(4, 5);
      const x = Array.from({ length: d }, () => r.int(0, 6)), y = Array.from({ length: d }, () => r.int(0, 6));
      const mx = x.reduce((s, v) => s + v, 0) / d, my = y.reduce((s, v) => s + v, 0) / d;
      const dot = x.reduce((s, v, i) => s + v * y[i], 0), nx = Math.hypot(...x), ny = Math.hypot(...y);
      if (!nx || !ny) return null;
      const sxy = x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0), sxx = x.reduce((s, v) => s + (v - mx) ** 2, 0), syy = y.reduce((s, v) => s + (v - my) ** 2, 0);
      if (!sxx || !syy) return null;
      const cos = dot / (nx * ny), corr = sxy / Math.sqrt(sxx * syy);
      const ask = r.pick(['cos', 'corr']);
      const val = ask === 'cos' ? cos : corr;
      const pool = [cos, corr, -corr, 1 - cos, dot / (d * d), sxy / (d - 1), dot / (nx + ny)];
      if (Math.abs(cos - corr) < 0.02) return null;
      return mcq(r, {
        topic: 'sim', title: 'Cosine and correlation',
        prompt: `Let $\\mathbf x=${rowTex(x)}$ and $\\mathbf y=${rowTex(y)}$. What is the ${ask === 'cos' ? 'cosine similarity $\\cos(\\mathbf x,\\mathbf y)=\\frac{\\mathbf x^T\\mathbf y}{\\|\\mathbf x\\|\\|\\mathbf y\\|}$' : "Pearson correlation $\\operatorname{corr}(\\mathbf x,\\mathbf y)=\\frac{s_{xy}}{s_x s_y}$"} (rounded to 3 decimals)?`,
        correct: `$${fmt(val, 3)}$`, distractors: pool.map((p) => `$${fmt(p, 3)}$`),
        explanation: `$\\mathbf x^T\\mathbf y=${dot}$, $\\|\\mathbf x\\|=${fmt(nx, 3)}$, $\\|\\mathbf y\\|=${fmt(ny, 3)}$, so $\\cos=${fmt(cos, 3)}$. For the correlation first subtract the means $\\bar x=${fmt(mx, 2)}$, $\\bar y=${fmt(my, 2)}$: $\\sum(x-\\bar x)(y-\\bar y)=${fmt(sxy, 3)}$, $\\sum(x-\\bar x)^2=${fmt(sxx, 3)}$, $\\sum(y-\\bar y)^2=${fmt(syy, 3)}$, giving $\\operatorname{corr}=${fmt(corr, 3)}$. Cosine works on the raw vectors; correlation on the mean-centred ones.`,
      });
    },
  },
  {
    id: 'sim-smc-euclid', topic: 'sim', title: 'SMC and Euclidean distance',
    make(r) {
      const n = r.pick([8, 9, 10, 12, 16, 20, 25]);
      const mism = r.int(1, n - 1);
      const smc = new Frac(n - mism, n);
      const dir = r.chance(0.5);
      if (dir) {
        return mcq(r, {
          topic: 'sim', title: 'SMC and Euclidean distance',
          prompt: `Two binary vectors with $n=${n}$ attributes have $\\text{SMC} = ${smc.tex()}$. What is their Euclidean distance?`,
          correct: `$${sqrtTex(mism)}$`, distractors: [String(mism), sqrtTex(n - mism), `${sqrtTex(n)}`, new Frac(mism, n).tex(), sqrtTex(mism + 1)].map((s) => `$${s}$`),
          explanation: `For 0/1 vectors every mismatch contributes $1$ to the squared distance, so $d^2 = n(1-\\text{SMC}) = ${mism}$ and $d=\\sqrt{n-n\\cdot\\text{SMC}}=${sqrtTex(mism)}$.`,
        });
      }
      return mcq(r, {
        topic: 'sim', title: 'SMC and Euclidean distance',
        prompt: `Two binary vectors with $n=${n}$ attributes have Euclidean distance $${sqrtTex(mism)}$. What is their Simple Matching Coefficient?`,
        correct: `$${smc.tex()}$`, distractors: [new Frac(mism, n).tex(), new Frac(n - mism, n + mism).tex(), new Frac(Math.max(1, n - Math.round(Math.sqrt(mism))), n).tex(), new Frac(n - mism, n - 1).tex(), new Frac(n - 2 * mism > 0 ? n - 2 * mism : 1, n).tex()].map((s) => `$${s}$`),
        explanation: `$d^2$ counts the mismatching positions: ${mism}. So $\\text{SMC} = 1 - \\frac{d^2}{n} = 1-\\frac{${mism}}{${n}} = ${smc.tex()}$.`,
      });
    },
  },
  {
    id: 'sim-ordinal', topic: 'sim', title: 'Ordinal dissimilarity',
    make(r) {
      const scales = [['poor', 'fair', 'OK', 'good', 'wonderful'], ['very low', 'low', 'medium', 'high', 'very high'], ['XS', 'S', 'M', 'L', 'XL', 'XXL'], ['bronze', 'silver', 'gold'], ['never', 'rarely', 'sometimes', 'often', 'always'], ['strongly disagree', 'disagree', 'neutral', 'agree', 'strongly agree']];
      const s = r.pick(scales), n = s.length;
      const p = r.int(0, n - 1); let q = r.int(0, n - 1); if (p === q) q = (q + 1) % n;
      const d = new Frac(Math.abs(p - q), n - 1), sim = new Frac(1).sub(d);
      const askSim = r.chance(0.5);
      const ans = askSim ? sim : d;
      return mcq(r, {
        topic: 'sim', title: 'Ordinal dissimilarity',
        prompt: `An ordinal attribute takes the values ${s.map((v) => `<em>${v}</em>`).join(' &lt; ')}. Mapping them to the integers $0,\\dots,n-1$, what is the ${askSim ? 'similarity' : 'dissimilarity'} between <em>${s[p]}</em> and <em>${s[q]}</em>?`,
        correct: `$${ans.tex()}$`,
        distractors: [askSim ? d : sim, new Frac(Math.abs(p - q), n), new Frac(n - Math.abs(p - q), n), new Frac(1), new Frac(0), new Frac(Math.abs(p - q) + 1, n)].map((f) => `$${f.tex()}$`),
        explanation: `Map to integers (${s.map((v, i) => `${v} = ${i}`).join(', ')}). Dissimilarity $d = \\frac{|p-q|}{n-1} = \\frac{${Math.abs(p - q)}}{${n - 1}} = ${d.tex()}$ and similarity $s = 1-d = ${sim.tex()}$. Note that this assumes equal intervals between categories.`,
      });
    },
  },
  {
    id: 'sim-table', topic: 'sim', title: 'SMC and Jaccard in a table',
    make(r) {
      const words = ['Goal', 'Match', 'Coach', 'Vote', 'Party', 'Policy', 'Stock', 'Market', 'Bank', 'Rain', 'Storm', 'Climate'];
      const m = 8, N = 5;
      const attrs = r.sample(words, m);
      const D = Array.from({ length: N }, () => binVec(r, m));
      const pairs = [];
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        const c = counts(D[i], D[j]); const den = c.f11 + c.f10 + c.f01;
        if (!den) return null;
        pairs.push({ i, j, c, smc: new Frac(c.f11 + c.f00, m), J: new Frac(c.f11, den) });
      }
      const maxS = pairs.reduce((a, p) => (p.smc.v > a.v ? p.smc : a), pairs[0].smc);
      if (pairs.some((p) => p.smc.v === 1)) return null;
      const maxJ = pairs.reduce((a, p) => (p.J.v > a.v ? p.J : a), pairs[0].J);
      const all00 = pairs.every((p) => p.c.f00 > 0);
      const pr = r.pick(pairs), pr2 = r.pick(pairs.filter((p) => p !== pr));
      const bump = (f, k) => new Frac(f.n + k, f.d);
      const T = [], F = [];
      const pushTF = (cond, s, why, g) => (cond ? T : F).push({ s, why, g });
      pushTF(true, `The maximal SMC between any two documents is $${maxS.tex()}$.`, 'Check all pairs.', 'maxS');
      F.push({ g: 'maxS', s: `The maximal SMC between any two documents is $${(maxS.n < m ? bump(maxS, 1) : bump(maxS, -1)).tex()}$.`, why: `The maximum is $${maxS.tex()}$.` });
      pushTF(true, `The maximal Jaccard coefficient between any two documents is $${maxJ.tex()}$.`, 'Check all pairs.', 'maxJ');
      const wrongJ = new Frac(Math.min(maxJ.n + 1, maxJ.d), maxJ.d); if (!wrongJ.eq(maxJ)) F.push({ g: 'maxJ', s: `The maximal Jaccard coefficient between any two documents is $${wrongJ.tex()}$.`, why: `The maximum is $${maxJ.tex()}$.` });
      T.push({ s: `The Jaccard coefficient between document ${pr.i + 1} and document ${pr.j + 1} is $${pr.J.tex()}$.`, why: `$f_{11}=${pr.c.f11}$ out of $${pr.c.f11 + pr.c.f10 + pr.c.f01}$ non-00 positions.` });
      const wj = new Frac(pr2.c.f11 + 1, pr2.c.f11 + pr2.c.f10 + pr2.c.f01 + 1);
      if (!wj.eq(pr2.J)) F.push({ s: `The Jaccard coefficient between document ${pr2.i + 1} and document ${pr2.j + 1} is $${wj.tex()}$.`, why: `It is $${pr2.J.tex()}$.` });
      T.push({ s: `The SMC between document ${pr2.i + 1} and document ${pr2.j + 1} is $${pr2.smc.tex()}$.`, why: `${pr2.c.f11 + pr2.c.f00} of ${m} positions match.` });
      F.push({ s: `The SMC between document ${pr.i + 1} and document ${pr.j + 1} is $${pr.J.tex()}$.`, why: `That is the Jaccard value; SMC $=${pr.smc.tex()}$.` });
      pushTF(all00, 'For any two documents, the SMC between them is strictly larger than their Jaccard coefficient.', all00 ? 'Every pair has at least one 00 match.' : 'Some pair has no 00 match, so SMC = Jaccard there.', 'smcj');
      F.push({ g: 'smcj', s: 'For some pair of documents the Jaccard coefficient is larger than the SMC.', why: 'SMC ≥ Jaccard always holds for binary data.' });
      const tab = tableHTML(['Doc', ...attrs], D.map((row, i) => [`#${i + 1}`, ...row]), { rowHead: true, caption: 'Occurrence (1) or absence (0) of eight keywords in five documents' });
      return statements(r, {
        topic: 'sim', title: 'SMC and Jaccard in a table', fig: tab,
        lead: 'The Simple Matching Coefficient (SMC) divides the number of matching values by the number of attributes; the Jaccard coefficient ignores 00 matches in numerator and denominator.',
        trues: T, falses: F,
        explanation: `All pairs: ${pairs.map((p) => `(${p.i + 1},${p.j + 1}): SMC $${p.smc.tex()}$, $J=${p.J.tex()}$`).join('; ')}.`,
      });
    },
  },
];
