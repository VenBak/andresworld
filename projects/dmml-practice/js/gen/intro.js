import { mcq } from '../util.js';

const TASKS = { cls: 'Classification', reg: 'Regression', clu: 'Clustering', asc: 'Association rule discovery', ano: 'Anomaly (deviation) detection' };
const SCEN = [
  ['A bank wants to flag credit-card transactions that look very different from a customer\'s usual behaviour.', 'ano', 'Find observations that deviate significantly from the rest.'],
  ['A supermarket wants to know which products are frequently bought together, to place them on nearby shelves.', 'asc', 'Strongly associated items: market-basket analysis.'],
  ['A marketing team wants to split its customers into groups with similar purchasing behaviour, without predefined groups.', 'clu', 'Grouping without class labels.'],
  ['An energy company wants to predict tomorrow\'s wind speed in m/s from temperature, humidity and air pressure.', 'reg', 'The target is continuous.'],
  ['A seed company wants to predict whether tomato seeds will sprout (yes/no) from their measured properties.', 'cls', 'A discrete target with known labels.'],
  ['A news site wants to find groups of articles that use similar important terms.', 'clu', 'Document clustering, no predefined labels.'],
  ['A hospital wants to predict whether a tumour is benign or malignant from cell measurements.', 'cls', 'Predict a discrete class label.'],
  ['A real-estate site wants to estimate the selling price of a house from its size, location and age.', 'reg', 'Price is a continuous target.'],
  ['A company wants to reduce mailing costs by targeting consumers likely to buy a new phone, using past buyers as examples.', 'cls', 'Buy / not buy from labelled examples (direct marketing).'],
  ['A network administrator wants to detect unusual traffic patterns that may indicate an intrusion.', 'ano', 'Detect deviations from normal behaviour.'],
  ['An online shop wants rules like "customers who buy a tent also buy sleeping bags".', 'asc', 'If-then rules between items.'],
  ['A biologist wants to group genes with similar expression profiles without knowing their functions in advance.', 'clu', 'Unsupervised grouping.'],
  ['A streaming service wants to predict how many minutes a user will watch next week.', 'reg', 'A continuous quantity.'],
  ['A biologist wants to assign a newly discovered animal to one of the known species.', 'cls', 'Predict one of several predefined categories.'],
  ['A factory wants to spot sensor readings on a machine that are very unlike all previous readings.', 'ano', 'Deviation detection.'],
  ['A university wants to predict a student\'s grade point average (a number between 1 and 10) from earlier results.', 'reg', 'A continuous target.'],
  ['A store wants to find out what happens to apple sales if it stops selling bagels, based on items bought together.', 'asc', 'Association between items (antecedent → consequent).'],
  ['An e-mail provider wants to label incoming messages as spam or not spam, using labelled examples.', 'cls', 'Two predefined classes.'],
];

export default [
  {
    id: 'intro-task', topic: 'intro', title: 'Which data mining task?',
    make(r) {
      const s = r.pick(SCEN);
      const others = Object.keys(TASKS).filter((k) => k !== s[1]);
      return mcq(r, {
        topic: 'intro', title: 'Which data mining task?',
        prompt: `${s[0]} Which data mining task fits this problem best?`,
        correct: TASKS[s[1]], distractors: r.shuffle(others).map((k) => TASKS[k]),
        explanation: `${TASKS[s[1]]}: ${s[2]} Classification and regression are predictive (discrete vs continuous target); clustering, association rule discovery and anomaly detection are descriptive.`,
      });
    },
  },
];
