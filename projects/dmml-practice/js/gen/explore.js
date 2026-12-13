import { mcq, statements, fmt, mean, median, rowTex } from '../util.js';
import { boxplotSVG, boxStats, histogramSVG } from '../svg.js';

const QCONV = 'Quartiles are computed as the medians of the lower and upper half of the sorted data (the median itself excluded when $n$ is odd); points more than $1.5\\cdot\\text{IQR}$ beyond the box are outliers.';

export default [
  {
    id: 'explore-stats', topic: 'explore', title: 'Summary statistics',
    make(r) {
      const n = r.int(6, 9);
      const x = Array.from({ length: n }, () => r.int(-5, 12));
      if (r.chance(0.6)) x[r.int(0, n - 1)] = r.int(25, 60);
      const m = mean(x), md = median(x);
      const rng = Math.max(...x) - Math.min(...x);
      const aad = mean(x.map((v) => Math.abs(v - m)));
      const mad = median(x.map((v) => Math.abs(v - m)));
      const varS = x.reduce((s, v) => s + (v - m) ** 2, 0) / (n - 1), varP = varS * (n - 1) / n;
      const stats = {
        mean: ['the mean $\\bar x$', m], median: ['the median', md], range: ['the range', rng],
        aad: ['the average absolute deviation $\\text{AAD}(x)=\\frac1m\\sum_i|x_i-\\bar x|$', aad],
        mad: ['the median absolute deviation $\\text{MAD}(x)=\\operatorname{median}(|x_1-\\bar x|,\\dots,|x_m-\\bar x|)$', mad],
        var: ['the sample variance $s^2=\\frac{1}{m-1}\\sum_i (x_i-\\bar x)^2$', varS],
      };
      const k = r.pick(Object.keys(stats));
      const val = stats[k][1];
      const pool = [m, md, rng, aad, mad, varS, varP, Math.sqrt(varS), mean(x.map((v) => Math.abs(v - md)))];
      return mcq(r, {
        topic: 'explore', title: 'Summary statistics',
        prompt: `Consider the data $x = ${rowTex(x)}$ (so $m=${n}$). What is ${stats[k][0]} (two decimals)?`,
        correct: `$${fmt(val)}$`, distractors: r.shuffle(pool).map((p) => `$${fmt(p)}$`),
        explanation: `Sorted: $${rowTex(x.slice().sort((a, b) => a - b))}$. Mean $${fmt(m)}$, median $${fmt(md)}$, range $${rng}$, AAD $${fmt(aad)}$, MAD $${fmt(mad)}$, sample variance $${fmt(varS)}$ (with $1/m$ instead: $${fmt(varP)}$), standard deviation $${fmt(Math.sqrt(varS))}$.`,
      });
    },
  },
  {
    id: 'explore-boxplot', topic: 'explore', title: 'Reading a boxplot',
    make(r) {
      const n = r.int(8, 11);
      const base = r.int(-10, 10);
      const x = Array.from({ length: n }, () => base + r.int(-8, 8));
      const up = r.chance(0.5);
      x[0] = up ? base + r.int(30, 60) : base - r.int(30, 60);
      const b = boxStats(x);
      if (!b.outliers.length || b.iqr === 0) return null;
      const m = mean(x);
      const T = [
        { s: 'The plus sign marks an outlier.', why: 'Values beyond 1.5·IQR from the box are drawn separately.' },
        { g: 'med', s: 'The line inside the box is the median.', why: `The median is ${fmt(b.q2)}.` },
        { g: 'box', s: `The height of the box is the interquartile range, here $${fmt(b.iqr)}$.`, why: `$Q_3 - Q_1 = ${fmt(b.q3)} - ${fmt(b.q1)}$.` },
        { g: 'wh', s: 'The whiskers end at the most extreme values that are not outliers.', why: 'That is the convention used here.' },
        { g: 'mean', s: `The mean of the data is ${m > b.q2 ? 'larger' : 'smaller'} than its median.`, why: `Mean $${fmt(m)}$, median $${fmt(b.q2)}$: the outlier pulls the mean.` },
      ];
      const F = [
        { g: 'box', s: 'The height of the box indicates the standard deviation.', why: 'It is the interquartile range.' },
        { g: 'mean', s: `The mean of the data is ${m > b.q2 ? 'smaller' : 'larger'} than its median.`, why: `Mean $${fmt(m)}$ vs median $${fmt(b.q2)}$.` },
        { g: 'wh', s: 'The whiskers always extend to the minimum and maximum of the data.', why: 'Outliers lie beyond the whiskers.' },
        { s: 'Exactly 50% of the data lies above the upper edge of the box.', why: 'About 25% lies above Q3.' },
        { s: 'The outlier must be removed before any further analysis.', why: 'Outliers can be legitimate and interesting.' },
        { g: 'med', s: `The median of the data is $${fmt(m)}$.`, why: `That is the mean; the median is $${fmt(b.q2)}$.` },
      ];
      return statements(r, {
        topic: 'explore', title: 'Reading a boxplot',
        fig: `<div class="row"><div class="mini">${boxplotSVG(x)}</div><p class="note">Data: $${rowTex(x)}$</p></div>`,
        lead: `The boxplot shows the data listed beside it. ${QCONV}`,
        trues: T, falses: F,
        explanation: `$Q_1=${fmt(b.q1)}$, median $=${fmt(b.q2)}$, $Q_3=${fmt(b.q3)}$, IQR $=${fmt(b.iqr)}$, fences $[${fmt(b.lf)}, ${fmt(b.uf)}]$, outliers: ${b.outliers.join(', ')}; mean $=${fmt(m)}$.`,
      });
    },
  },
  {
    id: 'explore-hist', topic: 'explore', title: 'Skew in a histogram',
    make(r) {
      const n = 60, right = r.chance(0.5);
      const raw = Array.from({ length: n }, () => -Math.log(1 - r.next()) * 2);
      const x = raw.map((v) => +(right ? 1 + v : 12 - v).toFixed(2));
      const m = mean(x), md = median(x);
      const T = [
        { g: 'skew', s: `The distribution is ${right ? 'right' : 'left'}-skewed.`, why: `The long tail points to the ${right ? 'right' : 'left'}.` },
        { g: 'mean', s: `The mean is ${m > md ? 'larger' : 'smaller'} than the median.`, why: `Mean $${fmt(m)}$, median $${fmt(md)}$.` },
        { s: 'Using a different number of bins could change the shape of the histogram.', why: 'Histogram shape depends on the binning.' },
        { g: 'gauss', s: 'A Gaussian distribution would not describe these data well.', why: 'The histogram is not symmetric and bell-shaped.' },
      ];
      const F = [
        { g: 'gauss', s: 'The data look normally (Gaussian) distributed.', why: 'Strongly asymmetric.' },
        { g: 'skew', s: `The distribution is ${right ? 'left' : 'right'}-skewed.`, why: `The tail is on the ${right ? 'right' : 'left'}.` },
        { g: 'mean', s: `The mean is ${m > md ? 'smaller' : 'larger'} than the median.`, why: `Mean $${fmt(m)}$, median $${fmt(md)}$.` },
        { s: 'The mode is the best summary for this continuous attribute.', why: 'Continuous values rarely repeat; use the median.' },
        { s: 'The height of each bar is the value of one data object.', why: 'Bars show the number of objects in each bin.' },
      ];
      return statements(r, { topic: 'explore', title: 'Skew in a histogram', fig: `<div class="mini wide">${histogramSVG(x, 10)}</div>`, lead: `The histogram shows ${n} observations of an attribute.`, trues: T, falses: F });
    },
  },
];
