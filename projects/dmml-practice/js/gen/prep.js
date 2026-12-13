import { mcq, statements, fmt, mean, rowTex, Frac } from '../util.js';

export default [
  {
    id: 'prep-discretize', topic: 'prep', title: 'Equal width vs equal frequency',
    make(r) {
      const n = r.pick([9, 12]), k = 3;
      const x = Array.from({ length: n }, () => r.int(0, 30));
      if (r.chance(0.6)) x[0] = r.int(70, 99);
      const lo = Math.min(...x), hi = Math.max(...x), w = (hi - lo) / k;
      const bin = (v) => Math.min(k - 1, Math.floor((v - lo) / w + 1e-9));
      const cnt = Array(k).fill(0); x.forEach((v) => cnt[bin(v)]++);
      if (cnt.every((c) => c === n / k)) return null;
      const j = r.int(0, k - 1);
      const T = [
        { g: 'w', s: `With equal-width discretization each interval has width $${fmt(w, 2)}$.`, why: `$(${hi} - ${lo})/${k}$.` },
        { g: 'cnt', s: `With equal-width discretization interval ${j + 1} contains ${cnt[j]} value${cnt[j] === 1 ? '' : 's'}.`, why: `Counts per interval: ${cnt.join(', ')}.` },
        { g: 'freq', s: `With equal-frequency discretization each interval contains ${n / k} values.`, why: `${n} values over ${k} intervals.` },
        { s: 'Equal-width discretization is more sensitive to outliers than equal-frequency discretization.', why: 'One extreme value stretches every interval.' },
      ];
      const F = [
        { g: 'w', s: `With equal-width discretization each interval has width $${fmt((hi - lo) / (k + 1), 2)}$.`, why: `Width is $(${hi}-${lo})/${k} = ${fmt(w, 2)}$.` },
        { g: 'cnt', s: `With equal-width discretization interval ${j + 1} contains ${cnt[j] + 1} values.`, why: `It contains ${cnt[j]}.` },
        { g: 'freq', s: `With equal-frequency discretization each interval has the same width.`, why: 'That is equal-width; equal frequency fixes the counts.' },
        { s: 'Both methods need the class labels to choose the split points.', why: 'Both are unsupervised.' },
        { s: `With equal-width discretization every interval contains ${n / k} values.`, why: `The counts are ${cnt.join(', ')}.` },
      ];
      return statements(r, {
        topic: 'prep', title: 'Equal width vs equal frequency',
        lead: `The attribute values $${rowTex(x)}$ are discretized into ${k} intervals (equal-width intervals start at the minimum and are closed on the right only for the last one).`,
        trues: T, falses: F,
        explanation: `Range $[${lo}, ${hi}]$, width $${fmt(w, 2)}$: interval edges ${[0, 1, 2, 3].map((i) => fmt(lo + i * w, 2)).join(', ')}; counts ${cnt.join(', ')}.`,
      });
    },
  },
  {
    id: 'prep-normalize', topic: 'prep', title: 'Normalization',
    make(r) {
      const n = 6;
      const x = Array.from({ length: n }, () => r.int(1, 20));
      const lo = Math.min(...x), hi = Math.max(...x);
      if (hi === lo) return null;
      const m = mean(x), sd = Math.sqrt(x.reduce((s, v) => s + (v - m) ** 2, 0) / (n - 1));
      const v = r.pick(x);
      const kind = r.pick(['minmax', 'z']);
      const mm = (v - lo) / (hi - lo), z = (v - m) / sd, zp = (v - m) / Math.sqrt(x.reduce((s, u) => s + (u - m) ** 2, 0) / n);
      const val = kind === 'minmax' ? mm : z;
      const pool = [mm, z, zp, (v - lo) / hi, v / hi, (v - m) / (hi - lo), 1 - mm];
      return mcq(r, {
        topic: 'prep', title: 'Normalization',
        prompt: `An attribute takes the values $${rowTex(x)}$. What is the ${kind === 'minmax' ? 'min–max normalized value $\\frac{x-\\min}{\\max-\\min}$' : 'standardized value $z=\\frac{x-\\bar x}{s}$ (with the sample standard deviation $s$)'} of $x=${v}$ (three decimals)?`,
        correct: `$${fmt(val, 3)}$`, distractors: pool.map((p) => `$${fmt(p, 3)}$`),
        explanation: `$\\min=${lo}$, $\\max=${hi}$: min–max gives $\\frac{${v}-${lo}}{${hi - lo}}=${fmt(mm, 3)}$. $\\bar x=${fmt(m, 3)}$, $s=${fmt(sd, 3)}$: $z=${fmt(z, 3)}$.`,
      });
    },
  },
  {
    id: 'prep-binarize', topic: 'prep', title: 'Binarization',
    make(r) {
      const sets = [['poor', 'fair', 'OK', 'good', 'great'], ['awful', 'poor', 'OK', 'good', 'great', 'excellent', 'perfect'], ['red', 'green', 'blue', 'yellow', 'black', 'white'], ['A', 'B', 'AB', 'O'], ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], ['tiny', 'small', 'medium', 'large', 'huge', 'giant', 'colossal', 'immense', 'vast']];
      const s = r.pick(sets), m = s.length, bits = Math.ceil(Math.log2(m));
      const ask = r.pick(['code', 'onehot']);
      const val = ask === 'code' ? bits : m;
      return mcq(r, {
        topic: 'prep', title: 'Binarization',
        prompt: `A categorical attribute has the $m=${m}$ values {${s.join(', ')}}. ${ask === 'code' ? 'Each value is mapped to an integer in $[0, m-1]$ which is then written in binary. How many binary attributes are needed?' : 'We want one asymmetric binary attribute per category (one-hot encoding). How many binary attributes are needed?'}`,
        correct: String(val), distractors: [String(bits), String(m), String(m - 1), String(bits + 1), String(2 ** bits), String(Math.max(1, bits - 1))],
        explanation: `A binary code for integers $0,\\dots,${m - 1}$ needs $\\lceil\\log_2 ${m}\\rceil = ${bits}$ bits. One-hot encoding needs one attribute per value: ${m}. One-hot avoids introducing spurious relationships between the bits.`,
      });
    },
  },
  {
    id: 'prep-stratified', topic: 'prep', title: 'Stratified sampling',
    make(r) {
      const groups = r.pick([['students', 'staff', 'visitors'], ['Lisbon', 'Oporto', 'Other'], ['cats', 'dogs', 'birds'], ['bronze', 'silver', 'gold']]);
      const sizes = groups.map(() => r.int(2, 12) * 50);
      const N = sizes.reduce((a, b) => a + b, 0);
      const n = r.pick([50, 100, 200]);
      const alloc = sizes.map((s) => (s * n) / N);
      if (!alloc.every(Number.isInteger)) return null;
      const j = r.int(0, 2);
      return mcq(r, {
        topic: 'prep', title: 'Stratified sampling',
        prompt: `A population consists of ${groups.map((g, i) => `${sizes[i]} ${g}`).join(', ')}. We draw a stratified sample of size ${n}, with each stratum represented in proportion to its size. How many ${groups[j]} are in the sample?`,
        correct: String(alloc[j]), distractors: [String(Math.round(n / 3)), String(sizes[j] / 10), String(Math.round(alloc[j] * 1.5)), String(Math.round(alloc[j] / 2)), String(n - alloc[j])],
        explanation: `The ${groups[j]} form $\\frac{${sizes[j]}}{${N}}$ of the population, so they get $${n}\\cdot\\frac{${sizes[j]}}{${N}} = ${alloc[j]}$ places. (Equal allocation, ${fmt(n / 3, 1)} per stratum, is a different scheme.)`,
      });
    },
  },
  {
    id: 'prep-ordinal-map', topic: 'prep', title: 'Mapping ordinal values',
    make(r) {
      const s = r.pick([['poor', 'fair', 'OK', 'good', 'great'], ['XS', 'S', 'M', 'L', 'XL'], ['none', 'mild', 'moderate', 'severe'], ['bronze', 'silver', 'gold']]);
      const ok = s.map((v, i) => `${v} → ${i}`).join(', ');
      const bad = [];
      for (let k = 0; k < 20; k++) {
        const p = r.shuffle(s.map((_, i) => i));
        if (p.every((v, i) => v === i)) continue;
        bad.push(s.map((v, i) => `${v} → ${p[i]}`).join(', '));
      }
      return mcq(r, {
        topic: 'prep', title: 'Mapping ordinal values',
        prompt: `An ordinal attribute with values ${s.join(' &lt; ')} must be mapped to the integers $0,\\dots,${s.length - 1}$ before binarization. Which mapping is appropriate?`,
        correct: ok, distractors: bad,
        explanation: 'For an ordinal attribute the order must be maintained by the assignment.',
      });
    },
  },
];
