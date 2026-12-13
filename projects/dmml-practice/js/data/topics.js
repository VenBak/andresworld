// Course topics (lectures 1–4 of the summary plus the evaluation and
// probabilistic-classifier material that appears in the past midterms).
export const TOPICS = [
  { id: 'intro', name: 'Introduction & tasks', short: 'Intro', lecture: 'Lecture 1', blurb: 'KDD, challenges, prediction vs description tasks' },
  { id: 'data', name: 'Data & attribute types', short: 'Data', lecture: 'Lecture 2', blurb: 'Nominal/ordinal/interval/ratio, data sets, data quality' },
  { id: 'prep', name: 'Preprocessing', short: 'Preprocess', lecture: 'Lecture 2', blurb: 'Aggregation, sampling, feature selection, discretization, transformations' },
  { id: 'sim', name: 'Similarity & distance', short: 'Similarity', lecture: 'Lecture 3', blurb: 'SMC, Jaccard, cosine, Minkowski, correlation, metrics' },
  { id: 'explore', name: 'Exploration & visualization', short: 'Explore', lecture: 'Lecture 4', blurb: 'Summary statistics, boxplots, histograms, ACCENT' },
  { id: 'pca', name: 'PCA & SVD', short: 'PCA', lecture: 'Linear algebra', blurb: 'Principal directions, variance explained, projections' },
  { id: 'tree', name: 'Decision trees', short: 'Trees', lecture: 'Classification', blurb: "Hunt's algorithm, Gini, entropy, error, gain, Lp-rules" },
  { id: 'eval', name: 'Classifier evaluation', short: 'Evaluation', lecture: 'Classification', blurb: 'Confusion matrix, precision, ROC curves, AUC' },
  { id: 'cv', name: 'Model selection & CV', short: 'CV', lecture: 'Classification', blurb: 'Overfitting, hold-out, (nested) cross-validation, sign test' },
  { id: 'prob', name: 'Probabilistic classifiers', short: 'Bayes', lecture: 'Classification', blurb: 'Bayes rule, naive Bayes, likelihood, logistic regression, imbalance' },
];

export const topicById = Object.fromEntries(TOPICS.map((t) => [t.id, t]));

// Blueprint for a generated mock midterm (19 questions, like the 2025/26 digital exam).
export const EXAM_BLUEPRINT = { intro: 1, data: 1, prep: 1, sim: 2, explore: 2, pca: 3, tree: 3, eval: 2, cv: 2, prob: 2 };
