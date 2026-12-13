const R = String.raw;
export const FORMULAS = [
  { title: 'Attribute types', items: [
    ['Operations', 'Nominal: $=$, $\\neq$. Ordinal adds $<$, $>$. Interval adds $+$, $-$. Ratio adds $\\times$, $\\div$. Each type keeps the operations of the types before it.'],
    ['Permissible transformations', R`Nominal: any one-to-one mapping · Ordinal: order-preserving $f$ · Interval: $x' = ax + b$ · Ratio: $x' = ax$ ($a>0$).`],
  ] },
  { title: 'Similarity & distance', items: [
    ['Binary counts', R`$f_{11}, f_{00}, f_{10}, f_{01}$: positions where $(x,y)$ equals $(1,1)$, $(0,0)$, $(1,0)$, $(0,1)$.`],
    ['Simple matching', R`$$\text{SMC} = \frac{f_{11}+f_{00}}{f_{11}+f_{10}+f_{01}+f_{00}}$$`],
    ['Jaccard', R`$$J = \frac{f_{11}}{f_{11}+f_{10}+f_{01}}$$ Ignores 00 matches; $\text{SMC}\ge J$.`],
    ['Cosine', R`$$\cos(\mathbf x,\mathbf y) = \frac{\mathbf x^T\mathbf y}{\|\mathbf x\|\,\|\mathbf y\|}$$`],
    ['Extended Jaccard (Tanimoto)', R`$$EJ(\mathbf x,\mathbf y) = \frac{\mathbf x^T\mathbf y}{\|\mathbf x\|^2+\|\mathbf y\|^2-\mathbf x^T\mathbf y}$$`],
    ['Correlation', R`$$\operatorname{corr}(\mathbf x,\mathbf y)=\frac{s_{xy}}{s_x s_y},\quad s_{xy}=\frac{1}{n-1}\sum_k (x_k-\bar x)(y_k-\bar y)$$`],
    ['Minkowski', R`$$d_r(\mathbf x,\mathbf y) = \Big(\sum_k |x_k-y_k|^r\Big)^{1/r}$$ $r=1$ Manhattan (Hamming for binary), $r=2$ Euclidean, $r\to\infty$ supremum $\max_k|x_k-y_k|$.`],
    ['SMC vs Euclid (binary)', R`$$\text{SMC} = 1-\frac{d_2^2}{n},\qquad d_2 = \sqrt{n - n\cdot\text{SMC}}$$`],
    ['Simple attributes', R`Nominal: $d = 0$ if equal, else $1$. Ordinal (values $0..n-1$): $d = \frac{|p-q|}{n-1}$. Interval/ratio: $d=|p-q|$. Always $s = 1-d$.`],
    ['Rescaling', R`$$s' = \frac{s-\min_s}{\max_s-\min_s},\qquad d' = \frac{d-\min_d}{\max_d-\min_d}$$`],
    ['Metric', R`$d(p,q)\ge 0$ ($=0$ iff $p=q$); $d(p,q)=d(q,p)$; $d(p,r)\le d(p,q)+d(q,r)$.`],
  ] },
  { title: 'Summary statistics', items: [
    ['Mean, median', R`$\bar x = \frac1m\sum_i x_i$; median $=$ 50th percentile (middle value, or mean of the two middle values).`],
    ['Spread', R`$\text{range} = \max-\min$, $\;s^2 = \frac{1}{m-1}\sum_i (x_i-\bar x)^2$, $\;s=\sqrt{s^2}$`],
    ['AAD and MAD', R`$$\text{AAD}(x)=\frac1m\sum_i|x_i-\bar x|$$ $$\text{MAD}(x)=\operatorname{median}\big(|x_1-\bar x|,\dots,|x_m-\bar x|\big)$$`],
    ['Boxplot', R`Box from $Q_1$ to $Q_3$, line at the median, $\text{IQR}=Q_3-Q_1$. Outliers: beyond $Q_1-1.5\,\text{IQR}$ or $Q_3+1.5\,\text{IQR}$; whiskers reach the most extreme non-outliers.`],
    ['Skew', 'Right-skewed (long right tail): mean > median. Left-skewed: mean < median.'],
  ] },
  { title: 'Preprocessing', items: [
    ['Normalization', R`Min–max: $x' = \frac{x-\min}{\max-\min}$. Standardization: $z = \frac{x-\bar x}{s}$.`],
    ['Equal width', R`$k$ intervals of width $\frac{\max-\min}{k}$ (sensitive to outliers).`],
    ['Equal frequency', R`About $\frac{m}{k}$ objects per interval.`],
    ['Binarization', R`Binary code for $m$ categories: $\lceil\log_2 m\rceil$ bits; one-hot: $m$ asymmetric binary attributes.`],
  ] },
  { title: 'PCA & SVD', items: [
    ['Decomposition', R`Centre: $\tilde{\mathbf X} = \mathbf X - \mathbf 1\boldsymbol\mu^T$. SVD: $\tilde{\mathbf X} = \mathbf U\boldsymbol\Sigma\mathbf V^T$; columns of $\mathbf V$ are the (orthonormal) principal directions; $\sigma_1\ge\sigma_2\ge\dots\ge0$.`],
    ['Variance explained', R`$$\rho_i = \frac{\sigma_i^2}{\sum_k \sigma_k^2}$$`],
    ['Projection', R`$$\mathbf z = \tilde{\mathbf x}^T \mathbf V_k \quad(\text{first } k \text{ columns}),\qquad \mathbf Z = \tilde{\mathbf X}\mathbf V = \mathbf U\boldsymbol\Sigma$$`],
    ['Sign of a projection', R`$z_j = \sum_i \tilde x_i V_{ij}$: high values of attributes with positive weights (and low values where weights are negative) give a positive coordinate.`],
  ] },
  { title: 'Decision trees', items: [
    ['Gini', R`$$\text{Gini}(t) = 1-\sum_{i=1}^c p(i\mid t)^2$$ max $1-\frac1c$ (0.5 for two classes).`],
    ['Entropy', R`$$\text{Entropy}(t) = -\sum_{i=1}^c p(i\mid t)\log_2 p(i\mid t)$$ max $\log_2 c$.`],
    ['Classification error', R`$$\text{Error}(t) = 1-\max_i p(i\mid t)$$`],
    ['Gain', R`$$\Delta = I(\text{parent}) - \sum_{j=1}^k \frac{N(v_j)}{N} I(v_j)$$ With entropy: information gain $\Delta_\text{info}$.`],
    ['Gain ratio', R`$$\text{GainRATIO} = \frac{\Delta_\text{info}}{\text{SplitINFO}},\quad \text{SplitINFO} = -\sum_{j=1}^k \frac{n_j}{n}\log_2\frac{n_j}{n}$$ penalises many-valued attributes.`],
    ['$L_p$ norms', R`$\|\mathbf x\|_1 = \sum|x_k|$ (diamond), $\|\mathbf x\|_2$ (circle), $\|\mathbf x\|_\infty = \max|x_k|$ (square).`],
  ] },
  { title: 'Evaluation', items: [
    ['Confusion matrix', 'Rows: actual class, columns: predicted. TP, FN (actual +), FP, TN (actual −).'],
    ['Rates', R`$$\text{acc}=\frac{TP+TN}{N},\ \text{err}=\frac{FP+FN}{N},\ \text{precision}=\frac{TP}{TP+FP},\ \text{TPR}=\frac{TP}{TP+FN},\ \text{FPR}=\frac{FP}{FP+TN}$$`],
    ['F₁ and specificity', R`$F_1 = \frac{2TP}{2TP+FP+FN}$, specificity $=\frac{TN}{TN+FP} = 1-\text{FPR}$.`],
    ['ROC & AUC', R`Lower the threshold from $+\infty$: each positive steps up $\frac1P$, each negative steps right $\frac1N$. $$\text{AUC} = P(\text{score}(+) > \text{score}(-)) = \frac{\#\text{correctly ordered pairs}}{P\cdot N}$$ Random: 0.5, perfect: 1.`],
  ] },
  { title: 'Model selection', items: [
    ['K-fold CV', R`Train on $\frac{K-1}{K}N$, test on $\frac{N}{K}$, $K$ times. LOOCV: $K=N$.`],
    ['Nested CV', R`$$\#\text{models} = K_\text{out}\,(K_\text{in}\cdot L + 1)$$ with $L$ hyperparameter settings.`],
    ['Sign test', R`Use only the $d$ disagreements; $X\sim\text{Bin}(d,\frac12)$; two-sided $p = 2\,P(X\le\min(k, d-k))$.`],
  ] },
  { title: 'Probabilistic classifiers', items: [
    ['Bayes rule', R`$$P(C\mid \mathbf x) = \frac{P(\mathbf x\mid C)P(C)}{\sum_{C'} P(\mathbf x\mid C')P(C')}$$`],
    ['Naive Bayes', R`$$P(\mathbf x\mid C) = \prod_j P(x_j\mid C)$$ with frequency estimates $P(x_j=v\mid C) = \frac{\#\{C, x_j=v\}}{\#C}$.`],
    ['Likelihood', R`$$L(\theta) = \prod_{i=1}^N p(x_i\mid\theta),\qquad \hat\theta_\text{ML} = \arg\max_\theta L(\theta)$$ Bernoulli: $\hat p = k/n$. Uniform$[0,\theta]$: $\hat\theta=\max_i x_i$.`],
    ['Logistic regression', R`$$P(y=1\mid\mathbf x) = \sigma(\mathbf w^T\mathbf x + b) = \frac{1}{1+e^{-(\mathbf w^T\mathbf x+b)}}$$ Discriminative, linear decision boundary.`],
  ] },
];
