import { Frac, mcq, statements, fmt, rowTex } from '../util.js';
import { tableHTML } from '../svg.js';

const sci = (x) => { const [m, e] = x.toExponential(2).split('e'); return `${m}\\times 10^{${+e}}`; };

export default [
  {
    id: 'prob-naive-bayes', topic: 'prob', title: 'Naive Bayes posterior',
    make(r) {
      const n1 = r.pick([4, 5, 6]), n2 = 10 - n1, M = 4;
      const D = Array.from({ length: 10 }, () => Array.from({ length: M }, () => (r.chance(0.5) ? 1 : 0)));
      const y = D.map((_, i) => (i < n1 ? 1 : 2));
      const [fa, fb] = r.sample([0, 1, 2, 3], 2).sort();
      const va = r.int(0, 1), vb = r.int(0, 1);
      const cnt = (cls, f, v) => D.filter((row, i) => y[i] === cls && row[f] === v).length;
      const pa1 = new Frac(cnt(1, fa, va), n1), pb1 = new Frac(cnt(1, fb, vb), n1), pa2 = new Frac(cnt(2, fa, va), n2), pb2 = new Frac(cnt(2, fb, vb), n2);
      const pr1 = new Frac(n1, 10), pr2 = new Frac(n2, 10);
      const u1 = pa1.mul(pb1).mul(pr1), u2 = pa2.mul(pb2).mul(pr2);
      if (u1.n === 0 || u2.n === 0) return null;
      const post = u1.div(u1.add(u2));
      const noPrior = pa1.mul(pb1).div(pa1.mul(pb1).add(pa2.mul(pb2)));
      const oneF = pa1.mul(pr1).div(pa1.mul(pr1).add(pa2.mul(pr2)));
      const pool = [new Frac(1).sub(post), noPrior, oneF, u1, pa1.mul(pb1), new Frac(1).sub(noPrior)];
      const tab = tableHTML(['', ...Array.from({ length: M }, (_, j) => `$f_${j + 1}$`), 'class'], D.map((row, i) => [`$s_{${i + 1}}$`, ...row, `$C_${y[i]}$`]), { rowHead: true, rowClass: (i) => (y[i] === 2 ? 'blue' : '') });
      return mcq(r, {
        topic: 'prob', title: 'Naive Bayes posterior', fig: tab,
        prompt: `Using only features $f_${fa + 1}$ and $f_${fb + 1}$, we train a naive Bayes classifier with simple frequency estimates (class priors estimated from the class sizes). What is $P(C_1\\mid f_${fa + 1}=${va},\\ f_${fb + 1}=${vb})$?`,
        correct: `$${post.tex()} \\approx ${fmt(post.v)}$`, distractors: pool.map((p) => `$${p.tex()} \\approx ${fmt(p.v)}$`),
        explanation: `$P(f_${fa + 1}=${va}\\mid C_1)=${pa1.tex()}$, $P(f_${fb + 1}=${vb}\\mid C_1)=${pb1.tex()}$, $P(f_${fa + 1}=${va}\\mid C_2)=${pa2.tex()}$, $P(f_${fb + 1}=${vb}\\mid C_2)=${pb2.tex()}$, priors $P(C_1)=${pr1.tex()}$, $P(C_2)=${pr2.tex()}$. $$P(C_1\\mid\\cdot)=\\frac{${pa1.tex()}\\cdot${pb1.tex()}\\cdot${pr1.tex()}}{${pa1.tex()}\\cdot${pb1.tex()}\\cdot${pr1.tex()}+${pa2.tex()}\\cdot${pb2.tex()}\\cdot${pr2.tex()}} = ${post.tex()}.$$`,
      });
    },
  },
  {
    id: 'prob-bayes-test', topic: 'prob', title: 'Bayes rule for a diagnostic test',
    make(r) {
      const prev = r.pick([0.01, 0.02, 0.05, 0.1, 0.2]), sens = r.pick([0.8, 0.9, 0.95, 0.99]), spec = r.pick([0.8, 0.9, 0.95, 0.99]);
      const pp = sens * prev + (1 - spec) * (1 - prev);
      const post = (sens * prev) / pp;
      const pool = [sens, sens * prev, 1 - spec, prev / pp, spec, (sens * prev) / (sens * prev + spec * (1 - prev))];
      return mcq(r, {
        topic: 'prob', title: 'Bayes rule for a diagnostic test',
        prompt: `A disease occurs in ${fmt(prev * 100, 0)}% of the population. A test detects ${fmt(sens * 100, 0)}% of the sick (sensitivity) and correctly returns negative for ${fmt(spec * 100, 0)}% of the healthy (specificity). What is the probability that someone with a positive test is sick (three decimals)?`,
        correct: `$${fmt(post, 3)}$`, distractors: pool.map((p) => `$${fmt(p, 3)}$`),
        explanation: `$$P(D\\mid +) = \\frac{P(+\\mid D)P(D)}{P(+\\mid D)P(D) + P(+\\mid \\neg D)P(\\neg D)} = \\frac{${sens}\\cdot${prev}}{${sens}\\cdot${prev} + ${fmt(1 - spec, 2)}\\cdot${fmt(1 - prev, 2)}} = ${fmt(post, 3)}.$$ With a rare disease even a good test gives many false positives.`,
      });
    },
  },
  {
    id: 'prob-uniform-classes', topic: 'prob', title: 'Classifying with class densities',
    make(r) {
      const a = r.pick([1, 2]), b0 = r.pick([0, 0.5, 1]), b1 = b0 + r.pick([2, 3, 4]);
      if (b0 >= a) return null;
      const pO = new Frac(r.pick([1, 1, 2, 3]), 4);
      const pB = new Frac(1).sub(pO);
      const x = r.pick([b0 + 0.25, (b0 + a) / 2, a - 0.25].filter((v) => v > b0 && v < a));
      const dO = new Frac(1).div(new Frac(Math.round(a * 4), 4)), dB = new Frac(1).div(new Frac(Math.round((b1 - b0) * 4), 4));
      const uO = dO.mul(pO), uB = dB.mul(pB);
      const post = uO.div(uO.add(uB));
      const T = [], F = [];
      T.push({ g: 'post', s: `$P(\\text{O}\\mid x=${x}) = ${post.tex()}$.`, why: `$\\frac{${dO.tex()}\\cdot${pO.tex()}}{${dO.tex()}\\cdot${pO.tex()} + ${dB.tex()}\\cdot${pB.tex()}}$.` });
      F.push({ g: 'post', s: `$P(\\text{O}\\mid x=${x}) = ${dO.div(dO.add(dB)).eq(post) ? new Frac(1).sub(post).tex() : dO.div(dO.add(dB)).tex()}$.`, why: `With the priors it is $${post.tex()}$.` });
      T.push({ g: 'right', s: `Points with $x > ${a}$ are always assigned to class B (if $P(\\text{B}) > 0$).`, why: 'Class O has zero density there.' });
      F.push({ g: 'right', s: `Points with $x > ${a}$ can be assigned to class O if $P(\\text{O})$ is large enough.`, why: 'Its density is zero there, so its posterior is zero.' });
      const win = uO.v > uB.v ? 'O' : uO.v < uB.v ? 'B' : null;
      if (!win) return null;
      T.push({ g: 'as', s: `The point $x=${x}$ is assigned to class ${win}.`, why: `Compare $p(x\\mid O)P(O) = ${uO.tex()}$ with $p(x\\mid B)P(B) = ${uB.tex()}$.` });
      F.push({ g: 'as', s: `The point $x=${x}$ is assigned to class ${win === 'O' ? 'B' : 'O'}.`, why: `$p(x\\mid O)P(O) = ${uO.tex()}$ vs $p(x\\mid B)P(B) = ${uB.tex()}$.` });
      F.push({ s: 'Class priors play no role in the optimal decision.', why: 'The decision compares likelihood × prior.' });
      return statements(r, {
        topic: 'prob', title: 'Classifying with class densities',
        lead: `Class O has a uniform class-conditional density on $[0, ${a}]$ and class B a uniform density on $[${b0}, ${b1}]$. The priors are $P(\\text{O}) = ${pO.tex()}$ and $P(\\text{B}) = ${pB.tex()}$. Points are assigned to the class with the largest posterior.`,
        trues: T, falses: F,
      });
    },
  },
  {
    id: 'prob-likelihood', topic: 'prob', title: 'Maximum likelihood',
    make(r) {
      if (r.chance(0.5)) {
        const n = r.int(3, 6), x = Array.from({ length: n }, () => r.int(1, 9));
        const mx = Math.max(...x), m = x.reduce((a, b) => a + b, 0) / n;
        const T = [
          { g: 'mle', s: `The maximum likelihood estimate is $\\hat\\theta = ${mx}$.`, why: 'L(θ) = θ⁻ⁿ for θ ≥ max xᵢ, decreasing in θ.' },
          { s: `The likelihood is zero for every $\\theta < ${mx}$.`, why: `The observation ${mx} would have zero density.` },
          { g: 'L', s: `For $\\theta \\ge ${mx}$ the likelihood equals $\\theta^{-${n}}$.`, why: 'Product of n densities 1/θ.' },
        ];
        const F = [
          { g: 'mle', s: `The maximum likelihood estimate is $\\hat\\theta = ${fmt(m, 2)}$, the sample mean.`, why: `The MLE is the maximum, ${mx}.` },
          { g: 'mle', s: `The maximum likelihood estimate is $\\hat\\theta = ${fmt(2 * m, 2)}$.`, why: `That is a moment estimate, not the MLE (${mx}).` },
          { g: 'L', s: `The likelihood increases with $\\theta$ for $\\theta > ${mx}$.`, why: 'θ⁻ⁿ decreases.' },
          { s: 'A likelihood can never be larger than 1.', why: 'Densities can exceed 1 (a uniform density on [0, 0.5] equals 2), so likelihoods can too.' },
        ];
        return statements(r, { topic: 'prob', title: 'Maximum likelihood', lead: `The observations $${rowTex(x)}$ are modelled as independent draws from a uniform density on $[0, \\theta]$, i.e. $p(x\\mid\\theta) = 1/\\theta$ on $[0,\\theta]$ and 0 elsewhere.`, trues: T, falses: F });
      }
      const n = r.int(5, 12), k = r.int(1, n - 1), p0 = r.pick([0.3, 0.5, 0.7]);
      const L = (p) => p ** k * (1 - p) ** (n - k);
      return mcq(r, {
        topic: 'prob', title: 'Maximum likelihood',
        prompt: `A coin is tossed ${n} times and lands heads ${k} times. With $P(\\text{heads}) = p$, the likelihood is $L(p) = p^{${k}}(1-p)^{${n - k}}$. Which statement is correct?`,
        correct: `The maximum likelihood estimate is $\\hat p = ${new Frac(k, n).tex()}$ and $L(${p0}) = ${sci(L(p0))}$.`,
        distractors: [`The maximum likelihood estimate is $\\hat p = ${new Frac(n - k, n).tex()}$ and $L(${p0}) = ${sci(L(p0))}$.`, `The maximum likelihood estimate is $\\hat p = ${new Frac(k, n).tex()}$ and $L(${p0}) = ${sci((p0 ** k))}$.`, `The maximum likelihood estimate is $\\hat p = ${new Frac(1, 2).tex()}$ and $L(${p0}) = ${sci(L(p0))}$.`, `The maximum likelihood estimate is $\\hat p = ${new Frac(n - k, n).tex()}$ and $L(${p0}) = ${sci((p0 ** k))}$.`],
        explanation: `Setting $\\frac{d}{dp}\\log L = \\frac{${k}}{p} - \\frac{${n - k}}{1-p} = 0$ gives $\\hat p = \\frac{${k}}{${n}}$. And $L(${p0}) = ${p0}^{${k}}\\cdot${fmt(1 - p0, 1)}^{${n - k}} = ${sci(L(p0))}$.`,
      });
    },
  },
];
