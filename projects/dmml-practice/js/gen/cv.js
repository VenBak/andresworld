import { mcq, fmt } from '../util.js';

const binom = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return c; };
const cdf = (n, k) => { let s = 0; for (let i = 0; i <= k; i++) s += binom(n, i); return s / 2 ** n; };

export default [
  {
    id: 'cv-nested-budget', topic: 'cv', title: 'Budget for nested cross-validation',
    make(r) {
      const L = r.int(2, 5), B = r.pick([60, 80, 100, 120, 150, 200]);
      const cnt = (o, i) => o * (i * L + 1);
      const pairs = [];
      for (let o = 2; o <= 15; o++) for (let i = 2; i <= 12; i++) { const c = cnt(o, i); if (c >= 0.75 * B && c <= 1.3 * B) pairs.push([o, i, c]); }
      const pick = r.sample(pairs, 4);
      if (pick.length < 4 || new Set(pick.map((p) => p[2])).size < 4) return null;
      const ok = pick.filter((p) => p[2] <= B);
      if (!ok.length || ok.length === 4) return null;
      const best = ok.reduce((a, p) => (p[2] > a[2] ? p : a));
      const lab = (p) => `$K_\\text{out}=${p[0]},\\ K_\\text{in}=${p[1]}$`;
      return mcq(r, {
        topic: 'cv', title: 'Budget for nested cross-validation',
        prompt: `We use nested cross-validation to choose among ${L} hyperparameter settings (inner $K_\\text{in}$-fold loop) and to estimate the generalization error (outer $K_\\text{out}$-fold loop). In each outer fold, after selecting the setting, one model is trained on all of that fold's training data and evaluated on its validation set. We can train at most ${B} models. Which option trains the most models while staying within budget?`,
        correct: lab(best), distractors: pick.filter((p) => p !== best).map(lab),
        explanation: `Models trained $= K_\\text{out}(K_\\text{in}\\cdot L + 1)$ with $L=${L}$: ${pick.map((p) => `${p[0]}·(${p[1]}·${L}+1) = ${p[2]}`).join('; ')}. The largest count $\\le ${B}$ is ${best[2]}.`,
      });
    },
  },
  {
    id: 'cv-model-count', topic: 'cv', title: 'How many models are trained?',
    make(r) {
      const v = r.pick(['kfold', 'loo']);
      const L = r.int(2, 6);
      if (v === 'kfold') {
        const K = r.pick([5, 10]);
        const a = K * L + 1;
        return mcq(r, {
          topic: 'cv', title: 'How many models are trained?',
          prompt: `To choose among ${L} settings of a hyperparameter we run ${K}-fold cross-validation for every setting, and finally retrain the selected setting on all data. How many models are trained in total?`,
          correct: String(a), distractors: [K * L, K + L, (K + 1) * L, K * (L + 1), K + L + 1].map(String),
          explanation: `${K} folds × ${L} settings $= ${K * L}$ models, plus 1 final model: ${a}.`,
        });
      }
      const N = r.pick([50, 120, 200, 1000]);
      return mcq(r, {
        topic: 'cv', title: 'How many models are trained?',
        prompt: `We compare ${L} hyperparameter settings with leave-one-out cross-validation on $N=${N}$ observations. How many models are trained (without a final retraining)?`,
        correct: String(N * L), distractors: [N, N + L, (N - 1) * L, 10 * L, N * (L + 1)].map(String),
        explanation: `Leave-one-out is $N$-fold CV: ${N} models per setting, so ${N}·${L} $= ${N * L}$.`,
      });
    },
  },
  {
    id: 'cv-train-size', topic: 'cv', title: 'Training set size in K-fold CV',
    make(r) {
      const K = r.pick([4, 5, 8, 10]), N = K * r.int(20, 120);
      return mcq(r, {
        topic: 'cv', title: 'Training set size in K-fold CV',
        prompt: `We run ${K}-fold cross-validation on $N=${N}$ observations. On how many observations is each model trained?`,
        correct: String((N * (K - 1)) / K), distractors: [N / K, N, N - 1, (N * (K - 1)) / K - 1, N - 2 * (N / K)].map(String),
        explanation: `Each fold holds $N/K = ${N / K}$ observations out for testing, so each model trains on $${N} - ${N / K} = ${(N * (K - 1)) / K}$.`,
      });
    },
  },
  {
    id: 'cv-sign-test', topic: 'cv', title: 'Sign test',
    make(r) {
      const d = r.int(5, 20), k = r.int(0, d);
      const lo = Math.min(k, d - k);
      const p2 = Math.min(1, 2 * cdf(d, lo)), p1 = cdf(d, lo);
      if (Math.abs(p2 - 0.05) < 0.005) return null;
      const n = r.pick([100, 150, 200, 250]);
      const sig = (p) => (p < 0.05 ? 'significant' : 'not significant');
      const opt = (p, s) => `$p \\approx ${fmt(p, 3)}$, so the difference is ${s} at $\\alpha = 0.05$.`;
      const pAll = Math.min(1, 2 * cdf(n, Math.min(k, n - k)));
      return mcq(r, {
        topic: 'cv', title: 'Sign test',
        prompt: `Two classifiers A and B are evaluated on the same test set of ${n} observations. They disagree on ${d} observations: A is right on ${k} of them and B on the other ${d - k}. Using a two-sided sign test, what do we conclude?`,
        correct: opt(p2, sig(p2)),
        distractors: [opt(p2, sig(p2) === 'significant' ? 'not significant' : 'significant'), opt(p1, sig(p1)), opt(p1, sig(p1) === 'significant' ? 'not significant' : 'significant'), opt(pAll, sig(pAll)), opt(Math.min(1, 2 * (1 - cdf(d, lo))), 'not significant')],
        explanation: `Only the ${d} disagreements count. Under $H_0$ each classifier wins a disagreement with probability $\\frac12$: $X\\sim\\text{Bin}(${d}, \\frac12)$. Two-sided $p = 2\\,P(X\\le ${lo}) = ${fmt(p2, 3)}$, which is ${sig(p2)} at $\\alpha=0.05$.`,
      });
    },
  },
];
