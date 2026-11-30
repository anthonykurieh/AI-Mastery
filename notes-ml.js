/* Study notes for ML & Deep Learning Foundations. One page per module. */
window.NOTES_PDF = 'pdf/ml';
window.NOTES = [
["m1", "The ML Landscape & Project Workflow", `
## 1. What ML is, and when not to use it
A system learns if its **performance** on a **task** improves with **experience** (data). Use ML when rules are too many, unknown or drifting.
- Vocabulary: instance (row), features (inputs), label/target, model, **parameters** (learned) vs **hyperparameters** (chosen, then tuned)
- Good fits: spam, fraud, recommendations, images, speech, segmentation, anomaly detection
- **Do not use ML** when a simple rule works, there is no data or no labels, law demands a fully transparent decision, errors are unbounded with no human backstop, or nobody will act on the output
- First question: what is today's baseline, and what decision changes if the prediction is good?
## 2. The four learning paradigms
✎ {"t":"tree","root":"How does it learn?","kids":["Supervised","Unsupervised","Self-supervised","Reinforcement"],"leaves":[["classification","regression"],["clustering","anomaly detection"],["next-word prediction","masked patches"],["reward → policy","games, robotics"]],"cap":"Supervised learning carries most business value; self-supervised pretraining powers foundation models."}
- **Supervised**: labelled pairs; bottleneck is labelling cost
- **Unsupervised**: no labels; useful for exploration, hard to evaluate
- **Self-supervised**: labels generated from the data itself, then fine-tune on a small labelled set. **Semi-supervised** mixes a few labels with many unlabelled rows
- **Reinforcement**: agent, environment, reward, policy; needs cheap trials or a simulator
## 3. How systems learn
- **Batch**: train on all data at once, retrain on a schedule; simple and reproducible, slow to react
- **Online**: update per example or mini-batch; the learning rate trades adapting against forgetting; enables **out-of-core** training; bad data hurts in real time, so monitor and keep rollback
- **Instance-based** (k-NN): store examples, predict by similarity; needs a good distance and scaled features
- **Model-based** (linear, trees, neural nets): fit parameters by minimising a **cost function**; fast prediction
- **No free lunch**: no algorithm wins everywhere, so compare a few under a fair evaluation
## 4. The six failure modes
- **Too little data**: unstable model → more data, simpler model, transfer learning
- **Non-representative data**: sampling bias or sampling noise → sample the population you will serve
- **Poor quality**: errors, outliers, missing values, inconsistent labels → clean and audit
- **Irrelevant features**: fake patterns → feature selection and engineering
- **Overfitting**: train ≪ validation error → regularise, simplify, add data
- **Underfitting**: both errors high → richer model, better features, less regularisation
✎ {"t":"curve","cap":"As model complexity grows, training error keeps falling while validation error forms a U. The bottom of the U is the sweet spot."}
## 5. The end-to-end project
✎ {"t":"flow","items":["Frame|objective, baseline, metric","Get data|lock the test set","Explore|training copy only","Prepare|pipeline","Model|shortlist + CV","Tune|then test once","Launch|monitor, retrain"],"cap":"Most of the effort sits before and after the modelling step."}
- **Imputation**: median (numeric) or most frequent (categorical); add a ‘was missing’ flag if useful
- **Scaling**: standardise (x − mean) / std; needed for k-NN, SVMs, linear and neural models; trees do not care
- **Encoding**: one-hot by default (handle unknown categories), ordinal only for truly ordered values
- **Fit on train, transform everywhere**. A Pipeline + ColumnTransformer ships as one object and prevents training-serving skew
## 6. Splits and cross-validation
- **Train** learns parameters · **validation** tunes and selects · **test** scores once at the end
- Picking the best of many configs overfits validation, which is why the test set exists
- Test-set precision: 95% margin ≈ 1.96 × √(p(1 − p)/n). At 1,000 rows and 90% accuracy, about ±1.9 points
- **Stratify** on the target (and key subgroups) so rare classes keep their share
- **k-fold CV**: average of k scores plus a spread, at k times the cost. Use **time-based** splits for time series and **group k-fold** when one entity has many rows
## 7. Data leakage
✎ {"t":"compare","cols":[{"title":"Target leakage","items":["‘took antibiotics’ predicting pneumonia","‘closure reason’ predicting churn","‘collection calls’ predicting default"]},{"title":"Train-test contamination","items":["scaling or imputing before splitting","oversampling before splitting","duplicates across splits","shuffling time-ordered data"]}],"cap":"Both give brilliant offline scores and a model that fails on launch."}
- The test: at the moment of prediction in production, would this value exist and have this value?
- A suspiciously perfect score is a reason to hunt for leaks
> "Before choosing a model I fix the metric and the baseline, lock away a test set, and put every learned transform inside a pipeline that is refit in each cross-validation fold, so the number I report is one I would bet on in production."
`],
["m2", "Classification & Model Evaluation", `
## 1. The confusion matrix
✎ {"t":"matrix","x":"predicted: positive → negative","y":"actual: positive ↑ negative ↓","cells":["TP|caught","FN|missed, type II","FP|false alarm, type I","TN|correctly ignored"],"hl":1,"cap":"Ask what each cell costs the business before choosing a metric."}
- **Accuracy** = (TP + TN) / N. Treats all errors as equal and is dominated by the majority class
- Worked example: 10,000 patients, 100 sick. TP 80, FN 20, FP 120, TN 9,780 → accuracy **98.6%**, while ‘everyone is healthy’ scores **99.0%**
- Always quote the **majority-class baseline** next to accuracy
## 2. Precision, recall, F1
- **Precision** = TP / (TP + FP) → 80 / 200 = 40%. Of the flags, how many were real?
- **Recall** = TP / (TP + FN) → 80 / 100 = 80%. Of the real cases, how many did we catch?
- Neither uses TN, so a mountain of easy negatives cannot inflate them
- **F1** = 2PR / (P + R) → 0.53. Harmonic mean, dragged toward the weaker value (P 1.0, R 0.02 → F1 ≈ 0.04)
- **F-beta**: β = 2 favours recall, β = 0.5 favours precision
- Precision depends on the base rate: same model, rarer disease, lower precision
## 3. Thresholds and curves
- The model outputs a score; the **threshold** is a business decision. Higher threshold → precision up, recall down
- **PR curve**: precision vs recall; summary = average precision (PR-AUC); random baseline = **prevalence**
- **ROC curve**: TPR vs FPR; **AUC** = P(random positive scores above random negative); random = 0.5
- On rare events ROC flatters: FPR 1% on 999,000 legit transactions = 9,990 false alarms
✎ {"t":"compare","cols":[{"title":"Use PR curves","items":["rare positive class","you care mainly about positives","fraud, defects, rare disease, search"]},{"title":"Use ROC curves","items":["roughly balanced classes","both classes matter","comparing across different base rates"]}],"cap":"Curves choose the model. Costs or capacity choose the operating point."}
- Tune the threshold on validation data; the test set stays untouched
## 4. Multiclass and multilabel
- Multiclass: one-vs-rest per class, then average
- **Macro**: each class equal · **weighted**: by support · **micro**: each item equal (= accuracy for single-label)
- Example: Billing F1 0.95 (900), Technical 0.60 (80), Legal 0.20 (20) → weighted ≈ 0.91, macro ≈ 0.58
- Multilabel: per-label binary metrics with macro or micro; **subset accuracy** (exact match) is harsh, **Hamming loss** is forgiving
- Show the per-class table: averages hide the class that causes the incident
## 5. Regression metrics
- **MAE** = mean |error|, robust, optimal constant = median · **MSE** = mean error², units squared
- **RMSE** = √MSE, target units, optimal constant = mean, punishes big misses · **R²** = 1 − SS_res / SS_tot, can be negative
- MAPE is intuitive for business but explodes near zero actuals
✎ {"t":"bars","items":[["MAE, 4 normal errors",11,"2.0"],["RMSE, 4 normal errors",12,"2.1"],["MAE, + one 40-min miss",53,"9.6"],["RMSE, + one 40-min miss",100,"18.0"]],"title":"One outlier, two metrics (minutes)","cap":"RMSE far above MAE means a few large errors dominate."}
## 6. Imbalance and calibration
- Order of remedies: fix the metric and **move the threshold** → **class weights** (balanced = inverse frequency) → **resampling** (undersample, oversample, SMOTE) → get more positives
- Resample **inside** training folds only; oversampling before the split is a leak
- Weights and resampling inflate minority scores, so **recalibrate**
- **Calibrated**: among cases scored 0.8, about 80% are positive. Check with a reliability diagram or **Brier score**
- **Platt scaling** (logistic fit, small data) vs **isotonic regression** (flexible, needs more data), always on held-out data
## 7. Choosing the metric from cost
- Expected cost = FN × C_FN + FP × C_FP. Flag when p > **C_FP / (C_FP + C_FN)**
✎ {"t":"fraction","top":"C_FP = $5","bottom":"C_FP + C_FN = $5 + $150","note":"≈ 3.2%: challenge a transaction even at low fraud probability","cap":"When a miss costs thirty times a false alarm, the 0.5 default is badly wrong."}
- Without calibrated scores: compute cost at each threshold on validation data and take the minimum
- **Capacity**: a fixed review queue turns the metric into precision@k
- **Tiers**: hard action for very high scores, soft action (challenge, review) in the middle band
> "Accuracy only tells me how common the majority class is. I compare models on PR-AUC, calibrate the winner, and set the threshold where a false alarm and a miss cost the same in expectation, which for fraud is usually far below 0.5."
`],
["m3", "Training Models: Regression, Gradient Descent & Regularization", `
## 1. Linear regression and the normal equation
- Model: **ŷ = θᵀx** (bias folded in via a constant 1). Cost: **MSE = (1/m)·Σ(θᵀx − y)²**, a convex bowl.
- **Normal equation**: θ = (XᵀX)⁻¹Xᵀy. One shot, no learning rate.
- Cost is ~O(n^2.4 to n³) in **features**, linear in rows, needs all data in memory. sklearn's LinearRegression uses an SVD pseudo-inverse (~O(n²)) that survives collinear features.
- Breaks down for very wide or sparse data, and does not exist for logistic regression or neural nets.
## 2. Gradient descent
- Update: **θ ← θ − η·∇J(θ)**; for MSE the gradient is (2/m)·Xᵀ(Xθ − y).
- **Batch**: all rows, smooth but slow per step. **Stochastic**: one row, noisy, cheap, never settles without a schedule. **Mini-batch**: 16-1,024 rows, the default.
- **Learning rate**: on f(x) = a·x² each step multiplies x by r = 1 − 2aη. Stable only if η < 1/a; zig-zag if 1/(2a) < η < 1/a; diverges above 1/a.
- **Scaling**: unscaled features stretch the bowl, so the steepest axis caps η and shallow axes crawl. Standardise first; fit the scaler on train only.
✎ {"t":"compare","cols":[{"title":"Normal equation","items":["Exact, closed form","No η to tune","~O(n³) in features","All data in memory","Linear models only"]},{"title":"Gradient descent","items":["Iterative, approximate","Needs η and scaling","Scales to any n and m","Streams mini-batches","Works for any differentiable model"]}],"cap":"Two routes to the same minimum of a convex MSE"}
## 3. Polynomial regression and learning curves
- Add x², x³ and interactions, then fit a linear model. Columns = (n + d)!/(d!·n!): 10 features at degree 3 gives 286.
- **Learning curves**: train on growing subsets, plot train and validation error vs set size.
- Both high and close, above the noise floor: **underfitting**. More data will not help; use a richer model or better features.
- Low train, much higher validation, gap narrowing: **overfitting**. More data, regularisation or a simpler model will help.
✎ {"t":"curve","cap":"Training error keeps falling with complexity; validation error is U-shaped. Aim for the bottom of the U."}
## 4. Bias-variance trade-off
- **Expected error = Bias² + Variance + Irreducible noise.**
- Bias: wrong assumptions. Variance: sensitivity to the sample. Noise: in the data.
- More complexity lowers bias and raises variance.
✎ {"t":"matrix","x":"variance: low → high","y":"bias: low (top) → high (bottom)","cells":["Ideal|low bias, low variance","Overfit|low bias, high variance","Underfit|high bias, low variance","Worst|high bias, high variance"],"hl":0,"cap":"Diagnose with learning curves, then pick the matching fix"}
## 5. Regularisation
- **Ridge (L2)**: + α·Σθᵢ². Shrinks all weights, none exactly zero; fixes singular XᵀX.
- **Lasso (L1)**: + α·Σ|θᵢ|. Constant-size push drives weak weights to exactly zero, so it selects features. Unstable with correlated features.
- **Elastic net**: r·α·Σ|θ| + (1 − r)·α·Σθ². Sparse and stable with correlated groups or when n > m.
- **Always scale first**; tune α on a log grid with CV. In sklearn's LogisticRegression and SVC, **C = inverse strength**.
- **Early stopping**: stop when validation error stops improving (patience), restore the best checkpoint.
✎ {"t":"table","rows":[["Penalty","Weights","Use when"],["Ridge L2","All shrink, none zero","Default, collinear features"],["Lasso L1","Many exactly zero","Few features matter, want sparsity"],["Elastic net","Sparse, group-stable","Correlated features or n > m"]],"cap":"Pick the penalty by what you want the weights to look like"}
## 6. Logistic and softmax regression
- **p̂ = σ(θᵀx)**, σ(t) = 1/(1 + e⁻ᵗ). Boundary at θᵀx = 0, so it is linear.
- Weights are log-odds: weight 0.7 means odds × e^0.7 ≈ 2.0 per unit. This is why lenders and clinicians trust it.
- **Log loss**: cost −log p̂ for a positive. p̂ = 0.9 costs 0.11; p̂ = 0.01 costs 4.61. Convex, no closed form.
- **Softmax**: p̂ₖ = exp(sₖ)/Σ exp(sⱼ). Scores [2, 1, 0] give [0.665, 0.245, 0.090].
- **Cross-entropy** = −log of the true class's probability. Multi-label problems use independent sigmoids instead.
✎ {"t":"flow","items":["Features x","Linear score θᵀx|logit","Sigmoid / softmax|probabilities","Log loss / cross-entropy|train with GD"],"cap":"The same pipeline is the last layer of almost every neural classifier"}
> "Training is walking downhill on a cost function: scale the features, pick a learning rate that doesn't diverge, read the learning curves to tell bias from variance, and regularise with L2, L1 or early stopping when the gap opens up."
`],
["m4", "SVMs, Decision Trees & Ensembles", `
## 1. Support vector machines
- Classifier: sign(wᵀx + b). Margin width = **2/‖w‖**, so maximise the margin by minimising ½‖w‖². Convex, unique solution.
- **Support vectors** sit on the kerbs; everything else is irrelevant to the boundary.
- **Hard margin**: no violations, breaks on noise. **Soft margin**: hinge loss max(0, 1 − y·score), priced by **C**.
- Large C = narrow street, overfit risk. Small C = wide street, more regularisation.
- Always **scale features**; the distance in the kernel is dominated by large-unit features.
## 2. Kernels and cost
- **Kernel trick**: K(a, b) = dot product in an expanded space, never built.
- **Polynomial** (γ·aᵀb + r)^d; **RBF** exp(−γ‖a − b‖²). High γ = narrow bells = wiggly boundary.
- Overfitting RBF SVM: lower γ, lower C, or both. Grid-search them together on a log scale.
- Kernel SVC trains in ~O(m²) to O(m³): great up to tens of thousands of rows, poor at millions. LinearSVC scales linearly.
- **SVR**: fit points inside an ε-wide street; only points on or outside the edge are support vectors.
✎ {"t":"table","rows":[["Setting","Boundary","Risk"],["High γ, high C","Wiggly, hugs the data","Overfit"],["Low γ, low C","Very smooth, wide street","Underfit"],["Middle of both","Balanced","Tune jointly by CV"]],"cap":"γ and C are the two dials of an RBF SVM: high γ and high C together is the classic overfitting corner"}
## 3. Decision trees and CART
- Nodes test one feature against a threshold; leaves predict the majority class or the mean.
- **CART** cost: J = (m_L/m)·G_L + (m_R/m)·G_R. Try every feature and threshold, keep the lowest, recurse. **Greedy**, not globally optimal.
- **Gini** = 1 − Σ pₖ²; **entropy** = −Σ pₖ log₂ pₖ. Same trees in practice; Gini is faster.
- Worked: 50/50 parent → children 40/10 and 10/40 → weighted Gini 0.32, gain 0.18; information gain 0.278 bits.
- Misclassification error is too blunt: a split can purify children without flipping a majority, giving zero error gain.
- Regularise: lower max_depth, raise min_samples_leaf / min_samples_split, cap max_leaf_nodes, prune with ccp_alpha.
- Weaknesses: **axis-aligned** splits (rotation hurts) and **instability** (high variance).
✎ {"t":"tree","root":"Parent 50 A / 50 B · Gini 0.50","kids":["Left 40 A / 10 B","Right 10 A / 40 B"],"leaves":[["Gini 0.32"],["Gini 0.32"]],"cap":"Weighted child Gini 0.32, so the Gini gain is 0.18"}
## 4. Voting, bagging and random forests
- Independent voters: 25 models at 60% → majority right ~85%. 1,000 at 51% → ~74%.
- **Var(avg) = ρσ² + (1 − ρ)σ²/n**: correlation ρ sets a floor. Every ensemble trick lowers ρ.
- **Hard voting** = most common class; **soft voting** = average probabilities, usually better.
- **Bagging** (with replacement) / **pasting** (without): same bias, much lower variance, parallel.
- **OOB**: ~63% of rows in each bootstrap sample, ~37% left out → free validation via oob_score.
- **Random forest** = bagged trees + random feature subset at each split (~√n). **Extra-Trees** also randomise thresholds.
- More trees never overfit, they just cost time.
- **Importance caveats**: MDI inflates high-cardinality features, uses training data, splits credit among correlated features. Use permutation importance or SHAP; importance is not causation.
## 5. Boosting and stacking
- **AdaBoost**: reweight misclassified rows; learner weight α = η·log((1 − r)/r). Sensitive to label noise.
- **Gradient boosting**: F₀ = mean; each tree fits residuals (negative gradient); add η × tree.
- Halve η → roughly double the trees. Choose tree count with **early stopping**; subsample rows and columns (~0.8).
- **XGBoost** (2nd-order, regularised leaves), **LightGBM** (histograms, leaf-wise, num_leaves), **CatBoost** (native categoricals). All handle missing values.
- **Stacking**: blender trained on **out-of-fold** predictions; in-sample predictions leak.
✎ {"t":"compare","cols":[{"title":"Bagging / random forest","items":["Parallel, independent models","Deep trees","Cuts variance","More trees: never overfits","Low tuning effort"]},{"title":"Boosting","items":["Sequential, fixes residuals","Shallow trees","Cuts bias","Needs early stopping","Rewards careful tuning"]}],"cap":"Two opposite ways to combine trees"}
## 6. Trees vs deep learning on tabular data
- Boosted trees still win on most tabular problems up to a few million rows.
- Why: heterogeneous columns, sharp thresholds, many useless features, missing values, no need for scaling; trains in minutes on CPU.
- Deep learning wins on images, text, audio, sequences, very large or multimodal data, and with transfer learning.
- Regulated settings (credit): constrained boosting (monotonic constraints) plus SHAP reason codes is the usual middle path.
✎ {"t":"flow","items":["Tabular problem","GBM baseline|LightGBM / XGBoost + early stopping","Compare with simple model|logistic regression","Neural net only if needed|text, images, huge data"],"cap":"Default model-selection path for tables"}
> "Bagging averages away variance, boosting fits residuals to cut bias, and on tabular data a well-tuned gradient-boosted tree model is the baseline any deep network has to beat."
`],
["m5", "Unsupervised Learning & Dimensionality Reduction", `
## 1. The curse of dimensionality
- Coverage needs grow **exponentially** with dimension: 10 points cover a line, 10^20 would be needed for 20 features at the same spacing.
- Consequences: data is **sparse**, nearest and farthest distances **converge**, predictions become extrapolations, and spurious correlations are easy to **overfit**.
- Remedies: more data (rarely possible), feature selection, or **dimensionality reduction**.
- Benefits of reducing: speed, storage, plots, some denoising. Costs: lost information, extra pipeline step, features lose business names.
✎ {"t":"compare","cols":[{"title":"Projection","items":["Data near a flat subspace","Linear: PCA","Has transform for new data","Fails on rolled-up shapes"]},{"title":"Manifold learning","items":["Data on a curved surface","Nonlinear: LLE, Isomap, t-SNE, UMAP","Unrolls, keeps neighbours","Slower; often no transform"]}],"cap":"Two families of dimensionality reduction"}
## 2. PCA
- PC1 = direction of **maximum variance**; each next PC = maximum remaining variance, **orthogonal** to the rest.
- Same as minimising squared projection error. Computed from the **eigenvectors** of the covariance matrix (via SVD in practice); **eigenvalues** = variance per component.
- **Standardise first**: variance depends on units, so unscaled dollars dominate.
- Explained variance ratio = λi / Σλ. Choose k by cumulative target (90 to 95%), scree elbow, or **cross-validating the downstream pipeline**. Two or three for plots.
- Compression: keep k of d numbers per row; inverse_transform reconstructs, error = discarded variance. ~150 of 784 pixel components keep 95% on digit images.
- IncrementalPCA for data that will not fit in memory; randomized SVD when k is much smaller than d.
- **Kernel PCA**: kernel trick for nonlinear projections; tune kernel and gamma via downstream score; O(n²) memory.
- Limits: unsupervised (may drop a predictive low-variance direction); not a cure for overfitting.
✎ {"t":"bars","items":[["PC1",51,"51%"],["PC2",25,"76%"],["PC3",12,"88%"],["PC4",6,"94%"],["PC5",4,"98%"],["PC6",2,"100%"]],"title":"Variance per component (label = cumulative)","cap":"Four components needed to pass 90%"}
## 3. t-SNE and UMAP: look, don't model
- Build 2D maps that keep **local neighbourhoods**. t-SNE knob: perplexity (5 to 50). UMAP: faster, a bit more global structure, can transform new points.
- Cluster **sizes** and **gaps** on the map are not meaningful; results vary with seed and settings.
- Never cluster on t-SNE coordinates as evidence or feed them to a classifier. Confirm patterns in the original space.
## 4. k-means
- Loop: **assign** each point to nearest centroid, **update** centroid to the cluster mean, repeat until stable. Converges, but to a local optimum: use n_init restarts and keep lowest **inertia**.
- **k-means++** spreads initial centroids (probability ∝ squared distance). Default in scikit-learn.
- Choose k: **elbow** of inertia vs k (inertia always falls), **silhouette** s = (b − a)/max(a, b), and whether segments are **actionable**.
- Assumes round, similar-sized clusters, comparable feature scales, few outliers, numeric features. O(n·k·d) per iteration; mini-batch k-means for scale.
- Uses: segmentation, distance-to-centroid features, colour quantisation, **semi-supervised labelling** (label the point nearest each centroid, propagate).
✎ {"t":"cycle","items":["Init with k-means++","Assign to nearest centroid","Move centroid to mean","Check: anything changed?"],"center":"minimise inertia","cap":"Lloyd's algorithm"}
## 5. Beyond k-means: DBSCAN, hierarchy, mixtures
- **DBSCAN**: eps radius, min_samples for a core point; clusters = connected core points; noise = −1. Any shape, no k. Struggles with varying density; choose eps from a k-distance plot; no predict (use k-NN on core points). HDBSCAN handles varying density.
- **Agglomerative**: merge closest clusters bottom-up. Linkage: single (chains), complete (compact), average, **Ward** (minimal variance increase, the default). **Dendrogram** height = merge distance; cut to get k. O(n²) memory.
- **GMM**: k Gaussians with own mean, covariance, weight; **EM** alternates responsibilities (E) and parameter updates (M). **Soft assignment**, elliptical clusters, generative. covariance_type trades flexibility for parameters. Choose k by **BIC**/AIC.
✎ {"t":"table","rows":[["Need","Pick","Watch"],["Round blobs, known k","k-means","Scale; outliers"],["Odd shapes + noise","DBSCAN / HDBSCAN","eps; varying density"],["Hierarchy, small n","Agglomerative (Ward)","O(n²) memory"],["Soft membership, ellipses","GMM (BIC for k)","Local optima"]],"cap":"Choosing a clustering algorithm"}
## 6. Anomaly detection and practical use
- Anomaly = point in a **low-density** region. Tools: GMM log-density below a percentile (e.g. lowest 2%), **Isolation Forest** (few random splits to isolate), LOF, one-class SVM, DBSCAN noise.
- **Outlier detection** (dirty training data) vs **novelty detection** (train clean, flag new oddities).
- Evaluate with expert review of the top-ranked cases: precision at k. Unusual is not always bad.
- Segmentation workflow: one row per customer, RFM + behaviour features, log-transform skew, standardise, sweep k, check stability, name segments, A/B test the actions.
> "PCA keeps the directions of greatest variance, k-means finds round clusters by minimising inertia, and when shapes are odd or membership is soft I switch to DBSCAN or a Gaussian mixture; either way I scale first and validate segments by whether the business can act on them."
`],
["m6", "Probability, Statistics & the Maths Behind ML", `
## 1. Probability and Bayes
- Complement 1 − P(A); union P(A) + P(B) − P(A and B); independence P(A)·P(B); conditional P(A | B) = P(A and B)/P(B).
- **Bayes**: P(H | E) = P(E | H)·P(H) / P(E). Prior, likelihood, evidence, posterior.
- **Base rates dominate** when the condition is rare. 1% prevalence, 90% sensitivity, 91% specificity: per 10,000, 90 true positives vs 891 false positives, so P(sick | +) ≈ **9%**. A second positive lifts it to about 50%.
- ML version: precision depends on prevalence. Rare-event models need precision-recall curves; precision drops when deployed to a lower base rate.
✎ {"t":"tree","root":"10,000 people","kids":["100 sick","9,900 healthy"],"leaves":[["90 test +","10 test −"],["891 test +","9,009 test −"]],"cap":"P(sick | +) = 90 / 981 ≈ 9%"}
## 2. Naive Bayes
- P(class | x) ∝ P(class) × Π P(xi | class), assuming **conditional independence** of features.
- Example: P(spam) = 0.4, ‘free' in 30% of spam and 2% of ham: 0.12 vs 0.012, so ≈ 91% spam.
- Probabilities overconfident, rankings often good. Use **log-probabilities** and **Laplace smoothing**. Multinomial, Bernoulli and Gaussian variants.
## 3. Distributions, expectation, variance
- **Bernoulli** (binary label), **binomial** (conversions in n visitors), **Gaussian** (noise, CLT, 68/95/99.7), **Poisson** (counts per interval, mean = variance), **categorical** (softmax output).
- E[X] is linear even under dependence. Var(X) = E[X²] − μ². Variances of independent variables add.
- Standard error of a mean = σ/√n: 4× data halves the uncertainty.
- 1,000 visitors at 5%: mean 50, sd ≈ 6.9.
## 4. MLE, MAP and where losses come from
- **MLE**: maximise the likelihood of the data; in practice minimise **negative log-likelihood**. 7 heads in 10 gives p̂ = 0.7.
- Gaussian noise → **MSE**. Bernoulli label → **binary cross-entropy**. Categorical → softmax cross-entropy. Laplace noise → MAE. Poisson → Poisson deviance.
- **MAP** = likelihood × prior. Prior pulls estimates toward plausible values and fades as data grows. Gaussian prior → **L2**; Laplace prior → **L1**.
✎ {"t":"flow","items":["Assume a noise distribution","Write the likelihood","Take −log|sum over data","Minimise|= your loss function"],"cap":"Every standard loss is a negative log-likelihood"}
## 5. Hypothesis tests and A/B tests
- H0 = no difference. **p-value** = P(data this extreme | H0), not P(H0). α = 0.05 is the Type I rate; **power** 1 − β, target 80%.
- Example: 500/10,000 vs 560/10,000 → 12% lift, z ≈ 1.89, p ≈ 0.058, 95% CI ≈ −0.02 to +1.22 pts. Promising but underpowered.
- **CI** = estimate ± 1.96 SE; shows size and uncertainty together. Width ∝ 1/√n.
- Sample size per arm ≈ 16 p(1 − p)/δ². 5% baseline, δ = 0.5 pts → ≈ 30,400 per arm.
- Pitfalls: **peeking**, many metrics (Bonferroni), sample ratio mismatch, novelty and weekly cycles, practical vs statistical significance.
- Offline model comparisons: **bootstrap** the test set for a CI on the difference.
✎ {"t":"matrix","x":"Reality: no effect → real effect","y":"Decision: ship ↑ / don't ship ↓","cells":["Type I error|false positive, rate α","Correct|power 1 − β","Correct|1 − α","Type II error|missed effect, rate β"],"hl":1,"cap":"The four outcomes of a test"}
## 6. Linear algebra and calculus
- **Dot product** Σ aibi = ‖a‖‖b‖cos θ. **Cosine similarity** ignores length: (1,2,2) vs (2,1,2) = 8/9 ≈ 0.89.
- **Shapes**: (m × n)(n × p) = (m × p). Dense layer: (32 × 784)(784 × 128) = (32 × 128). Not commutative.
- **Eigenvectors** Av = λv: covariance eigenvectors = PCA components, eigenvalues = variances. SVD generalises.
- **Gradient** = vector of partial derivatives, points uphill. Update θ ← θ − η∇L.
- **Chain rule**: dL/dx = dL/dy · dy/dx. **Backprop** applies it from the loss backwards. Long products of small factors → vanishing gradients.
## 7. Information theory
- Surprise −log p. **Entropy** H(p) = −Σ p log p: fair coin 1 bit, 90/10 coin ≈ 0.47 bits. Used for decision-tree splits.
- **Cross-entropy** with one-hot labels = −log q(true class): 0.22 at q = 0.8, 2.30 at q = 0.1.
- **KL(p‖q)** = H(p, q) − H(p) ≥ 0, asymmetric. Minimising cross-entropy = minimising KL to the data. Appears in VAEs, distillation, t-SNE, RLHF penalties.
✎ {"t":"sum","lines":["cross-entropy H(p,q)","= entropy H(p)  (fixed by data)","+ KL(p‖q)  (what training reduces)"],"cap":"Why cross-entropy and KL training are the same thing"}
> "Start from the base rate, treat every loss as a negative log-likelihood, report A/B results as a confidence interval rather than just a p-value, and remember training is the chain rule applied to matrix multiplies."
`],
["m7", "Neural Network Fundamentals", `
## 1. Perceptron to MLP
- **Perceptron**: ŷ = step(w·x + b). A hyperplane classifier. Update rule w ← w + η(y − ŷ)x, only on mistakes.
- Converges in finite steps **if** the data are linearly separable. XOR is not, so it never converges there.
- **Fix**: a hidden layer. XOR = OR and not AND: two hidden units draw two lines, the output combines them.
- Replace step with a smooth activation so gradients exist. That is what makes the stack trainable.
- **Universal approximation**: one wide hidden layer can approximate any continuous function. Says nothing about width or trainability; deep and narrow is usually more efficient.
✎ {"t":"flow","items":["Perceptron|one line","XOR fails|not separable","Hidden layer|several lines","Smooth activation|gradients flow","MLP + backprop"],"cap":"How the field got from one unit to trainable deep networks"}
## 2. Activations
- No activation ⇒ W₂W₁x is one linear map. Depth is wasted.
- **Sigmoid** (0,1), slope ≤ 0.25, saturates: output layer for binary only.
- **Tanh** (−1,1), zero-centred, slope ≤ 1: RNN gates.
- **ReLU** max(0,z): default hidden activation. Risk: dying units.
- **Leaky ReLU** max(0.01z, z): keeps a trickle of gradient.
- **GELU** z·Φ(z): transformers.
✎ {"t":"table","rows":[["Activation","Range","Max slope","Typical home"],["Sigmoid","(0,1)","0.25","Binary output"],["Tanh","(−1,1)","1","RNN gates"],["ReLU","[0,∞)","1","CNN/MLP hidden"],["GELU","≈(−0.17,∞)","≈1.1","Transformers"]],"cap":"Pick hidden activations for gradient flow, output activations for the task"}
## 3. Forward pass and parameter count
- Batch x (32,784) · W₁ᵀ (784,256) + b₁ → (32,256). Batch dim rides along unchanged.
- nn.Linear(in, out) stores weight as (out, in).
- Params per dense layer = in×out + out. 784→256→128→10 = 200,960 + 32,896 + 1,290 = **235,146** (~0.94 MB fp32).
- First layer usually dominates (85% here).
✎ {"t":"sum","lines":["784×256 + 256 = 200,960","256×128 + 128 = 32,896","128×10 + 10 = 1,290","= 235,146 parameters"],"cap":"Count weights as in×out, then add one bias per output"}
## 4. Losses and output layers
- Regression: linear output + **MSE**.
- Binary: 1 logit + sigmoid + **BCE** (use BCEWithLogitsLoss).
- Multi-class: K logits + softmax + **categorical CE** (CrossEntropyLoss takes raw logits; never softmax first).
- Multi-label: K sigmoids + BCE per label.
- Why CE over MSE for classification: the sigmoid slope cancels, gradient at the logit = p − y. Confidently wrong ⇒ big push.
- Example: logits [2.0, 1.0, 0.1] → softmax [0.66, 0.24, 0.10] → loss −ln 0.66 ≈ 0.42.
## 5. Backprop by hand
- Chain rule on a computational graph; one forward pass caches values, one backward pass gives every gradient (~2× forward cost).
- Worked: x=2, w=0.5, b=0.1, y=1 → z=1.1, a=0.750, L=0.287.
- ∂L/∂z = a − y = −0.250; ∂L/∂w = −0.250 × 2 = −0.500; ∂L/∂b = −0.250.
- lr 0.5 ⇒ w=0.750, b=0.225 ⇒ new loss 0.164.
- Pattern: weight gradient = error signal at its node × the input it multiplies.
## 6. Gradients, init and the training loop
- Gradient at layer 1 = product of per-layer factors. 0.25¹⁰ ≈ 10⁻⁶ (vanish); 1.5⁵⁰ ≈ 6×10⁸ (explode).
- Fixes: ReLU, good init, normalization, residuals, gradient clipping, gated RNNs.
- **Zero init fails** by symmetry. Biases may start at zero.
- **Xavier** Var = 2/(fan_in+fan_out) for tanh/sigmoid; **He** Var = 2/fan_in for ReLU (fan_in 512 ⇒ std 0.0625).
- Loop: forward → loss → zero_grad → backward → step. model.train() / model.eval(); torch.no_grad() for validation.
✎ {"t":"cycle","items":["Forward","Loss","zero_grad","backward","step"],"center":"one batch","cap":"The same five steps train everything from MNIST to an LLM"}
> "A perceptron is a linear classifier, so it fails on XOR. Hidden layers with a non-linearity fix that, backprop trains them with the chain rule, and good initialization keeps the gradients from vanishing or exploding on the way down."
`],
["m8", "Training Deep Networks Well", `
## 1. Optimizers
- **SGD**: w ← w − ηg. Zig-zags in narrow valleys; one LR for all weights.
- **Momentum** (β 0.9): v ← βv + g. Damps zig-zag; up to 1/(1−β) = 10× steps in consistent directions.
- **RMSProp**: divide by √(running mean of g²). Per-weight LR; fixes AdaGrad's ever-shrinking rate.
- **Adam**: both, bias-corrected. Step ≈ η regardless of gradient scale. Defaults 1e-3, β₁ 0.9, β₂ 0.999.
- **AdamW**: decay applied separately, w ← w − ηλw. L2 inside Adam under-regularises big-gradient weights.
- Memory: Adam ≈ 16 bytes/param with fp32 weights + grads + two moments.
✎ {"t":"tree","root":"Optimizers","kids":["Direction","Per-weight scale","Both"],"leaves":[["SGD","Momentum","Nesterov"],["AdaGrad","RMSProp"],["Adam","AdamW"]],"cap":"Momentum fixes direction, RMSProp fixes scale, Adam combines them"}
## 2. Learning rate, schedules, batch size
- Too high: spikes, NaN. Too low: slow straight-line descent, plateaus.
- **LR range test**: 1e-7 → 10 exponentially over a few hundred steps; pick ~1/10 of the loss-minimum LR.
- Schedules: step decay, **cosine**, one-cycle, reduce-on-plateau.
- **Warmup** then cosine is the modern default (essential for transformers and large batches).
- Example: peak 3e-4, W 1,000, T 10,000 → step 500: 1.5e-4; step 5,500: 1.5e-4; step 10,000: 0.
- **Batch size**: small = noisy, regularising, slow; large = fast, fewer updates. Linear scaling: batch ×k ⇒ LR ×k + warmup.
✎ {"t":"flow","items":["Range test|find max stable LR","Warmup|ramp to peak","Cosine decay|peak to floor","Checkpoint|best val"],"cap":"A schedule you can defend in one breath"}
## 3. Regularization
- **Weight decay**: 1e-4 to 5e-4 (SGD), 0.01 to 0.1 (AdamW). Skip biases and norm params.
- **Dropout** p 0.1 to 0.5; inverted scaling 1/(1−p); off in eval().
- **Augmentation**: crops, flips, colour jitter, mixup/CutMix. Must preserve the label.
- **Early stopping**: patience 5 to 10, restore best.
- **Label smoothing** ε 0.1, K 10 ⇒ target 0.91 / 0.01.
- Regularise only after the model can overfit.
## 4. Normalization
- Both: (x − μ)/√(σ² + ε), then learned γ, β.
- **BatchNorm**: stats over the batch per channel; running averages at eval; breaks with tiny batches. CNNs.
- **LayerNorm**: stats over features per example; identical train/eval; batch-size independent. Transformers (RMSNorm variant).
✎ {"t":"compare","cols":[{"title":"Batch norm","items":["Across batch, per channel","Running stats at eval","Needs batch ≥ ~16","CNNs"]},{"title":"Layer norm","items":["Across features, per example","Same at train and eval","Works at batch size 1","Transformers, RNNs"]}],"cap":"Same formula, different axis"}
## 5. Debugging playbook
- 1) Look at a batch with labels after preprocessing. 2) Loss at init ≈ ln K (2.30 for 10, 6.91 for 1,000). 3) Overfit one batch to ~0. 4) LR range test. 5) Watch gradient norms, NaNs. 6) Then regularise and tune.
- Stuck at ln K ⇒ model ignores inputs (labels misaligned, LR far too small, broken loss).
- NaN suspects: LR too high, log(0), exploding gradients, fp16 overflow, NaN in inputs. Use set_detect_anomaly and isfinite checks.
✎ {"t":"ladder","items":["Look at data","Loss at init ≈ ln K","Overfit one batch","LR range test","Watch grad norms","Regularise + tune"],"hl":2,"note":"overfit-one-batch is the bug detector","cap":"Cheapest, most diagnostic checks first"}
## 6. Clipping, mixed precision, fine-tuning
- **Clip** global norm at 1.0: norm 50 ⇒ scale 0.02, direction kept. After backward, before step (unscale_ first with fp16).
- **fp16**: range to ~65,504, small grads underflow ⇒ GradScaler. **bf16**: fp32 range, usually no scaling. Autocast keeps softmax/loss/master weights in fp32.
- **Fine-tune**: replace head → freeze backbone, train head (1e-3) → unfreeze, LR 10 to 100× lower (1e-5 to 1e-4).
- Little data + similar domain: head only. More data or distant domain: go deeper. Too high an LR after unfreezing causes catastrophic forgetting.
> "I start with AdamW, find the learning rate with a range test, warm up then cosine-decay, and before tuning anything I check the loss at init is ln K and that the model can overfit one batch. If it can't, it's a bug, not a hyperparameter."
`],
["m9", "CNNs & Computer Vision", `
## 1. Why convolutions
- A 224×224×3 image is 150,528 inputs. A dense layer of 1,000 units needs ~150M weights and ignores that neighbouring pixels belong together.
- Convolutions bet on **locality** (each output sees a small patch) and **weight sharing** (one kernel reused everywhere).
- A kernel spans all input channels: 3×3 on RGB = 27 weights + 1 bias. One filter → one feature map. Output depth = number of filters.
- **Output width = ⌊(W − K + 2P)/S⌋ + 1.** ‘Same' padding: P = (K−1)/2 at stride 1. Stride 2 halves the size.
✎ {"t":"flow","items":["Input|224×224×3","Conv 7×7, S=2, P=3|112×112×64","Max pool 3×3, S=2|56×56×64","Conv stages|28 → 14 → 7","Global avg pool|512 or 2048 vector","Dense + softmax|class scores"],"cap":"A ResNet-style classifier: space shrinks, channels grow, then pool and classify."}
## 2. Parameters, pooling, receptive field
- **Conv params = (K·K·C_in + 1)·C_out.** 3×3, 64→128 = 73,856. A dense layer with the same in/out shapes on a 56×56 map ≈ 80 billion.
- Parameters ignore image size; compute (multiply-adds) does not.
- **Max pooling** 2×2/S2 halves W and H, keeps channels, has zero weights. **Global average pooling** replaces huge flatten + dense heads.
- **Receptive field** after L stacked K×K stride-1 convs = 1 + L(K − 1). Two 3×3 = one 5×5 view with 18 vs 25 weights plus an extra ReLU.
- **1×1 conv** mixes channels per pixel: the bottleneck trick for cheap depth changes.
✎ {"t":"ladder","items":["Edges, colour blobs","Textures, corners","Simple shapes","Object parts","Whole objects"],"hl":3,"note":"deeper layers see larger regions","cap":"The feature hierarchy: receptive field and abstraction grow with depth."}
## 3. Landmark architectures
- **LeNet-5 (1998):** conv-pool-conv-pool-dense template, ~60K params, digits.
- **AlexNet (2012):** ReLU, dropout, augmentation, GPUs; ImageNet top-5 error ~26% → 15.3%.
- **VGG (2014):** uniform 3×3 stacks, 16-19 layers, ~138M params (mostly dense head).
- **Inception (2014):** parallel 1×1/3×3/5×5 branches + 1×1 bottlenecks, ~7M params.
- **ResNet (2015):** y = F(x) + x. Fixed the degradation problem (deeper plain nets had higher *training* error). Gradient gets a +1 path.
- **EfficientNet (2019):** compound scaling of depth, width, resolution together.
✎ {"t":"table","rows":[["Network","Year","Big idea"],["LeNet","1998","Conv-pool template"],["AlexNet","2012","Deep + GPU + ReLU"],["VGG","2014","Stacked 3×3"],["Inception","2014","Multi-scale branches"],["ResNet","2015","Skip connections"],["EfficientNet","2019","Compound scaling"]],"cap":"One idea per landmark network."}
## 4. Transfer learning
- Load an ImageNet backbone, swap the head, **freeze** and train the head (feature extraction). Then optionally unfreeze top blocks at a 10-100× smaller LR (fine-tuning).
- Small + similar data → freeze all. Small + different → fine-tune top blocks carefully. Large data → fine-tune most or all.
- Match the backbone's preprocessing (size, mean/std). Keep BN in eval mode when frozen. High LR on tiny data destroys pretrained features.
✎ {"t":"matrix","x":"similarity to ImageNet →","y":"amount of data ↑","cells":["Large + different|fine-tune all","Large + similar|fine-tune most, low LR","Small + different|freeze early, tune top","Small + similar|freeze all, train head"],"hl":3,"cap":"How much of the backbone to let move."}
## 5. Vision tasks and detection
- Ladder: classification → classification + localisation → **detection** (boxes + labels) → **semantic** segmentation (class per pixel) → **instance** (mask per object) → **panoptic** (both).
- **IoU** = overlap / union. Hit if ≥ 0.5; COCO mAP averages 0.5 to 0.95. Two 100×100 boxes offset 50 px in x and y → IoU ≈ 0.14.
- **NMS:** sort by score, keep top, drop overlaps above threshold, repeat.
- **Two-stage** (Faster R-CNN: RPN over anchors → classify proposals): accurate, slower. **One-stage** (YOLO, SSD, RetinaNet + focal loss): fast, real-time.
- **DETR:** CNN + transformer encoder-decoder, ~100 object queries, Hungarian matching → set prediction, **no anchors, no NMS**. Slow to train; Deformable DETR helps.
## 6. ViT and augmentation
- **ViT:** 16×16 patches → 196 tokens for 224×224, linear projection + position embeddings → transformer encoder. Weaker inductive bias than CNNs, so needs large pretraining; competitive or better at scale. Attention details: Module 11.
- **Augmentation:** crops, flips, small rotations, colour jitter, blur, Cutout, MixUp/CutMix. Must preserve the label (no vertical flip for 6 vs 9). Transform boxes/masks too. Train set only.
> "Convolutions share one small filter across the whole image, so the parameter count depends on channels, not pixels. With little data I start from a pretrained ResNet, freeze it, augment carefully, and only then fine-tune."
`],
["m10", "Sequence Models: RNNs, LSTMs & Seq2Seq", `
## 1. Sequences and embeddings
- Order carries meaning (‘dog bit man' vs ‘man bit dog') and lengths vary, so we need a model that reads step by step with **shared weights across time**.
- Shapes: one-to-many (captioning), many-to-one (sentiment), many-to-many aligned (tagging), many-to-many unaligned (translation).
- **One-hot**: 50,000-dim, sparse, all words orthogonal. **Embedding**: 100-300 dense dims, vocab × dim table (50,000 × 300 = 15M params).
- **word2vec**: skip-gram (centre → context), CBOW (context → centre), negative sampling. king − man + woman ≈ queen. Limitation: one vector per word (‘bank'), and it absorbs text biases.
## 2. The RNN and why it forgets
- **h_t = tanh(W_xh·x_t + W_hh·h_{t−1} + b).** Params = h(d + h + 1), independent of sequence length.
- **BPTT** = backprop on the unrolled graph; truncated BPTT bounds memory.
- Gradient to step t−T scales like **r^T**. 0.9^10 = 0.35, 0.9^50 = 0.005, 1.1^50 = 117.
- Exploding → **clip the gradient norm**. Vanishing → change the architecture (gates).
✎ {"t":"bars","title":"Gradient left after T steps (r = 0.9)","items":[["T = 1",90,"0.90"],["T = 5",59,"0.59"],["T = 10",35,"0.35"],["T = 20",12,"0.12"],["T = 50",1,"0.005"]],"cap":"Exponential decay is why plain RNNs lose dependencies beyond 10-20 steps."}
## 3. LSTM and GRU
- **Cell state** c_t is a conveyor belt updated **additively**: c_t = f ⊙ c_{t−1} + i ⊙ c̃. Output h_t = o ⊙ tanh(c_t).
- **Forget** gate: what to keep. **Input** gate: what to write. **Output** gate: what to expose. All sigmoids in [0, 1].
- Gradient along the belt ≈ product of forget gates: 0.99^100 ≈ 0.37 vs 0.9^100 ≈ 0.00003. Same idea as ResNet's skip, through time. Init forget bias to 1.
- **GRU**: update + reset gates, no separate cell; 3 blocks vs LSTM's 4.
✎ {"t":"table","rows":[["Cell","Blocks","Params d=100, h=128","Long memory"],["RNN","1","29,312","poor"],["GRU","3","87,936","good"],["LSTM","4","117,248","good"]],"cap":"Each gate is an RNN-sized weight block."}
## 4. Bidirectional and stacked
- **Bidirectional**: forward + backward RNNs, concatenate → 2h outputs, 2× params. Great for tagging finished text; impossible for streaming or generation.
- **Stacked**: 2-4 layers, dropout between layers; layer 2 input size = h (or 2h if bidirectional).
## 5. Seq2seq, attention, decoding
- Encoder → single context vector → decoder. **Bottleneck**: one fixed vector for any length; quality collapses on long sentences.
- **Bahdanau attention**: score each encoder state against the decoder state → softmax → weighted sum c_t, recomputed every output step. Learns alignment without labels.
- **Teacher forcing**: train on true previous tokens → **exposure bias** at inference; scheduled sampling helps.
- **Greedy** (best token each step) vs **beam** (top k sequences, length-normalised). Beam for translation/ASR; sampling for open-ended text.
✎ {"t":"flow","items":["Encoder states|h1 … hT","Score vs decoder state|s(t−1)","Softmax|weights α","Context c(t)|Σ α·h","Decoder step|next token"],"cap":"Bahdanau attention builds a fresh context for every output token."}
## 6. Why transformers won, and where RNNs remain
- RNNs are sequential in time (no parallel training) and distant tokens are O(T) updates apart. Transformers: all positions at once, any pair one hop apart, scales to billions of tokens. Details in Module 11.
- RNNs still fit **streaming** (constant memory per step), **tiny devices** (wake-word, sensors), small-data **time series**. Mamba/RWKV revive recurrence at scale.
✎ {"t":"compare","cols":[{"title":"RNN / LSTM","items":["Step-by-step, no time parallelism","O(T) path between distant tokens","Constant memory per new input","Good for streaming and edge"]},{"title":"Transformer","items":["All positions in parallel","One-hop attention between any pair","Memory grows with context","Wins at scale on text"]}],"cap":"The trade-off in one picture."}
> "Plain RNNs forget because the gradient shrinks like r to the T. LSTMs fix that with an additive, gated cell state; attention fixed the seq2seq bottleneck; and transformers kept attention, dropped recurrence and won on parallelism."
`],
["m11", "Transformers & LLM Internals", `
## 1. From text to vectors
- **Subwords** balance vocabulary size against sequence length: characters make sequences too long, words leave unknowns.
- **BPE** merges the most frequent adjacent pair repeatedly; byte-level BPE can encode any string. **WordPiece** (BERT, 30,522 tokens) picks merges by likelihood gain and uses ##.
- English: ~0.75 words per token. Many non-Latin scripts need **2-4× more tokens** for the same content, so a shorter effective context.
- **Embedding matrix** V × d: lookup by token ID; often tied to the output layer.
- Position: **sinusoidal** (fixed), **learned absolute** (BERT 512, GPT-2 1,024), **RoPE** (rotate q and k; scores depend on m − n; stretchable to longer contexts).
✎ {"t":"flow","items":["Raw text","Tokenizer|BPE / WordPiece","Token IDs","Embedding lookup|V × d","+ position|RoPE inside attention","Transformer blocks"],"cap":"Text becomes integers, integers become vectors, position is injected."}
## 2. Self-attention, step by step
- Project: **Q = XW_Q, K = XW_K, V = XW_V**.
- Score: **Q·Kᵀ**, an n × n grid, which is why cost grows with the square of context length.
- Scale by **√d_k**: dot products of d_k-dim vectors spread by ≈ √d_k; unscaled softmax goes one-hot and gradients vanish.
- **Softmax** each row, then multiply by **V** for a weighted blend.
- **Multi-head**: h heads of size d_model/h (768 / 12 = 64), concatenated, mixed by W_O. Same cost as one wide head.
- **Causal mask**: future scores → −∞ before softmax, giving a lower-triangular weight matrix.
✎ {"t":"sum","lines":["scores = Q·Kᵀ / √d_k","weights = softmax(scores + mask)","output = weights · V"],"cap":"Scaled dot-product attention in three lines."}
## 3. The block and the three families
- Block (pre-LN): **h = x + Attn(LN(x)); out = h + MLP(LN(h))**. Attention = tokens talk; MLP = each token thinks.
- **Residuals** give gradients a highway through 100 layers; **LayerNorm/RMSNorm** keeps activations in range.
✎ {"t":"compare","cols":[{"title":"Encoder-only (BERT)","items":["Bidirectional","Masked LM, ~15% hidden","Classify, tag, embed"]},{"title":"Decoder-only (GPT)","items":["Causal mask","Next-token prediction","Generate, chat, prompt"]},{"title":"Encoder-decoder (T5)","items":["Encoder + cross-attention","Span corruption","Translate, summarize"]}],"cap":"Same block, three wirings."}
## 4. Counting parameters
- Attention 4d² + MLP 8d² = **12d² per block**. Embeddings **V·d** (double if untied).
- GPT-3: 12 × 96 × 12,288² ≈ 174B + 0.6B embeddings ≈ **175B**.
- L = 32, d = 4,096 → ~6.4B blocks: the classic ‘7B' shape.
- Small models: embeddings are a big share (GPT-2 small: 39M of 124M).
## 5. Scaling laws and the training pipeline
- Loss falls as a **power law** in N, D and C; **C ≈ 6ND**.
- **Chinchilla**: ~**20 tokens per parameter** is compute-optimal (70B on 1.4T beat 280B on 300B). Deployed models overtrain for cheaper inference (8B on ~15T).
- **Pretraining** (knowledge, >95% of compute) → **SFT** (format) → **preference tuning**: RLHF (reward model + PPO + KL) or **DPO** (direct loss on preference pairs).
✎ {"t":"ladder","items":["Pretraining|next token, trillions of tokens","SFT|instruction pairs","Preference tuning|RLHF or DPO","Deployed assistant"],"hl":2,"note":"Each stage uses less data but more curation.","cap":"From base model to assistant."}
## 6. LoRA, QLoRA and decoding
- **LoRA**: W′ = W + (α/r)·B·A, rank r ≪ d. 4,096² matrix: 16.8M full vs 65,536 at r = 8 (~0.4%). B = 0 at init; adapters mergeable after training.
- **QLoRA**: 4-bit NF4 frozen base + 16-bit adapters; a 65B fine-tune fits one 48 GB GPU.
- Decoding: **greedy** (repetitive), **temperature** (logits / T), **top-k** (fixed k), **top-p** (smallest set ≥ p, adapts to confidence).
> "Attention is a learned soft lookup: queries match keys, softmax turns scores into weights, and the weights blend values. Stack that with an MLP and a residual, repeat L times, and you have roughly 12·L·d² parameters to train on about 20 tokens each."
`],
["m12", "Generative Models: Autoencoders, VAEs, GANs & Diffusion", `
## 1. Autoencoders
- **Encoder → bottleneck z → decoder**, trained on ‖x − x̂‖². Self-supervised: input is its own target.
- 784 → 32 for MNIST ≈ 25× compression. Linear AE + MSE ≈ **PCA**; nonlinear layers capture curved structure.
- Variants: **undercomplete**, **denoising** (corrupt input, rebuild clean), **sparse** (few active units, interpretable), **convolutional**.
- Uses: visualization, **anomaly detection** (threshold reconstruction error, e.g. 99th percentile of normal data), compression, denoising, feature pretraining.
- Weak generator: latent space has gaps, random z decodes to garbage.
✎ {"t":"flow","items":["Input x|784 pixels","Encoder","Bottleneck z|32 numbers","Decoder","Reconstruction x̂|loss = ‖x − x̂‖²"],"cap":"Squeeze, then rebuild."}
## 2. Variational autoencoders
- Encoder outputs **μ and log σ²**: each input becomes a small Gaussian cloud, not a point.
- **Reparameterization**: z = μ + σ·ε, ε ~ N(0, I), so sampling is differentiable.
- Loss = **reconstruction + KL** to N(0, I) = negative **ELBO**. KL = −½Σ(1 + log σ² − μ² − σ²); zero when μ = 0, σ = 1.
- Result: smooth, centred latent space. Sample z ~ N(0, I) and decode; interpolate between faces; attribute vectors.
- Trade-off: **blurry** samples (MSE rewards averages). β-VAE: more KL weight, tidier latents, blurrier output. Today mostly the **compressor** in latent diffusion.
## 3. GANs
- **Generator** G(z) forges; **discriminator** D(x) scores real-vs-fake. Alternate updates with binary cross-entropy.
- Objective: min_G max_D E[log D(x)] + E[log(1 − D(G(z)))]. At equilibrium D = 0.5 and D's loss = 2·ln 2 ≈ 1.39.
- **Non-saturating loss**: G minimizes −log D(G(z)); strong gradients when D(G(z)) ≈ 0.
- Problems: **instability**, D too strong or too weak, **mode collapse**. Fixes: WGAN loss, spectral norm / gradient penalty, minibatch features, DCGAN design rules.
- **Conditional GANs**: label or image to both nets; pix2pix, CycleGAN (unpaired), StyleGAN (photoreal faces).
✎ {"t":"arrows","rows":[{"label":"Game","left":"Generator: noise to fake","right":"Discriminator: real or fake?","two":true,"note":"each improves by exploiting the other"}],"cap":"The forger and the detective."}
## 4. Diffusion models
- **Forward**: fixed noising over T = 1,000 steps, β from 1e-4 to 0.02. Closed form: x_t = √ᾱ_t·x_0 + √(1 − ᾱ_t)·ε. Signal left: ~72% at t = 250, ~28% at 500, <1% at 1,000.
- **Training**: random image, step t, noise ε → predict ε with a U-Net or transformer, **MSE loss**. No adversary, stable.
- **Sampling**: start at pure noise, denoise step by step. DDPM 1,000 steps; DDIM/ODE solvers 20-50; distilled models 1-4.
- **Classifier-free guidance**: drop the prompt ~10% in training; at sampling ε̂ = ε_uncond + w(ε_cond − ε_uncond), w ≈ 5-8.
- **Latent diffusion**: VAE compresses 512×512×3 to 64×64×4 (~48× fewer values); text enters via cross-attention; decode once at the end.
✎ {"t":"cycle","items":["Sample x_0, t, ε","Noise to x_t","Predict ε","MSE, update"],"center":"one training step","cap":"Diffusion training is plain regression on noise."}
## 5. Comparing the families
✎ {"t":"table","rows":[["","VAE","GAN","Diffusion"],["Quality","Blurry","Sharp","Sharpest"],["Diversity","Good","Mode collapse risk","Good"],["Sampling","1 pass","1 pass","20-1,000 passes"],["Stability","Stable","Fragile","Stable"],["Role today","Compressor","Real-time, narrow","Text-to-image/video"]],"cap":"The generative trilemma: quality, diversity, speed."}
## 6. Evaluation and risks
- **FID**: lower is better; needs thousands of samples; catches both bad quality and low diversity. Also precision/recall, **CLIP score** for prompt alignment, and **human preference** studies as the final word.
- **Deepfakes**: fraud and disinformation; mitigate with watermarking, **C2PA provenance**, detection (which lags).
- **Memorization**: near-copies of duplicated training images; deduplicate data. Plus bias and licensing of training data.
> "Autoencoders compress, VAEs make the compressed space sample-able, GANs trade stability for one-pass sharpness, and diffusion wins on quality by learning to remove noise, run inside a VAE latent to keep it affordable."
`],
["m13", "ML Project Strategy: Diagnosing What to Fix Next", `
## 1. Why strategy matters
- Every project has a menu of fixes: more data, bigger model, regularization, label cleaning, new architecture. Each costs weeks.
- Picking by gut feel wastes months. The tools below turn the menu into a ranked list.
- Iteration speed is the multiplier: **idea → code → experiment → read result**. Build a rough system fast, then let data steer.
✎ {"t":"cycle","items":["Idea","Code","Experiment","Read the metric"],"center":"fast loop","cap":"A dev set and one metric make each lap take minutes to judge, not a meeting."}
## 2. Dev/test sets and metrics
- **Dev and test come from the distribution you care about** (production), and from the same one as each other. Training data may differ.
- Dev-test gap with one shared distribution means you overfit dev: get a bigger, fresh dev set.
- Size by resolution: ~1,000 examples for 1% differences, ~10,000 for 0.1%. Not a fixed 70/30 split.
- **Single-number metric** for fast ranking. Several goals: one **optimizing** metric, others **satisficing** (must clear a bar).
- Change the dev set or metric as soon as it stops matching what the business wants.
## 3. Error analysis and ceilings
- Sample ~100 misclassified dev examples, tag causes in a spreadsheet, tally shares. Categories can overlap.
- **Ceiling** = current error × (1 − share). A fix for an 8% category at 10% error can at best reach 9.2%.
- Weigh ceiling against effort; expected gain is below the ceiling.
- **Mislabelled dev data**: fix it when it is a big share of current error (it matters more as error falls). Relabel dev and test together; check correct predictions too.
- Large dev sets: **eyeball** part for inspection, **blackbox** part for metrics only.
✎ {"t":"bars","items":[["Blurry images",61,"10% → 3.9%"],["Big cats",43,"10% → 5.7%"],["Dogs as cats",8,"10% → 9.2%"],["Mislabelled",6,"label fix"]],"title":"Share of 100 dev errors and the ceiling at 10% error","cap":"The dog fix someone proposed has the smallest ceiling."}
## 4. Bias and variance in numbers
- dev error = optimal error + **avoidable bias** (train − optimal) + **variance** (dev − train).
- Same train/dev numbers can mean opposite things: train 15%, dev 16% is high bias if humans get 0.5%, but near the limit if humans get 14%.
- Bias → bigger model, train longer, better architecture, less regularization. More data will not help.
- Variance → more data, regularization, augmentation, early stopping, simpler model.
- Use the **best** human level (expert panel) as the optimal-error estimate.
✎ {"t":"waterfall","items":[["Optimal",1],["Avoidable bias",7],["Variance",2],["Dev error",10,"total"]],"cap":"Human 1%, train 8%, dev 10%: bias dominates, so go bigger, not more data."}
## 5. Learning curves
- Plot dev and training error against training set size (10%, 20%, 50%, 100%).
- Dev error still falling steeply: more data likely helps.
- Training error already above target: more data cannot help, since training error rises with size.
- Small sets give noisy curves: average several random subsets.
✎ {"t":"curve","cap":"Gap between the curves is variance; distance of the training curve from the target is bias."}
## 6. Data mismatch and pipelines
- Train and dev from different sources? Add a **train-dev** set. Four numbers, three gaps: bias (train − optimal), variance (train-dev − train), mismatch (dev − train-dev).
- Mismatch fixes: error-analyse dev to see the difference, get similar data, synthesize it (beware tiny synthetic variety), reweight.
- **Pipeline vs end-to-end**: pipelines win with limited data and human-doable stages; end-to-end wins with huge input-output data.
- **Per-component error analysis**: give a stage perfect upstream input; if the output becomes right, the upstream stage is to blame.
- All stages human-level but the whole is not: the decomposition is flawed.
> "I compare human, train, train-dev and dev error, fix the biggest gap first, and before any big fix I check its ceiling with error analysis on 100 dev examples."
`],
["m14", "MLOps & Production ML", `
## 1. Lifecycle and why models stall
- Loop: scope → data → train/evaluate → deploy → monitor → retrain. ML systems break without code changes because inputs move.
- Most models never ship, mostly for non-accuracy reasons: no serving path for features, not reproducible, no owner, no decision wired to the prediction.
- The model is a small box; data pipelines, serving, monitoring and config are most of the system and most of the debt.
## 2. Reproducibility, feature stores, registry
- Pin four things per run: **code** (commit), **data** (snapshot or hash), **params** (incl. seeds), **environment** (lock file, image digest). Log them in a tracker.
- **Training-serving skew**: two feature implementations, windows that differ, different null handling. Catch it by logging live features and recomputing them offline.
- **Feature store**: define once, serve offline (history) and online (low latency); point-in-time joins stop future leakage.
- **Registry**: versions + lineage + stage. Staging → gates → production; old version archived but deployable.
✎ {"t":"flow","items":["Run logged|code·data·params·env","Registered|staging","Quality gate|vs incumbent","Production|old kept for rollback"],"cap":"Promotion and rollback become registry operations."}
## 3. Deployment patterns
- **Batch** when the decision can wait (weekly forecasts); **online** for real-time decisions (fraud at checkout); streaming in between.
- **Shadow**: zero user risk, tests latency and skew, cannot prove value.
- **Canary**: 1% → 5% → 25% → 100% with auto-rollback.
- **A/B**: randomized, long enough for significance; the only proof of business impact.
- **Blue-green**: two environments, instant switch and switch-back.
✎ {"t":"compare","cols":[{"title":"Limits risk","items":["Shadow: no users exposed","Canary: small slice first","Blue-green: instant switch-back"]},{"title":"Proves value","items":["A/B test: randomized split","Measures the business metric","Needs time and traffic"]}],"cap":"Use the risk patterns first, then A/B to prove the model helps."}
## 4. CI/CD/CT and testing
- CI on code change: unit tests on feature logic, schema tests, tiny training run. CD ships pipelines and services. **CT** retrains on schedule, drift or new labels.
- **Data validation**: schema, ranges, null rates, category sets, row counts. Fail the pipeline, don't train on broken data.
- **Quality gates**: beat incumbent and naive baseline, no big segment regressions, within latency and size budgets.
- **Behavioural tests**: invariance, directional expectations, must-pass hard cases.
## 5. Monitoring, drift and retraining
- Layers: system health → data quality → input drift → prediction drift → model performance → business KPI.
- **Data drift** P(X); **concept drift** P(y|X); **prediction drift** P(ŷ); **label shift** P(y). Sudden, gradual or seasonal.
- **PSI** = Σ (a − e) × ln(a/e): <0.1 stable, 0.1-0.25 moderate, >0.25 major. KS test flags trivial shifts on big samples.
- **Delayed labels**: watch drift, use proxies (early missed payment, stockouts), label a small sample, backfill true metrics by logging every prediction with features and model version.
- Retrain on a schedule plus drift and performance triggers. Cadence ≈ √(2 × retrain cost / (weekly value × weekly decay)).
- Broken upstream data? Fix or roll back; don't retrain on it.
✎ {"t":"dial","left":"stable <0.1","right":"major >0.25","needle":"PSI 0.135","at":0.45,"cap":"A moderate shift: investigate and confirm with labels or proxies."}
✎ {"t":"sum","lines":["√(2 × $20,000 / ($50,000 × 2%))","= √40","≈ 6 weeks between retrains"],"cap":"Cutting retrain cost 4× through automation halves the interval."}
## 6. AutoML and hyperparameter search
- **Grid**: kᵈ runs, wastes budget when few params matter. **Random**: more distinct values of what matters; sample rates on a log scale. **Bayesian**: surrogate + acquisition, best when runs are expensive. **Hyperband / successive halving**: cut weak configs early.
- AutoML automates HPO, model selection (CASH), basic preprocessing, NAS and ensembling.
- It does not frame the problem, choose the metric, catch leakage, fix bad data or keep the model servable. Keep a test set the search never sees.
## 7. Handover
- Model card, runbook (retrain, promote, roll back), alerts routed to a named owner, assets in client-owned accounts, cost and SLA picture.
- Shadowing period: client retrains with you watching, then alone. Budget it into the statement of work.
> "Labels lag, so I watch drift and proxies, backfill real accuracy, retrain on a schedule plus triggers through the same gates, and keep the last good model one click away."
`],
];
