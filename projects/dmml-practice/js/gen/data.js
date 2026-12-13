import { mcq, statements } from '../util.js';

// [name, type, discrete?, explanation]
const ATTRS = [
  ['the temperature in degrees Celsius', 'interval', false, '0 °C is not an absence of temperature, so ratios are meaningless; differences are meaningful.'],
  ['the temperature in Kelvin', 'ratio', false, '0 K is absolute zero, a true zero point.'],
  ['the calendar year in which a car was built', 'interval', true, 'Differences between years are meaningful but year 0 is not an absence of time.'],
  ['the number of kilometers a car has driven', 'ratio', false, 'Zero means no distance; "twice as far" is meaningful.'],
  ['the brand (make) of a car', 'nominal', true, 'Categories without order.'],
  ['a postal (zip) code', 'nominal', true, 'Numbers used as labels; arithmetic is meaningless.'],
  ['eye colour', 'nominal', true, 'Distinct categories without order.'],
  ['a student ID number', 'nominal', true, 'An identifier: only equality makes sense.'],
  ['blood type (A, B, AB, O)', 'nominal', true, 'Distinct categories without order.'],
  ['the region a customer comes from (Lisbon, Oporto, Other)', 'nominal', true, 'Distinct, unordered categories.'],
  ['a course grade (A, B, C, D, F)', 'ordinal', true, 'Ordered, but the gaps between grades are not defined.'],
  ['an Olympic medal (gold, silver, bronze)', 'ordinal', true, 'Ordered categories.'],
  ['a T-shirt size (S, M, L, XL)', 'ordinal', true, 'Ordered categories.'],
  ['a customer satisfaction rating on a 1–5 Likert scale', 'ordinal', true, 'Ordered; the distances between levels are not known to be equal.'],
  ['mineral hardness on the Mohs scale', 'ordinal', true, 'Only the order is meaningful.'],
  ['the finishing position in a race (1st, 2nd, 3rd …)', 'ordinal', true, 'Order is meaningful, differences are not.'],
  ['body height in centimeters', 'ratio', false, 'True zero; ratios are meaningful.'],
  ['body weight in kilograms', 'ratio', false, 'True zero; ratios are meaningful.'],
  ['age in years', 'ratio', false, 'True zero: someone of 40 is twice as old as someone of 20.'],
  ['annual income in euros', 'ratio', false, 'Zero means no income; ratios are meaningful.'],
  ['the number of children in a household', 'ratio', true, 'A count: true zero and integer values.'],
  ['the number of times a word occurs in a document', 'ratio', true, 'A count with a true zero.'],
  ['the annual expenditure on fresh products', 'ratio', false, 'Zero means no consumption.'],
  ['the time of day on a 24-hour clock', 'interval', false, 'Midnight is not an absence of time.'],
  ['a date (day, month, year)', 'interval', true, 'Differences between dates are meaningful, ratios are not.'],
  ['the duration of a phone call in seconds', 'ratio', false, 'Zero means no call; ratios are meaningful.'],
  ['whether a customer bought the product (yes/no)', 'nominal', true, 'A binary (nominal) attribute.'],
  ['pain level reported as none, mild, moderate or severe', 'ordinal', true, 'Ordered categories.'],
];
const TYPES = ['nominal', 'ordinal', 'interval', 'ratio'];

const cap = (s) => s[0].toUpperCase() + s.slice(1);

export default [
  {
    id: 'data-attr-combo', topic: 'data', title: 'Attribute types',
    make(r) {
      const [a, b, c] = r.sample(ATTRS, 3);
      const label = ['<em>A</em>', '<em>B</em>', '<em>C</em>'];
      const combo = (t) => `${label[0]} is ${t[0]}, ${label[1]} is ${t[1]} and ${label[2]} is ${t[2]}.`;
      const truth = [a[1], b[1], c[1]];
      const ds = [];
      for (let k = 0; k < 40; k++) {
        const t = truth.map((x) => (r.chance(0.55) ? r.pick(TYPES.filter((y) => y !== x)) : x));
        ds.push(combo(t));
      }
      return mcq(r, {
        topic: 'data', title: 'Attribute types',
        prompt: `A data set contains the attributes <em>A</em>: ${a[0]}, <em>B</em>: ${b[0]}, and <em>C</em>: ${c[0]}. Which statement about the three attributes is correct?`,
        correct: combo(truth), distractors: ds,
        explanation: [a, b, c].map((x, i) => `${label[i]} (${x[0]}) is <strong>${x[1]}</strong>: ${x[3]}`).join('<br>'),
      });
    },
  },
  {
    id: 'data-attr-single', topic: 'data', title: 'Attribute type and discreteness',
    make(r) {
      const a = r.pick(ATTRS);
      const opt = (t, d) => `${cap(t)} and ${d ? 'discrete' : 'continuous'}`;
      const all = [];
      TYPES.forEach((t) => [true, false].forEach((d) => { if (!(t === a[1] && d === a[2])) all.push(opt(t, d)); }));
      // Nominal/ordinal continuous combinations are implausible distractors; prefer the others.
      const ds = r.shuffle(all.filter((s) => !/^(Nominal|Ordinal) and continuous/.test(s)));
      return mcq(r, {
        topic: 'data', title: 'Attribute type and discreteness',
        prompt: `How is the attribute "${a[0]}" best described?`,
        correct: opt(a[1], a[2]), distractors: ds,
        explanation: `${cap(a[0])} is ${a[1]}: ${a[3]} It is ${a[2] ? 'discrete (finite or countably infinite set of values)' : 'continuous (real-valued)'}.`,
      });
    },
  },
  {
    id: 'data-attr-ops', topic: 'data', title: 'Meaningful operations',
    make(r) {
      const picks = r.sample(ATTRS, 6);
      const T = [], F = [];
      const ops = {
        nominal: { ok: ['test whether two values are equal'], no: ['say that one value is larger than another', 'compute the mean value', 'say that one value is twice another'] },
        ordinal: { ok: ['test whether two values are equal', 'say that one value is larger than another', 'compute the median'], no: ['compute the difference between two values meaningfully', 'say that one value is twice another', 'compute the mean value'] },
        interval: { ok: ['say that one value is larger than another', 'compute the difference between two values meaningfully', 'compute the mean value'], no: ['say that one value is twice another'] },
        ratio: { ok: ['say that one value is twice another', 'compute the mean value', 'compute the difference between two values meaningfully'], no: [] },
      };
      for (const a of picks) {
        const o = ops[a[1]];
        T.push({ g: a[0], s: `For ${a[0]} it is meaningful to ${r.pick(o.ok)}.`, why: `It is ${a[1]}. ${a[3]}` });
        if (o.no.length) F.push({ g: a[0], s: `For ${a[0]} it is meaningful to ${r.pick(o.no)}.`, why: `It is ${a[1]}. ${a[3]}` });
      }
      return statements(r, { topic: 'data', title: 'Meaningful operations', lead: 'Recall: nominal (= ≠), ordinal (+ order), interval (+ differences), ratio (+ ratios).', trues: T, falses: F });
    },
  },
];
