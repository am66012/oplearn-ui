import { Lightbulb, Diamond, Circle, Ruler, Scales, Sliders } from "@phosphor-icons/react";

/**
 * Lesson: Norms and regularization — norm properties, L2 vs L1, ridge (L2) and lasso (L1), choosing, scaling, other norms
 * Source: AMJ/classnotes/la-norms.md · checklist AMJ/docs/02-math-and-statistics.md → "Linear Algebra — P0"
 */
const DATA = `import numpy as np\n\nrng = np.random.default_rng(0)\nn, d = 100, 8\nX = rng.normal(size=(n, d))\ntrue_w = np.array([4.0, -3.0, 2.0, 0, 0, 0, 0, 0])          # only 3 features matter\ny = X @ true_w + rng.normal(scale=1.0, size=n)\n`;

const lesson = {
  id: "la-norms",
  phaseId: "math-and-statistics",
  title: "Norms: L1, L2 & Regularization",
  subtitle: "Measuring length — and penalizing it in ridge and lasso",
  minutes: 40,
  source: "AMJ/classnotes/la-norms.md",
  why: ["ridge and lasso regression", "weight decay in neural nets", "distance-based models (k-NN, k-means)", "the “L1 vs L2” interview question"],
  outcomes: [
    "Compute L1 and L2 norms and state the norm properties",
    "Explain why L2 punishes spikes and L1 doesn't",
    "Contrast ridge and lasso: zeros, correlated features, closed form",
    "Scale features and tune λ properly",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Norms: measuring size — and controlling it",
      kicker: "From distances to regularization",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "A **norm** measures a vector's size. **L2** is the straight-line (Euclidean) length; **L1** is the taxi-cab sum of absolute values. Norms give you distances between examples and, crucially, a way to measure how big a model's weights are." },
        { type: "p", text: "**Regularization** adds a penalty on the weights' norm to the loss so models stay simple and generalize: **L2 (ridge)** shrinks all weights smoothly, **L1 (lasso)** pushes some to exactly zero and selects features." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["5 · Classical ML", "ridge, lasso and elastic net; distances in k-NN and k-means"], ["6 · Deep learning", "weight decay (L2), gradient clipping by norm"], ["8 · LLMs", "normalizing embeddings; L2 distance in vector search"], ["Interviews", "“L1 vs L2 regularization” — a classic"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["L2 = √(sum of squares); L1 = sum of absolute values.", "L2 punishes one big value; L1 charges every value proportionally.", "Ridge (L2) shrinks, rarely zeros; lasso (L1) zeros some weights.", "Strength λ is a hyperparameter — choose it by cross-validation."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["Always standardize features before ridge/lasso — the penalty is unit-dependent.", "Don't penalize the intercept.", "Lasso picks one of a group of correlated features (unstably); elastic net is steadier.", "Weight decay in PyTorch optimizers is L2 regularization (`weight_decay=`).", "Clip gradients by norm (`clip_grad_norm_`) to stop exploding updates."] },
        { type: "callout", tone: "interview", text: "“L1 vs L2 regularization?” → L2 adds the sum of squared weights and shrinks them smoothly (has a closed form); L1 adds the sum of absolute weights and drives some exactly to zero, doing feature selection." },
      ],
    },
    {
      id: "norms",
      title: "L2 and L1",
      kicker: "Two ways to measure length",
      icon: Ruler,
      blocks: [
        { type: "code", code: `import numpy as np\n\nfor v in [np.array([3.0, -4.0]), np.array([10.0, 0.0]), np.array([5.0, 5.0])]:\n    print(f"{str(v):12} L2 = {np.linalg.norm(v, 2):6.3f}   L1 = {np.linalg.norm(v, 1):5.1f}   L∞ = {np.linalg.norm(v, np.inf):4.1f}")` },
        { type: "table", head: ["Norm", "Formula", "Feel"], rows: [["L2 (Euclidean)", "`sqrt(Σ vᵢ²)`", "straight line; squares make one big entry dominate"], ["L1 (Manhattan)", "`Σ |vᵢ|`", "taxi-cab path; charges every entry in proportion"], ["L∞", "`max |vᵢ|`", "largest entry (rare here)"]] },
        { type: "p", text: "`(10, 0)` and `(5, 5)` have the **same L1** length (10) but L2 says the spread-out one is shorter (7.07). That difference is the whole regularization story. Every norm satisfies: `||v|| ≥ 0` (0 only for 0), `||cv|| = |c|·||v||`, and the triangle inequality." },
      ],
    },
    {
      id: "geometry",
      title: "Disk vs diamond",
      kicker: "Why L1 makes zeros",
      icon: Diamond,
      blocks: [
        { type: "code", code: `import numpy as np\nimport matplotlib.pyplot as plt\n\nt = np.linspace(0, 2 * np.pi, 400)\nfig, ax = plt.subplots(figsize=(4.5, 4.5))\nax.plot(np.cos(t), np.sin(t), label="L2 ball: ||w||₂ = 1", color="#6366f1")\nax.plot([1, 0, -1, 0, 1], [0, 1, 0, -1, 0], label="L1 ball: ||w||₁ = 1", color="#ef4444")\nfor r in [0.9, 1.3, 1.7]:\n    ax.add_patch(plt.matplotlib.patches.Ellipse((1.6, 1.2), 2 * r, r, angle=-20, fill=False, ls="--", color="#94a3b8"))\nax.scatter([0], [1], color="#ef4444", zorder=5); ax.annotate("corner on an axis → a weight = 0", (0, 1), (0.15, 1.45), fontsize=8)\nax.set_xlim(-1.5, 3); ax.set_ylim(-1.5, 2.5); ax.set_aspect("equal"); ax.axhline(0, color="grey", lw=0.5); ax.axvline(0, color="grey", lw=0.5)\nax.legend(fontsize=8, loc="lower left"); ax.set_title("Loss contours meet the penalty region")` },
        { type: "p", text: "The loss contours (dashed) usually touch the L1 **diamond** at a corner — and corners sit on the axes, where some weights are exactly 0. The L2 **disk** is round, so the touching point is almost never exactly on an axis." },
      ],
    },
    {
      id: "ridge-lasso",
      title: "Ridge (L2) and lasso (L1)",
      kicker: "Same loss, different penalty",
      icon: Scales,
      blocks: [
        { type: "p", text: "Ridge minimizes `||Xw − y||² + λ||w||₂²`; lasso minimizes `||Xw − y||² + λ||w||₁`. Fit both on data where only 3 of 8 features matter:" },
        { type: "code", code: `${DATA}from sklearn.linear_model import LinearRegression, Ridge, Lasso\n\nfor name, model in [("OLS", LinearRegression()), ("Ridge α=10", Ridge(alpha=10)), ("Lasso α=0.3", Lasso(alpha=0.3))]:\n    w = model.fit(X, y).coef_\n    print(f"{name:12} {np.round(w, 2)}   zeros: {int(np.sum(np.abs(w) < 1e-8))}")` },
        { type: "table", head: ["", "Ridge (L2)", "Lasso (L1)"], rows: [["Penalty", "sum of squares", "sum of absolute values"], ["Exact zeros", "almost never", "yes — feature selection"], ["Correlated features", "shares weight across them", "often keeps one, zeros the rest (unstably)"], ["Closed form", "yes: `(XᵀX + λI)⁻¹Xᵀy`", "no (corner at 0)"], ["Use when", "many small useful features, multicollinearity", "you want a sparse explanation"]] },
        { type: "callout", tone: "info", text: "**Elastic net** combines both — sparse *and* stable with groups of correlated features." },
      ],
    },
    {
      id: "lambda",
      title: "Choosing λ and scaling",
      kicker: "A hyperparameter, not a guess",
      icon: Sliders,
      blocks: [
        { type: "code", code: `${DATA}from sklearn.linear_model import Lasso\nfrom sklearn.model_selection import cross_val_score\n\nfor alpha in [0.01, 0.1, 0.3, 1.0, 3.0, 10.0]:\n    m = Lasso(alpha=alpha)\n    score = cross_val_score(m, X, y, cv=5, scoring="r2").mean()\n    nonzero = int(np.sum(np.abs(m.fit(X, y).coef_) > 1e-8))\n    print(f"α={alpha:<5} CV R² {score:6.3f}   non-zero weights {nonzero}")` },
        { type: "list", items: ["**Large λ** underfits: weights collapse to 0 and the model predicts the mean (via the unpenalized intercept).", "**Small λ** approaches ordinary least squares.", "Pick λ with **cross-validation**, not the test set.", "**Standardize first**: the penalty charges `wⱼ` per unit of feature j, so units decide who looks expensive.", "**Don't penalize the intercept.**"] },
      ],
    },
    {
      id: "others",
      title: "Other norms you'll hear",
      kicker: "So the names don't surprise you",
      icon: Circle,
      blocks: [
        { type: "list", items: ["**L0** — counts nonzero entries (what “sparse” means). Not a true norm, and minimizing it is combinatorial; lasso is the convex stand-in.", "**L∞** — the max absolute entry.", "**Frobenius** — the L2 norm of all matrix entries; weight decay applies it to layer weights."] },
        { type: "callout", tone: "interview", text: "“Ridge vs lasso in four lines?” → Ridge: squared-L2 penalty, shrinks but rarely zeros, shares weight among correlated features, has a closed form. Lasso: L1 penalty, sets weights exactly to zero (selection), picks one of a correlated group, no closed form." },
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Regularizing unscaled features.", "Penalizing the intercept.", "Choosing λ on the test set.", "Expecting ridge to select features.", "Trusting which of two correlated features lasso kept."] },
      ],
    },
  ],

  exercises: [
    {
      id: "norms_by_hand",
      title: "norms",
      level: "Easy",
      prompt: "Write `norms(v)` returning `(l1, l2)` computed without NumPy, each rounded to 3 decimals.",
      hint: "`sum(abs(x) for x in v)` and `sum(x * x for x in v) ** 0.5`.",
      starter: `def norms(v):\n    pass`,
      solution: `def norms(v):\n    return round(float(sum(abs(x) for x in v)), 3), round(float(sum(x * x for x in v) ** 0.5), 3)`,
      tests: [
        { call: "norms([3, -4])", expected: "(7.0, 5.0)" },
        { call: "norms([5, 5])", expected: "(10.0, 7.071)" },
      ],
    },
    {
      id: "ridge_penalty",
      title: "penalized_loss",
      level: "Easy",
      prompt: "Write `penalized_loss(X, y, w, lam, kind)` returning `||Xw − y||² + λ·penalty`, where penalty is `||w||₂²` for `kind=\"l2\"` and `||w||₁` for `kind=\"l1\"`. Round to 3 decimals.",
      hint: "`r = X @ w - y`; `r @ r + lam * (w @ w if kind == \"l2\" else np.abs(w).sum())`.",
      starter: `import numpy as np\n\ndef penalized_loss(X, y, w, lam, kind):\n    pass`,
      solution: `import numpy as np\n\ndef penalized_loss(X, y, w, lam, kind):\n    X, y, w = np.asarray(X, float), np.asarray(y, float), np.asarray(w, float)\n    r = X @ w - y\n    pen = w @ w if kind == "l2" else np.abs(w).sum()\n    return round(float(r @ r + lam * pen), 3)`,
      tests: [
        { call: "penalized_loss([[1, 0], [0, 1]], [1, 2], [1, -2], 0.5, 'l2')", expected: "18.5", label: "residual² 16 + 0.5 × 5" },
        { call: "penalized_loss([[1, 0], [0, 1]], [1, 2], [1, -2], 0.5, 'l1')", expected: "17.5", label: "residual² 16 + 0.5 × 3" },
      ],
    },
    {
      id: "count_zeros",
      title: "lasso_zeros",
      level: "Medium",
      prompt: "Write `lasso_zeros(X, y, alpha)` fitting `sklearn.linear_model.Lasso(alpha=alpha)` and returning how many coefficients are exactly zero (use `abs(c) < 1e-10`).",
      hint: "`int(np.sum(np.abs(Lasso(alpha=alpha).fit(X, y).coef_) < 1e-10))`",
      starter: `import numpy as np\nfrom sklearn.linear_model import Lasso\n\ndef lasso_zeros(X, y, alpha):\n    pass`,
      solution: `import numpy as np\nfrom sklearn.linear_model import Lasso\n\ndef lasso_zeros(X, y, alpha):\n    return int(np.sum(np.abs(Lasso(alpha=alpha).fit(X, y).coef_) < 1e-10))`,
      tests: [
        { call: "lasso_zeros(np.random.default_rng(0).normal(size=(100, 6)), np.arange(100) % 7, 1000.0)", expected: "6", label: "huge α → every weight is zero" },
        { call: "(lambda X: lasso_zeros(X, X @ np.array([3.0, 0, 0, 0]), 0.1))(np.random.default_rng(1).normal(size=(200, 4)))", expected: "3", label: "only the useful feature survives" },
      ],
    },
    {
      id: "ridge_shrink",
      title: "ridge_norms",
      level: "Interview",
      prompt: "Write `ridge_norms(X, y, lams)` returning the L2 norm of the closed-form ridge weights `(XᵀX + λI)⁻¹Xᵀy` for each λ, rounded to 3 decimals. The list should **decrease** as λ grows.",
      hint: "Loop over `lams`, solve, `np.linalg.norm(w)`.",
      starter: `import numpy as np\n\ndef ridge_norms(X, y, lams):\n    pass`,
      solution: `import numpy as np\n\ndef ridge_norms(X, y, lams):\n    X, y = np.asarray(X, float), np.asarray(y, float)\n    out = []\n    for lam in lams:\n        w = np.linalg.solve(X.T @ X + lam * np.eye(X.shape[1]), X.T @ y)\n        out.append(round(float(np.linalg.norm(w)), 3))\n    return out`,
      tests: [
        { call: "ridge_norms([[1, 0], [0, 1]], [3, 4], [0, 1, 4])", expected: "[5.0, 2.5, 1.0]", label: "identity X: weights scale by 1/(1+λ)" },
        { call: "(lambda r: r == sorted(r, reverse=True))(ridge_norms(np.random.default_rng(0).normal(size=(30, 3)), np.random.default_rng(1).normal(size=30), [0.1, 1, 10, 100]))", expected: "True" },
      ],
    },
  ],

  flashcards: [
    { q: "L1 vs L2 norm?", a: "L1 = Σ|vᵢ| (Manhattan); L2 = sqrt(Σvᵢ²) (Euclidean). L2 punishes one large entry more; L1 charges every entry proportionally." },
    { q: "Ridge vs lasso?", a: "Ridge (squared L2) shrinks weights but rarely zeros them, shares weight across correlated features, has a closed form. Lasso (L1) sets some weights exactly to zero, picks one of correlated features, no closed form." },
    { q: "Why does L1 produce exact zeros?", a: "Its constraint region is a diamond with corners on the axes; the loss contours usually touch it at a corner, where some coordinates are zero." },
    { q: "Why scale features before regularizing?", a: "The penalty acts on weights per unit of each feature, so feature units would decide which weights look expensive." },
    { q: "λ is huge — what does the model predict?", a: "All penalized weights ≈ 0, so it predicts the (unpenalized) intercept: the mean of y." },
    { q: "How does ridge fix multicollinearity in linear-algebra terms?", a: "It adds λ to every eigenvalue of XᵀX, so the matrix becomes invertible and well-conditioned." },
  ],

  cheatsheet: `import numpy as np
from sklearn.linear_model import Ridge, Lasso

v = np.array([3.0, -4.0])
print("L1", np.linalg.norm(v, 1), "L2", np.linalg.norm(v), "L2²", v @ v)
rng = np.random.default_rng(0)
X = rng.normal(size=(100, 5)); y = X @ np.array([3.0, -2, 0, 0, 0]) + rng.normal(size=100)
print("ridge", Ridge(alpha=10).fit(X, y).coef_.round(2))
print("lasso", Lasso(alpha=0.3).fit(X, y).coef_.round(2))
w = np.linalg.solve(X.T @ X + 10 * np.eye(5), X.T @ y); print("closed-form ridge", w.round(2))`,

  resources: [
    { group: "Official docs", label: "scikit-learn — Ridge, Lasso, Elastic-Net", href: "https://scikit-learn.org/stable/modules/linear_model.html" },
    { group: "Reading", label: "ISLR — Shrinkage methods (free book, ch. 6)", href: "https://www.statlearning.com/" },
    { group: "Video", label: "StatQuest — Ridge vs Lasso regression", href: "https://www.youtube.com/watch?v=Xm2C_gTAl8c" },
  ],
};

export default lesson;
