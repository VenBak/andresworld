// Past midterm exams, transcribed from the course's practice material.
// Images live in assets/img. Math is written in LaTeX and rendered with KaTeX.
const R = String.raw;
const img = (f, alt, w = '') => `<figure class="pfig"${w ? ` style="max-width:${w}"` : ''}><img src="assets/img/${f}" alt="${alt}" loading="lazy"></figure>`;

// ---------------------------------------------------------------- 2024/25
const e24 = {
  id: 'e24',
  title: 'Example midterm 2024/25',
  subtitle: 'IBI008 example exam · 13 multiple-choice questions',
  kind: 'mcq',
  questions: [
    {
      n: 1, topic: 'explore', title: 'Boxplot',
      fig: img('e24-boxplot.png', 'Table 1 with values -3,-5,-8,0,75,-4,-1,-6 and its boxplot'),
      prompt: 'Consider the data in Table 1 illustrated by the boxplot in Figure 1. Which statement is <em>incorrect</em>?',
      options: ['The plus sign indicates an outlier.', 'The line in the middle of the box indicates the median.', 'The height of the box indicates the standard deviation.', 'The upper and lower whiskers indicate the most extreme data that are not outliers.'],
      answer: 2,
      explanation: 'The lower and upper edges of the box are the 25th and 75th percentiles (1st and 3rd quartile). The height of the box is therefore the interquartile range (IQR), not the standard deviation.',
    },
    {
      n: 2, topic: 'pca', title: 'Principal axes in a scatter plot',
      fig: img('e24-scatter.png', 'Scatter plot with four candidate axes A, B, C, D', '480px'),
      prompt: 'Consider the data illustrated in the scatter plot in Figure 2. Each data object has two attributes, $x$ and $y$. Which axes correspond to the two principal components?',
      options: ['A and B.', 'C and D.', 'C and B.', 'A and C.'],
      answer: 0,
      explanation: 'PCA removes the mean first, so the axes must pass through the centre of the data (rules out D). The first direction captures as much variability as possible: A. The second must be orthogonal to the first: B.',
    },
    {
      n: 3, topic: 'pca', title: 'Singular values',
      fig: img('e24-scatter.png', 'Scatter plot (Figure 2)', '480px'),
      prompt: 'Consider the data illustrated in the scatter plot in Figure 2. Which statement is correct?',
      options: ['The singular value corresponding to the first principal component is larger than the singular value corresponding to the second principal component.', 'The singular value corresponding to the first principal component is the same as the singular value corresponding to the second principal component.', 'The singular value corresponding to the first principal component is smaller than the singular value corresponding to the second principal component.', 'There is insufficient information in the plot to determine the relative magnitude of the singular values.'],
      answer: 0,
      explanation: 'Singular values are ordered non-increasingly by definition (rules out C), and they relate to the variance along each principal direction. The spread along the first direction is clearly larger than along the second.',
    },
    {
      n: 4, topic: 'tree', title: 'Gain with classification error',
      prompt: R`When training a decision tree, we use the classification error as impurity measure
      $$I(t) = 1 - \max_i\, p(i\mid t),$$
      with $p(i\mid t)$ the fraction of data objects belonging to class $i$ at node $t$. The gain compares the impurity before a split with the weighted impurity after the split:
      $$\Delta = I(\text{parent}) - \sum_{j=1}^{k} \frac{N(v_j)}{N} I(v_j).$$
      We classify wine into Red and White. At a potential split we have: before the split 5 Red and 10 White; after the split 3 Red and 2 White in the left node, and 2 Red and 8 White in the right node. Which statement is correct?`,
      options: [R`$\Delta = -\frac{4}{15}$`, R`$\Delta = \frac{1}{15}$`, R`$\Delta = \frac{1}{3}$`, R`$\Delta = \frac{2}{3}$`],
      answer: 1,
      explanation: R`$I(\text{parent}) = 1-\frac{10}{15} = \frac13$, $I(\text{left}) = 1-\frac35 = \frac25$, $I(\text{right}) = 1-\frac{8}{10} = \frac15$. So $\Delta = \frac13 - \frac{5}{15}\cdot\frac25 - \frac{10}{15}\cdot\frac15 = \frac{1}{15}$.`,
    },
    {
      n: 5, topic: 'data', title: 'Attribute types for car prices',
      prompt: 'In the analysis of car prices the following attributes were collected for each car: the number of kilometers driven (<em>Mileage</em>), the make/brand (<em>Make</em>), and the year the car was produced (<em>Year</em>). Which statement about the three attributes is correct?',
      options: ['Mileage is ratio, the Make of car is interval and the Year is ratio.', 'Mileage is interval, the Make of car is ordinal and the Year is nominal.', 'Mileage is ratio, the Make of car is nominal and the Year is interval.', 'Mileage is interval, the Make of car is ratio and the Year is ordinal.'],
      answer: 2,
      explanation: 'Mileage is ratio: zero means no distance driven and "twice as far" is meaningful. Make is nominal: categories without order. Year is interval: differences are meaningful, but year 0 is not an absence of time.',
    },
    {
      n: 6, topic: 'eval', title: 'Score densities to ROC curve',
      fig: img('e24-roc.jpg', 'Score densities of negative (red) and positive (blue) class, and three ROC curves A, B, C'),
      prompt: 'A two-class classifier gives a score $t$ to each observation; the higher $t$, the more likely the classifier considers it positive. Figure 3 shows the scores and the estimated density of both classes as a function of $t$. Figure 4 shows ROC curves of three classifiers. Which ROC curve corresponds to the classifier of Figure 3?',
      options: ['ROC curve A corresponds to the classifier.', 'ROC curve B corresponds to the classifier.', 'ROC curve C corresponds to the classifier.', 'It is not possible to generate a ROC curve for the classifier since this is a non-linear classification problem.'],
      answer: 0,
      explanation: 'Start with a very high threshold: everything negative, so (0,0). Lowering it, we first meet negatives with high scores: the FPR rises while the TPR stays flat (rules out C). Around $t \\approx 2$ the positives start to come in and the TPR jumps steeply. Below $t\\approx-2$ few positives remain, so only the FPR keeps growing. That is curve A.',
    },
    {
      n: 7, topic: 'tree', title: 'Decision tree facts',
      prompt: 'Which of the following statements about decision trees is correct?',
      options: ['Post-pruning helps to prevent overfitting, whereas pre-pruning does not.', 'Information gain ratio (GainRATIO) makes the decision tree favor splits of attributes with a large number of distinct values.', 'Decision trees can be constructed for data with many attributes.', 'Decision trees are particularly suited for continuous attributes.'],
      answer: 2,
      explanation: 'Both pre- and post-pruning combat overfitting (post-pruning typically works better). Gain ratio penalises attributes with many distinct values. Trees are best suited for discrete attributes; continuous ones must be split into intervals. Trees handle many attributes fine.',
    },
    {
      n: 8, topic: 'sim', title: 'Average of SMC, Jaccard and cosine',
      prompt: R`Let $\mathbf{x} = (1,0,1,0,1,1)^T$ and $\mathbf{y} = (0,1,1,0,1,1)^T$. We estimate the similarity robustly as the average of the Simple Matching Coefficient, the Jaccard similarity and the cosine similarity:
      $$\text{SMC} = \frac{\#\text{matching values}}{\#\text{attributes}},\quad J = \frac{\#\text{matching presences}}{\#\text{attributes not in 00 matches}},\quad \cos(\mathbf x,\mathbf y)=\frac{\mathbf x^T\mathbf y}{\|\mathbf x\|\|\mathbf y\|},$$
      $$t = \tfrac13\left[\text{SMC}(\mathbf x,\mathbf y) + J(\mathbf x,\mathbf y) + \cos(\mathbf x,\mathbf y)\right].$$ What is the value of $t$?`,
      options: [R`$t = \frac{9}{24}$`, R`$t = \frac{19}{45}$`, R`$t = \frac{37}{60}$`, R`$t = \frac{121}{180}$`],
      answer: 3,
      explanation: R`$f_{11}=3$, $f_{00}=1$, $f_{10}=f_{01}=1$. $\text{SMC}=\frac46$, $J = \frac{3}{6-1}=\frac35$, $\cos = \frac{3}{2\cdot 2} = \frac34$. So $t=\frac13\left(\frac46+\frac35+\frac34\right) = \frac{121}{180}$.`,
    },
    {
      n: 9, topic: 'eval', title: 'Precision and error rate',
      fig: `<table class="cm"><caption>Figure 5: confusion matrix</caption><tr><th></th><th>Predicted positive</th><th>Predicted negative</th></tr><tr><th>Actual positive</th><td>132</td><td>26</td></tr><tr><th>Actual negative</th><td>24</td><td>68</td></tr></table>`,
      prompt: 'A classifier uses blood measurements to decide whether a subject has a virus infection (positive) or not (negative). Its confusion matrix is given in Figure 5. Precision is the fraction of true positives among the instances predicted positive. What are the precision and the error rate?',
      options: [R`precision $= \frac{33}{50}$, error rate $= \frac45$`, R`precision $= \frac{33}{50}$, error rate $= \frac15$`, R`precision $= \frac{11}{13}$, error rate $= \frac15$`, R`precision $= \frac{11}{13}$, error rate $= \frac45$`],
      answer: 2,
      explanation: R`$\text{precision} = \frac{TP}{TP+FP} = \frac{132}{132+24} = \frac{11}{13}$ and $\text{error rate} = \frac{FP+FN}{N} = \frac{24+26}{250} = \frac15$.`,
    },
    {
      n: 10, topic: 'tree', title: 'Decision rules with Lp-norms',
      fig: img('e24-tree.jpg', 'Three-class problem: blue square in the middle, green and red regions split by a diagonal; tree with decisions A and B'),
      prompt: R`Consider the classification problem in Figure 6 and the decision tree in Figure 7 with decisions A and B. "True" goes left and "False" goes right. Objects are $\mathbf x = (x_1, x_2)^T$, and $L_p(\mathbf x) = \|\mathbf x\|_p = \left(\sum_{k=1}^2 |x_k|^p\right)^{1/p}$. Which rules lead to a correct classification of the data?`,
      options: [
        R`A: $\left\|\mathbf x - \binom{0.5}{0.5}\right\|_1 \le 0.25$; &nbsp; B: $\|\mathbf x\|_\infty \le 1$`,
        R`A: $\|\mathbf x\|_1 \le 1$; &nbsp; B: $\left\|\mathbf x - \binom{0.5}{0.5}\right\|_1 \le \infty$`,
        R`A: $\left\|\mathbf x - \binom{0.5}{0.5}\right\|_2 \le 0.25$; &nbsp; B: $\|\mathbf x\|_\infty \le 1$`,
        R`A: $\left\|\mathbf x - \binom{0.5}{0.5}\right\|_\infty \le 0.25$; &nbsp; B: $\|\mathbf x\|_1 \le 1$`,
      ],
      answer: 3,
      explanation: R`The inner square region (class 1) is a ball in the $L_\infty$ norm: $\|\mathbf x - (0.5,0.5)\|_\infty \le 0.25$. Then $\|\mathbf x\|_1\le 1$, i.e. $|x_1|+|x_2|\le 1$, is the diagonal that separates class 2 from class 3.`,
    },
    {
      n: 11, topic: 'cv', title: 'Hold-out and tree depth',
      prompt: 'We want to estimate how well a decision tree distinguishes persons with a virus infection from persons without, i.e. its generalization performance. To prevent overfitting we consider trees with different depths. With enough data available, we use a hold-out procedure and keep an independent test set aside. Which statement is correct?',
      options: ['We can optimize the depth of the tree based on the training error and then report the performance of the tree with the optimal depth on the test set.', 'We can train trees with many different depths, and then take the lowest error on the test set obtained with any depth as our estimate of the generalization performance.', 'Using a single test set is fine, as long as both training and test set contain at least 10 observations.', 'None of the above.'],
      answer: 3,
      explanation: 'Optimising depth on the training error always picks the deepest tree (A wrong). Picking the depth on the test set and reporting that error overfits the hyperparameter to the test set (B wrong); use e.g. inner cross-validation to choose the depth and report the test error. Ten observations is far too few for a reliable hold-out estimate (C wrong).',
    },
    {
      n: 12, topic: 'eval', title: 'Multi-class confusion matrix',
      fig: `<table class="cm"><caption>Figure 8: confusion matrix (rows: actual, columns: predicted)</caption><tr><th></th><th>class 1</th><th>class 2</th><th>class 3</th><th>class 4</th></tr><tr><th>class 1</th><td>487</td><td>6</td><td>7</td><td>0</td></tr><tr><th>class 2</th><td>0</td><td>498</td><td>0</td><td>2</td></tr><tr><th>class 3</th><td>1</td><td>0</td><td>495</td><td>4</td></tr><tr><th>class 4</th><td>46</td><td>0</td><td>0</td><td>454</td></tr></table>`,
      prompt: 'Figure 8 gives the confusion matrix for a particular classifier. Which of the following statements is <em>incorrect</em>?',
      options: ['The error rate of the classifier is 66/2000.', 'The classifier is performing significantly better than random guessing.', 'The main confusion of the classifier is given by observations in class 4 being classified as class 1.', 'The classification problem has class-imbalance issues that should be addressed.'],
      answer: 3,
      explanation: 'Every class has exactly 500 observations, so there is no class imbalance. The off-diagonal entries sum to 66 of 2000, and the 46 class-4 objects predicted as class 1 are the main confusion.',
    },
    {
      n: 13, topic: 'pca', title: 'Projection onto principal components',
      prompt: R`An SVD is carried out on a dataset of three points collected in $\mathbf X$ (each row a data point). $\tilde{\mathbf X}$ is $\mathbf X$ with the mean of each column subtracted, $\tilde X_{ij} = X_{ij} - \frac1N\sum_k X_{kj}$:
      $$\mathbf X = \begin{pmatrix}3 & 2 & 1\\ 4 & 1 & 2\\ 0 & 1 & 2\end{pmatrix}.$$
      $\tilde{\mathbf X} = \mathbf U\boldsymbol\Sigma\mathbf V^T$ with
      $$\mathbf U = \begin{pmatrix}-0.26 & 0.77 & 0.58\\ -0.54 & -0.61 & 0.58\\ 0.80 & -0.16 & 0.58\end{pmatrix},\ \boldsymbol\Sigma = \begin{pmatrix}2.96&0&0\\0&1.10&0\\0&0&0\end{pmatrix},\ \mathbf V = \begin{pmatrix}-0.99 & -0.13 & -0.00\\ -0.09 & 0.70 & -0.71\\ 0.09 & -0.70 & -0.71\end{pmatrix}.$$
      The columns of $\mathbf V$ are the principal directions. What are the coordinates (two decimals) of the mean-centred first observation $\tilde{\mathbf x}_1$ projected onto the two-dimensional subspace with maximal variation?`,
      options: ['$(-3.06,\\ 0.31)$', '$(-0.78,\\ 0.85)$', '$(-1.07,\\ 0.21)$', '$(-3.16,\\ 0.23)$'],
      answer: 1,
      explanation: R`Column means are $(\frac73, \frac43, \frac53)$, so $\tilde{\mathbf x}_1 = (\frac23, \frac23, -\frac23)$. Multiply by the first two columns of $\mathbf V$: $\tilde{\mathbf x}_1^T \mathbf v_1 = \frac23(-0.99-0.09-0.09) = -0.78$ and $\tilde{\mathbf x}_1^T \mathbf v_2 = \frac23(-0.13+0.70+0.70) = 0.85$.`,
    },
  ],
};

// ---------------------------------------------------------------- 2025/26 digital sample
const wholesale = img('s26-table5.png', 'Table 5: wholesale customer attributes FRESH, MILK, GROCERY, FROZEN, PAPER, DELI and REGION', '560px');
const SV = R`$$\mathbf S = \begin{pmatrix}2.69&0&0&0&0&0\\0&2.53&0&0&0&0\\0&0&1.05&0&0&0\\0&0&0&0.83&0&0\\0&0&0&0&0.49&0\\0&0&0&0&0&0.31\end{pmatrix}$$
$$\mathbf V = \begin{pmatrix}-0.98&-0.11&-0.18&-0.04&0.02&-0.02\\-0.12&0.52&0.51&-0.65&0.20&0.03\\-0.06&0.76&-0.28&0.38&-0.16&0.41\\-0.15&-0.02&0.71&0.65&0.22&-0.01\\0.01&0.37&-0.20&0.15&0.21&-0.87\\-0.07&0.06&0.28&-0.02&-0.92&-0.27\end{pmatrix}$$`;
const news = `<table class="dt"><caption>Table 3: occurrence of eight keywords in five news articles. Red: “ballet &amp; opera”; black: “motion pictures”.</caption>
<tr><th>Article</th><th>Soprano</th><th>Movie</th><th>Music</th><th>Program</th><th>Opera</th><th>Actor</th><th>Orchestra</th><th>Picture</th></tr>
<tr class="red"><th>#1</th><td>0</td><td>0</td><td>1</td><td>0</td><td>1</td><td>0</td><td>1</td><td>0</td></tr>
<tr><th>#2</th><td>0</td><td>1</td><td>0</td><td>0</td><td>0</td><td>1</td><td>0</td><td>1</td></tr>
<tr class="red"><th>#3</th><td>1</td><td>0</td><td>1</td><td>0</td><td>1</td><td>0</td><td>1</td><td>0</td></tr>
<tr><th>#4</th><td>0</td><td>1</td><td>0</td><td>0</td><td>0</td><td>1</td><td>0</td><td>0</td></tr>
<tr class="red"><th>#5</th><td>1</td><td>0</td><td>1</td><td>1</td><td>0</td><td>0</td><td>1</td><td>0</td></tr></table>`;
const ckd = `<table class="cm"><caption>Figure 26: confusion matrix on the Chronic Kidney Disease test data</caption><tr><th></th><th>Predicted CKD=1</th><th>Predicted CKD=0</th></tr><tr><th>Actual CKD=1</th><td>75</td><td>3</td></tr><tr><th>Actual CKD=0</th><td>4</td><td>65</td></tr></table>`;
const nbTable = (() => {
  const rows = [[0,1,1,0,1,0],[0,1,1,1,0,1],[1,1,1,0,1,0],[1,1,1,0,1,0],[0,1,1,0,1,1],[0,0,1,1,1,1],[1,1,0,1,1,1],[1,1,1,0,0,0],[1,0,1,1,0,0],[1,1,1,0,0,1]];
  return `<table class="dt"><caption>Table 1: $N=10$ observations; $s_1$–$s_5$ belong to $C_1$ (black), $s_6$–$s_{10}$ to $C_2$ (blue); six binary features.</caption><tr><th></th>${[1,2,3,4,5,6].map((i) => `<th>$f_${i}$</th>`).join('')}</tr>${rows.map((r, i) => `<tr${i >= 5 ? ' class="blue"' : ''}><th>$s_{${i + 1}}$</th>${r.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</table>`;
})();

const s26 = {
  id: 's26',
  title: 'Sample midterm 2025/26',
  subtitle: 'Digital practice exam (also used 26/27) · 19 questions, 1 pt each',
  kind: 'mcq',
  questions: [
    {
      n: 1, topic: 'pca', title: 'Finding the two principal components',
      fig: img('s26-pca.jpg', 'Four panels A–D showing the same data with candidate principal directions'),
      prompt: 'A PCA is applied to a dataset of 1000 points. The data (gray) and the principal directions of the two principal components (black arrows) are plotted. Which subplot shows the correct principal directions?',
      options: ['Figure A', 'Figure B', 'Figure C', 'Figure D'],
      answer: 3,
      explanation: 'Principal directions are normalised and orthogonal, which leaves only C and D. The data is elongated along and symmetric about the diagonal, so D.',
    },
    {
      n: 2, topic: 'data', title: 'Wholesale – data', fig: wholesale,
      prompt: 'A UCI wholesale dataset has 440 customers from Lisbon, Oporto and Other, with annual expenditures (monetary units) on fresh (FRESH), milk (MILK), grocery (GROCERY), frozen (FROZEN), detergents &amp; paper (PAPER) and delicatessen (DELI) products. Which statement is correct?',
      options: ['REGION is nominal and discrete.', 'All the attributes FRESH, MILK, GROCERY, FROZEN, PAPER, and DELI are interval but not ratio.', 'Predicting the consumption of the attribute FRESH based on the attributes MILK, GROCERY, FROZEN, PAPER, and DELI, can be considered a typical classification problem.', 'A clever approach to try and find outliers among the customers, would be to use the Minkowski distance.'],
      feedback: ['Correct: a finite number of distinct regions, none better than another.', 'They are ratio: 0 means no consumption.', 'FRESH is a ratio attribute, so predicting it is regression, not classification.', 'A distance measure alone is not an outlier-detection approach; use an anomaly-detection method.'],
      answer: 0,
      explanation: 'REGION has three distinct, unordered values: nominal and discrete.',
    },
    {
      n: 3, topic: 'explore', title: 'Wholesale – boxplots',
      fig: img('s26-boxplots.png', 'Boxplots of the six wholesale attributes with many outliers above the boxes', '620px'),
      prompt: 'Figure 1 gives boxplots of the six input attributes of the wholesale data. Which statement is correct?',
      options: ["The boxplots contain outliers, indicated by the '+'s, that must be removed before starting any further analysis.", 'All attributes appear to be more or less normally distributed, i.e., can be reasonably well described with a Gaussian distribution.', 'Without standardizing the data (i.e., without subtracting the mean and dividing by the standard deviation) a PCA would give more or less equal importance to all the attributes.', 'For every attribute, its mean is likely to be larger than its median.'],
      answer: 3,
      explanation: 'Outliers need not be removed. The distributions are strongly right-skewed with heavy tails, not Gaussian, so the mean lies above the median. Only after standardising does PCA give the attributes roughly equal importance.',
    },
    {
      n: 4, topic: 'pca', title: 'Wholesale – PCA and variance', fig: wholesale,
      prompt: R`A PCA on attributes $x_1$–$x_6$: the mean is subtracted and the SVD of the $440\times6$ centred matrix gives (rounded)
      ${SV}
      The variance explained by each component is proportional to the square of the corresponding diagonal element of $\mathbf S$. Which statement is correct?`,
      options: ['The first principal component accounts for less than 40% of the variance in the data.', 'The first three principal components account for more than 95% of the variance in the data.', 'The last two principal components account for more than 2% of the variance in the data.', 'The fourth principal component accounts for more than 5% of the variance in the data.'],
      answer: 2,
      explanation: R`$\sum_k S_{kk}^2 = 2.69^2+2.53^2+1.05^2+0.83^2+0.49^2+0.31^2 = 15.7646$. PC1: $7.2361/15.7646 = 0.459$; PC1–3: $0.934$; PC5–6: $0.0213$; PC4: $0.0437$. So only C holds.`,
    },
    {
      n: 5, topic: 'pca', title: 'Wholesale – PCA projection and interpretation', fig: wholesale,
      prompt: R`Same PCA as the previous question:${SV}Which statement is correct?`,
      options: ['The columns of $\\mathbf V$, containing the principal directions, are not mutually orthonormal (two vectors are orthonormal when they have length 1 and are orthogonal).', 'The first principal component indicates that most consumers tend to consume less products pertaining to FRESH.', 'A customer consuming relatively more of the products pertaining to FRESH, GROCERY and PAPER and relatively less of the products pertaining to MILK, FROZEN and DELI has a negative projection onto the third principal component.', 'The first principal component is mainly capturing variation pertaining to consumption of detergents and paper products (i.e., denoted PAPER).'],
      answer: 2,
      explanation: R`$\mathbf V$ is orthonormal (A wrong). A direction of maximal variation says nothing about tendencies (B wrong). The third column has positive weights for $x_2,x_4,x_6$ and negative for $x_1,x_3,x_5$, so the described customer projects negatively (C correct). PC1 is dominated by FRESH ($V_{11}=-0.98$), not PAPER ($V_{51}=0.01$).`,
    },
    {
      n: 6, topic: 'tree', title: 'Decision tree, Lp-norms',
      fig: img('s26-tree.jpg', 'Two-class problem: class 0 in the upper-left square minus a quarter disc, and in a half disc below the diagonal near the origin; tree with nodes A, B, C'),
      prompt: R`We solve the two-class problem in Figure 6 with a tree of the form in Figure 7, with $L_p(\mathbf x) = \|\mathbf x\|_p = \left(\sum_{k=1}^2|x_k|^p\right)^{1/p}$. Which rules for nodes A, B and C give the indicated decision boundary?`,
      options: [
        R`A: $\|\mathbf x\|_2\ge\frac12$, B: $\left\|\mathbf x-\binom{-1}{1}\right\|_\infty > 1$, C: $\left\|\mathbf x-\binom{1}{-1}\right\|_1 > 2$`,
        R`A: $\|\mathbf x\|_2\ge\frac12$, B: $\left\|\mathbf x-\binom{1}{-1}\right\|_1 > 2$, C: $\left\|\mathbf x-\binom{-1}{1}\right\|_\infty > 1$`,
        R`A: $\left\|\mathbf x-\binom{1}{-1}\right\|_1 > 2$, B: $\left\|\mathbf x-\binom{-1}{1}\right\|_\infty > 1$, C: $\|\mathbf x\|_2\ge\frac12$`,
        R`A: $\left\|\mathbf x-\binom{1}{-1}\right\|_1 > 2$, B: $\|\mathbf x\|_2\ge\frac12$, C: $\left\|\mathbf x-\binom{-1}{1}\right\|_\infty > 1$`,
      ],
      answer: 0,
      explanation: R`Evaluate the trees in the corners $(-1,1)$ and $(1,-1)$: this rules out all but A and C. The corner of the upper-left square must be cut off by the circle, which rules out C. (Evaluating at $(-0.2, 0.2)$ also shows C fails.) In A: outside the circle, the $L_\infty$ ball around $(-1,1)$ is the upper-left square (class 0); inside the circle, the $L_1$ ball around $(1,-1)$ gives $x_2\le x_1$ (class 0).`,
    },
    {
      n: 7, topic: 'eval', title: 'AUC of a logistic regression classifier',
      fig: img('s26-logreg.png', 'Six points: three red crosses (positive) and three black circles (negative) with a linear decision boundary', '520px'),
      prompt: 'The black line is the logistic-regression decision boundary at threshold 0.5 on a small dataset (negative: black circles; positive: red crosses). Points left of the boundary are classified positive. Lowering the threshold moves the boundary up and to the right; raising it moves it down and left; the slope stays the same. What is the AUC?',
      options: ['AUC = 5/9', 'AUC = 2/3', 'AUC = 3/4', 'AUC = 8/9'],
      answer: 3,
      explanation: R`Very low threshold: TPR = FPR = 1. Moving the boundary down, first two circles at the upper right become negative (FPR $\frac13$, TPR 1), then the red cross there (TPR $\frac23$), then the last circle (FPR 0), then everything. Area $= \frac23\cdot1 + \frac13\cdot\frac23 = \frac89$.`,
    },
    {
      n: 8, topic: 'cv', title: 'Budget for nested cross-validation',
      prompt: R`A decision tree is applied to $N=1000$ observations. We select the pruning level (3 options: 3, 4 or 5) and estimate the generalization error using nested cross-validation: an inner $K_\text{in}$-fold loop selects the pruning level, an outer $K_\text{out}$-fold loop estimates the error. In each outer fold the best level is used to train one tree on all the outer-fold training data, which is evaluated on the outer validation set. We may train at most 100 models. Which option trains the most models while staying within budget?`,
      options: [R`$K_\text{out}=6,\ K_\text{in}=5$`, R`$K_\text{out}=3,\ K_\text{in}=11$`, R`$K_\text{out}=14,\ K_\text{in}=2$`, R`$K_\text{out}=4,\ K_\text{in}=9$`],
      answer: 2,
      explanation: R`Number of models $= K_\text{out}(K_\text{in}L + 1)$ with $L=3$: $6\cdot16=96$, $3\cdot34=102$, $14\cdot7=98$, $4\cdot28=112$. The largest within budget is 98.`,
    },
    {
      n: 9, topic: 'prob', title: 'Likelihoods',
      fig: img('s26-density-a.png', 'Linearly decreasing density starting at height 1/2 at x=0 and reaching zero at x=4', '420px'),
      prompt: R`A density $p(x\mid a)$ on $\mathbb R$ with parameter $a$: it is zero for negative $x$, equals $p(x\mid a) = a - \frac12 a^2 x$ on $[0, \frac2a]$, and is zero to the right of $\frac2a$. The figure shows $a=\frac12$. The likelihood of $N$ points is $\prod_{i=1}^N p(x_i\mid a)$. Which statement is correct?`,
      options: [R`If $a$ is strictly larger than 1, the likelihood will always be larger than 1, as long as all data is on $[0,\frac2a)$.`, R`Given $a=2$, the likelihood for $x=1$ (with $N=1$) is not defined.`, R`Given the single observation $x=1$ ($N=1$), the maximum likelihood estimate for $a$ equals 1.`, R`Given $a=1$, the likelihood for the single observation $x=1$ ($N=1$) equals 1.`],
      feedback: ['No: data close enough to 2/a still gives likelihood below 1.', 'It is defined; it just equals 0.', 'Yes: the likelihood is a − a²/2, a parabola with its maximum at a = 1.', 'No: it equals 1/2 for this density.'],
      answer: 2,
      explanation: R`For $x=1$: $L(a) = a - \frac{a^2}{2}$ (as long as $1\le 2/a$), maximised where $1 - a = 0$, so $\hat a = 1$.`,
    },
    {
      n: 10, topic: 'prob', title: 'Naive Bayes', fig: nbTable,
      prompt: R`Using only features $f_1$ and $f_2$ we train a naive Bayes classifier with simple frequency estimates to separate $C_1$ from $C_2$. What is (approximately) $P(C_1\mid f_1=0, f_2=1)$?`,
      options: [R`$\frac23 \approx 0.67$`, R`$\frac{7}{10} = 0.7$`, R`$\frac34 = 0.75$`, R`$\frac56 \approx 0.83$`],
      answer: 3,
      explanation: R`$P(f_1=0\mid C_1)=\frac35$, $P(f_2=1\mid C_1)=1$, $P(f_1=0\mid C_2)=\frac15$, $P(f_2=1\mid C_2)=\frac35$, priors $\frac12$. So $P(C_1\mid\cdot) = \frac{\frac35\cdot1}{\frac35\cdot 1+\frac15\cdot\frac35} = \frac56$.`,
    },
    {
      n: 11, topic: 'eval', title: 'Confusion matrix on Chronic Kidney Disease', fig: ckd,
      prompt: 'A logistic-regression classifier is trained on half of the data and tested on the other half; CKD = 1 is the positive class. Precision is the fraction of actually positive examples among those predicted positive. Which statement is correct?',
      options: ['The accuracy of the classifier is 7/147 and the error rate is 140/147.', 'The precision of the classifier is 75/78.', 'The described procedure corresponds to two-fold cross-validation.', 'The described procedure corresponds to the holdout method.'],
      answer: 3,
      explanation: 'Accuracy is 140/147 and error 7/147 (A reversed). Precision is 75/(75+4) = 75/79; 75/78 is the TPR. Only one model is trained and tested once, so it is the hold-out method, not two-fold CV.',
    },
    {
      n: 12, topic: 'eval', title: 'Matching ROC curve to confusion matrix',
      fig: ckd + img('s26-roc4.jpg', 'Four ROC curves with AUC 0.873, 0.883, 0.934 and 0.958'),
      prompt: 'Figure 27 gives ROC curves (TPR against FPR) of four classifiers. Which matches the confusion matrix in Figure 26?',
      options: ['ROC curve 1.', 'ROC curve 2.', 'ROC curve 3.', 'ROC curve 4.'],
      answer: 3,
      explanation: R`The confusion matrix corresponds to a threshold with $\text{TPR} = 75/78 \approx 0.96$ and $\text{FPR} = 4/69\approx 0.058$. Only ROC curve 4 passes through that point.`,
    },
    {
      n: 13, topic: 'sim', title: 'News articles – SMC, Jaccard', fig: news,
      prompt: 'The Simple Matching Coefficient is the number of correspondences divided by the number of attributes; the Jaccard coefficient ignores 00 matches in numerator and denominator. Which statement about the data is <em>incorrect</em>?',
      options: ['For any two articles, the Simple Matching Coefficient between them is larger than the Jaccard Coefficient between them.', 'The maximal Simple Matching Coefficient between any two articles is equal to 7/8.', 'The maximal Jaccard Coefficient between any two articles is equal to 4/5.', 'The Jaccard coefficient between article 2 and article 4 is equal to 2/3.'],
      answer: 2,
      explanation: 'SMC ≥ Jaccard, with equality only without 00 matches; every pair has 00 matches (A true). No identical pair, but #2 and #4 differ in one position: max SMC 7/8 (B true). J(#2,#4) = 2/3 (D true). No pair has four 11 matches, so a Jaccard of 4/5 never occurs (C false).',
    },
    {
      n: 14, topic: 'tree', title: 'News articles – gain on split', fig: news,
      prompt: R`We learn a decision tree with Gini impurity $I(t) = 1 - \sum_{i=1}^c [p(i\mid t)]^2$ and gain $\Delta = I(\text{parent}) - \sum_{j} \frac{N(v_j)}{N} I(v_j)$ to separate red from black articles. What is $\Delta$ when splitting on "Soprano" first?`,
      options: [R`$\Delta \approx 0.27$`, R`$\Delta \approx 0.21$`, R`$\Delta = \frac25$`, R`$\Delta = \frac15$`],
      answer: 1,
      explanation: R`Parent: 3 red, 2 black, $I = 1-0.36-0.16 = 0.48$. Soprano = 1: #3, #5 (both red), $I=0$. Soprano = 0: #1 red, #2 and #4 black, $I = 1-\frac19-\frac49 = \frac49$. $\Delta = 0.48 - \frac35\cdot\frac49 - \frac25\cdot 0 \approx 0.21$.`,
    },
    {
      n: 15, topic: 'tree', title: 'News articles – Hunt & Gini', fig: news,
      prompt: 'A decision tree is optimised with Hunt\'s algorithm using the Gini index, without pruning, to separate "ballet &amp; opera" (#1, #3, #5) from "motion pictures" (#2, #4). Which statement is correct?',
      options: ['The optimal decision tree contains four splits.', 'Neither of the attributes “Soprano”, “Program”, “Opera”, or “Picture” is used in a test condition in the optimal decision tree.', 'The test condition in the first split at the root of the optimal decision tree can only be based on either “Music” or “Orchestra”.', 'The optimal decision tree has five leaf nodes and is thus able to separate the classes perfectly.'],
      answer: 1,
      explanation: 'One split on Movie, Music, Actor or Orchestra already separates the classes perfectly, so the tree has a single split and two leaves. None of Soprano, Program, Opera or Picture is needed.',
    },
    {
      n: 16, topic: 'prob', title: 'Logistic regression',
      prompt: 'Consider logistic regression in some $D$-dimensional real-valued attribute space. Which statement is correct?',
      options: ['Logistic regression estimates the probability of observing a particular attribute vector, given a class label.', 'Logistic regression models probabilities with a function that is linear in terms of the $D$ attributes.', 'As logistic regression is a probability-based classifier, it performs better than decision trees on an independent test, when trained on randomly drawn training data.', 'Logistic regression directly predicts class labels without explicitly describing the distribution of every class.'],
      feedback: ['It estimates P(class | attributes), not P(attributes | class).', 'The decision boundary is linear, but the probabilities are a sigmoid of a linear function.', 'Being probability-based has no direct bearing on performance.', 'Yes: this is the definition of a discriminative classifier.'],
      answer: 3,
      explanation: 'Logistic regression is a discriminative classifier: it models P(class | x) directly through a sigmoid of a linear function, without modelling each class distribution.',
    },
    {
      n: 17, topic: 'prob', title: 'Density-based classification',
      fig: img('s26-density-ob.png', 'Orange triangular density on [0, 1/2] peaking at 4 at x = 1/4; blue uniform density of height 1 on [0, 1]', '460px'),
      prompt: R`The orange density is triangular on $[0,\frac12]$ (peak 4 at $\frac14$) and gives $P(x\mid O)$; the blue density is uniform on $[0,1]$ and gives $P(x\mid B)$. We consider the optimal classification of points in $[0,1]$. Which statement is <em>incorrect</em>?`,
      options: [R`Given that the prior of the blue class, $P(B)$, is nonzero, no location on the right of $\frac12$ should ever be assigned to Class O.`, R`With the two class priors equal, we have $P(B\mid \frac14) = \frac15$.`, R`If $P(O)\le\frac14$, all points on the unit interval are assigned to the blue class.`, R`If $P(B)$ equals $\frac13$, the interval $(\frac18, \frac38)$ gets assigned to Class O.`],
      feedback: ['True: orange has no density right of 1/2.', 'True: (1·½)/(1·½ + 4·½) = 1/5.', 'False: with P(O) = 1/4 the orange peak is 4·¼ = 1 against 1·¾ for blue, so around x = 1/4 orange still wins.', 'True: after weighting orange is twice as heavy as blue; orange exceeds blue exactly on (1/8, 3/8).'],
      answer: 2,
      explanation: R`Compare $P(x\mid O)P(O)$ with $P(x\mid B)P(B)$. At $x=\frac14$ with $P(O)=\frac14$: $4\cdot\frac14 = 1 > 1\cdot\frac34$, so some points still go to O.`,
    },
    {
      n: 18, topic: 'prob', title: 'Imbalanced data',
      prompt: 'Handling imbalanced data in a classification problem requires careful consideration. Which statement is <em>incorrect</em>?',
      options: ['The error rate should not be used as an evaluation measure.', 'The use of undersampling can lead to a badly performing classifier.', "An ROC analysis can provide a better understanding of the classifier's performance.", 'Oversampling can increase the amount of computation necessary for training our classifier.'],
      feedback: ['Incorrect statement: imbalance does not invalidate the error rate; be careful interpreting it.', 'True: it may drastically reduce the data to learn from.', 'True: it may sketch a better picture than the error rate.', 'True: more data means more computation.'],
      answer: 0,
      explanation: 'Imbalance is a reason to interpret the error rate with care, not to ban it.',
    },
    {
      n: 19, topic: 'cv', title: 'Cross-validation statements',
      prompt: 'We have a dataset with 2047 instances and use cross-validation to evaluate our classifier. Which statement about cross-validation is <em>incorrect</em>?',
      options: ['Cross-validation can be used to estimate the generalization error.', 'Leave one out cross-validation is more computationally expensive than leave 10 out cross-validation.', 'Holding out one third of the data for validation is faster but less accurate than performing 10-fold cross-validation.', 'The choice of the number of folds is arbitrary; what matters is that the training and test set are kept separate.'],
      feedback: ['True: often the preferred way to estimate the error rate.', 'True: more runs and larger training sets.', 'True: fewer folds averaged and less training data.', 'Incorrect: the number of folds influences the accuracy of the estimate, and in CV every point is used for both training and testing.'],
      answer: 3,
      explanation: 'The number of folds is a choice, but not an arbitrary one: it affects the bias and variance of the estimate.',
    },
  ],
};

// ---------------------------------------------------------------- 2015 open questions
const titanicRows = [
  ['female', 0, 1, 'survived', 0.92], ['female', 42, 0, 'survived', 0.83], ['female', 45, 0, 'survived', 0.79],
  ['male', 30, 0, 'died', 0.71], ['male', 47, 1, 'died', 0.51], ['female', 13, 0, 'died', 0.46],
  ['female', 9, 3, 'survived', 0.43], ['male', 54, 0, 'died', 0.34], ['male', 8, 0, 'died', 0.27], ['male', 13, 4, 'died', 0.25],
];
const titanic = img('o15-tree.png', 'Titanic tree: is sex male? no → survived; yes → is age > 9.5? yes → died; no → is sibsp > 2.5? yes → died, no → survived', '360px') +
  `<table class="dt"><caption>Test set (go left for “yes”)</caption><tr><th></th><th>sex</th><th>age</th><th>sibsp</th><th>survived/died</th><th>P(survived = yes)</th></tr>${titanicRows.map((r, i) => `<tr><th>${i + 1}</th><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td></tr>`).join('')}</table>`;
const xyz = [[0.1000,0.4550,0.2041],[0.1405,0.5994,0.2644],[0.1549,0.5459,0.2426],[0.1824,0.7294,0.4042],[0.2041,0.6806,0.3355],[0.2047,0.6773,0.3005],[0.3058,1.1216,0.5092],[0.3371,0.9588,0.4470],[0.3524,0.8591,0.3979],[0.3916,1.1064,0.5167],[0.4035,0.9373,0.4798],[0.4310,0.8600,0.4221],[0.5108,0.5402,0.3456],[0.5258,0.5820,0.3518],[0.6140,0.2337,0.2982],[0.6563,0.0117,0.3301],[0.7391,-0.4230,0.1910],[0.8745,-0.8990,0.3353],[0.9370,-0.9839,0.5808],[0.9406,-1.0799,0.5046]];
const vizData = img('o15-scatter.png', 'Scatter plot matrix of x, y and z: x vs y is an inverted U, z rises roughly with x and y', '560px') +
  `<details class="raw"><summary>Show the 20 data points</summary><table class="dt num"><tr><th>x</th><th>y</th><th>z</th></tr>${xyz.map((r) => `<tr>${r.map((v) => `<td>${v.toFixed(4)}</td>`).join('')}</tr>`).join('')}</table></details>`;
const vecs = R`$\mathbf x = (1,1,0,0,0,1,0,0,1,1)$ and $\mathbf y = (0,1,0,0,0,1,0,1,0,0)$`;

const o15 = {
  id: 'o15',
  title: 'Open-question midterm (Nov 2015)',
  subtitle: 'Extra practice exam · 22 open questions, 100 points · self-graded',
  kind: 'open',
  questions: [
    { n: '1a', pts: 3, topic: 'sim', title: 'SMC', prompt: `The simple matching coefficient (SMC) is the number of corresponding attribute values divided by the number of attributes. Compute the SMC between ${vecs}.`, model: R`$\text{SMC} = \frac{6}{10} = 0.6$ (4 matching ones are not all; count: positions 2, 3, 4, 5, 6, 7 match).`, check: 0.6 },
    { n: '1b', pts: 3, topic: 'sim', title: 'Euclidean distance', prompt: `Compute the Euclidean distance between ${vecs}. (The straight-line distance: length of $\\mathbf x - \\mathbf y$.)`, model: R`Four positions differ, so $d = \sqrt{4} = 2$.`, check: 2 },
    { n: '1c', pts: 4, topic: 'sim', title: 'SMC vs Euclid', prompt: 'Give a formula for the relationship between the SMC and the Euclidean distance for binary vectors of only zeros and ones.', model: R`$\text{SMC} = 1 - \frac{d_\text{Euclid}^2}{n}$, or equivalently $d_\text{Euclid} = \sqrt{n - n\cdot\text{SMC}}$, with $n$ the number of attributes.` },
    { n: '1d', pts: 4, topic: 'sim', title: 'When Jaccard beats SMC', prompt: 'The Jaccard coefficient ignores the corresponding zeros (in numerator and denominator). Give an example of a data mining problem where Jaccard is better suited than SMC, and explain why.', model: 'Shopping baskets (transaction data) or text documents: there are many zeros (items not bought, words not used) that carry little information compared with the ones. SMC would call almost all baskets similar because of the shared absences.' },
    { n: '1e', pts: 4, topic: 'sim', title: 'Jaccard', prompt: `Compute the Jaccard coefficient between the vectors of 1(a): ${vecs}.`, model: R`$f_{11} = 2$, $f_{10}+f_{01} = 4$, so $J = \frac{2}{6} = \frac13$.`, check: 1 / 3 },
    { n: '2a', pts: 3, topic: 'eval', title: 'Tree predictions', context: titanic, prompt: 'The tree classifies whether someone survived the Titanic ("sibsp": number of siblings and spouses on board). Fill in the decision-tree prediction for every test point. Which are misclassified, and what is the estimated generalization error?', model: 'Predictions: 1 surv, 2 surv, 3 surv, 4 died, 5 died, 6 surv, 7 surv, 8 died, 9 surv, 10 died. Points 6 and 9 are wrong: 2 errors out of 10, so a generalization error of 0.2.', check: 0.2 },
    { n: '2b', pts: 6, topic: 'cv', title: 'Better than hold-out', context: titanic, prompt: 'Splitting the data into a single training and test set is not recommended for estimating generalization performance. What is the preferred method for this type of dataset, and why is it better than hold-out?', model: 'k-fold cross-validation (e.g. k = 10), or bootstrapping. All data is used for testing (and most for training), so the estimate is more reliable and less dependent on one particular split.' },
    { n: '2c', pts: 3, topic: 'tree', title: 'Gini of the test set', context: titanic, prompt: 'The Gini index is 1 minus the sum of squared class probabilities. What is the Gini index of the test set?', model: R`4 survived, 6 died: $1 - 0.4^2 - 0.6^2 = 0.48 = \frac{12}{25}$.`, check: 0.48 },
    { n: '2d', pts: 4, topic: 'tree', title: 'Gain of the first split', context: titanic, prompt: 'What is the decrease in Gini index (the gain) for the test set after the first split ("is sex male?")?', model: R`Female: 4 survived, 1 died, Gini $1-0.8^2-0.2^2 = 0.32$. Male: 0 to 5, Gini 0. Weighted: $0.5\cdot0.32 + 0.5\cdot 0 = 0.16$. Gain $= 0.48 - 0.16 = 0.32 = \frac{8}{25}$.`, check: 0.32 },
    { n: '2e', pts: 8, topic: 'eval', title: 'Draw the ROC curve', context: titanic, prompt: 'A probabilistic classifier outputs P(survived = yes) (last column). Compute and draw its ROC curve on this test set (FPR on the x-axis, TPR on the y-axis), with "survived" as positive and "died" as negative.', model: 'Lower the threshold past each score: 0.92 TP, 0.83 TP, 0.79 TP, then 0.71 FP, 0.51 FP, 0.46 FP, 0.43 TP, then 0.34, 0.27, 0.25 FP. The curve goes up to TPR 0.75 at FPR 0, right to FPR 0.5, up to TPR 1, then right to (1, 1).', modelFig: img('o15-roc-answer.png', 'ROC curve: up to 0.75, across to 0.5, up to 1, across to 1', '420px') },
    { n: '2f', pts: 4, topic: 'eval', title: 'AUC', context: titanic, prompt: 'What is the area under the ROC curve (AUC) of this probabilistic classifier on the test set? Show your calculation.', model: R`$0.75\cdot 0.5 + 1\cdot 0.5 = 0.875$.`, check: 0.875 },
    { n: '2g', pts: 4, topic: 'eval', title: 'AUC vs accuracy', prompt: 'What is the advantage of using the AUC as a performance measure over "just" the accuracy?', model: 'AUC does not depend on a single threshold, measures ranking quality, is more robust, and is better suited for imbalanced data.' },
    { n: '2h', pts: 3, topic: 'eval', title: 'Forcing a decision', context: titanic, prompt: 'Force the probabilistic classifier to choose the most probable class. Which points does it get wrong, and which classifier does better on the test set?', model: 'It predicts survived for P > 0.5 (points 1–5) and died otherwise. Wrong: 4, 5 and 7 — three errors, so it is worse than the decision tree (two errors).' },
    { n: '2i', pts: 8, topic: 'cv', title: 'Sign test', context: titanic, prompt: 'The sign test can determine whether the difference in test-set performance between the decision tree and the probabilistic classifier is significant. Describe how it works and apply it here.', model: 'Only look at test points where the two classifiers disagree, and count for how many each is right; under the null hypothesis each is right with probability ½ (a fair coin). Here they disagree on 5 points (4, 5, 6, 7, 9): the tree is wrong on 2 of them, the probabilistic classifier on 3.' },
    { n: '2j', pts: 3, topic: 'cv', title: 'Significant?', context: titanic, prompt: 'Is this difference significant at α = 0.05? A correct argument suffices; no calculation needed.', model: 'No. Getting 3 or more heads out of 5 throws of a fair coin is very likely. More generally, 3 errors against 2 can never be significant, whatever the size of the test set.' },
    { n: '3a', pts: 8, topic: 'explore', title: 'Histogram of x', context: vizData, prompt: 'We have 20 objects with attributes x, y and z (scatter plots above). Sketch the histogram of x with at least 5 bins. Does x look as if it follows a normal (Gaussian) distribution? Explain.', model: 'No: the histogram is not bell-shaped (it is roughly flat/declining with most mass at low x, e.g. counts 6, 6, 2, 3, 3).', modelFig: img('o15-hist-answer.png', 'Histogram of x with bins of counts 6, 6, 2, 3, 3', '380px') },
    { n: '3b', pts: 8, topic: 'explore', title: 'Boxplot of y', context: vizData, prompt: 'Sketch a boxplot of y. What specific property of the distribution of y stands out? (Not a general boxplot property like "you can see outliers".)', model: 'The distribution of y is skewed (left-skewed: median near the top of the box and a long lower whisker with outliers below).', modelFig: img('o15-box-answer.png', 'Boxplot of y with median around 0.6 and a long lower whisker down to -0.9 plus two outliers', '380px') },
    { n: '3c', pts: 6, topic: 'explore', title: 'Median vs mean', prompt: 'What is the advantage of the median over the mean as a summary of the data? Illustrate with a concrete example of fictitious data.', model: 'The median is robust against outliers. Example: 1, 2, 3, 4, 1000 has median 3 but mean 202.' },
    { n: '3d', pts: 4, topic: 'explore', title: 'Chernoff faces', context: img('o15-chernoff.png', 'Chernoff faces of 8 objects placed at their x and z coordinates', '520px'), prompt: 'The figure shows Chernoff faces for 8 of the 20 objects, each centred on its x and z coordinates. Explain in general terms how a Chernoff face visualises an object.', model: 'Each attribute is mapped to a facial feature (size, eyes, nose, mouth, eyebrows …); the value of the attribute determines the appearance of that feature, and each object becomes one face.' },
    { n: '3e', pts: 3, topic: 'explore', title: 'Which feature is which?', context: img('o15-chernoff.png', 'Chernoff faces of 8 objects', '520px') + vizData, prompt: 'For the figure above, give the face feature that corresponds to each of x, y and z.', model: 'x: size of the face; y: height of the eyebrows; z: size of the nose.' },
    { n: '3f', pts: 3, topic: 'pca', title: 'First principal component', prompt: 'Instead of ignoring y, PCA could reduce the dimension from 3 to 2. The first principal component here is the direction [0.32, −0.95, 0.01]. What does the first principal component represent in general?', model: 'The direction of largest variation in the data; equivalently, the eigenvector of the covariance matrix with the largest eigenvalue.' },
    { n: '3g', pts: 4, topic: 'pca', title: 'Why not PCA here?', context: vizData, prompt: 'The scatter plots show clear dependencies, suggesting dimension reduction. Why is PCA nevertheless not a sensible method for this dataset? (Assume we do want to reduce the dimension.)', model: 'The relationship between the variables is non-linear (x vs y is an inverted U); PCA only captures linear structure, so it cannot compress this well.' },
  ],
};
// Fix the 1a model answer wording.
o15.questions[0].model = R`Positions 2, 3, 4, 5, 6 and 7 match: $\text{SMC} = \frac{6}{10} = 0.6$.`;

export const PAST_EXAMS = [s26, e24, o15];

// Give every past question a stable id.
for (const ex of PAST_EXAMS) {
  for (const q of ex.questions) {
    q.id = `past:${ex.id}:${q.n}`;
    q.source = ex.title;
    q.type = ex.kind === 'open' ? 'open' : 'mcq';
  }
}

export function findPast(id) {
  for (const ex of PAST_EXAMS) for (const q of ex.questions) if (q.id === id) return q;
  return null;
}
