import { Lightbulb, ArrowsOutSimple, ChartScatter, ListNumbers, Scales, Warning } from "@phosphor-icons/react";

/**
 * Lesson: Eigenvalues, eigenvectors and PCA — definition, eigh for symmetric matrices, covariance, the PCA recipe,
 * explained variance, scaling, what PCA is not
 * Source: AMJ/classnotes/la-eigenvectors-pca.md · checklist AMJ/docs/02-math-and-statistics.md → "Linear Algebra — P0"
 */
const CLOUD = `import numpy as np\n\nrng = np.random.default_rng(0)\nraw = rng.normal(size=(300, 2)) * [3.0, 0.7]                  # long and thin\nangle = np.radians(35)\nR = np.array([[np.cos(angle), -np.sin(angle)], [np.sin(angle), np.cos(angle)]])\nX = raw @ R.T + [5, 2]                                       # tilted, shifted cloud\n`;

const lesson = {
  id: "la-eigen-pca",
  phaseId: "math-and-statistics",
  title: "Eigenvectors & PCA",
  subtitle: "Directions a matrix only stretches — and the variance directions of data",
  minutes: 45,
  source: "AMJ/classnotes/la-eigenvectors-pca.md",
  why: ["dimensionality reduction", "visualizing high-dimensional data", "“how does PCA use eigenvectors?”", "understanding covariance"],
  outcomes: [
    "Explain `Av = λv` and check an eigenpair in NumPy",
    "Build the covariance matrix PCA actually uses",
    "Run PCA step by step: center → covariance → eigenvectors → project",
    "Interpret explained variance — and know PCA's limits",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Eigenvectors and PCA: the directions that matter",
      kicker: "Compressing data without losing the story",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "An **eigenvector** of a matrix is a direction the matrix only stretches, never turns; the **eigenvalue** is the stretch factor. For a covariance matrix those directions are where the data **varies most**, and the eigenvalues say how much." },
        { type: "p", text: "**PCA** uses this to compress data: keep the few directions with the most variance, drop the rest. 100 correlated features might boil down to 10 components that keep 95% of the variation — easier to visualize, faster to model, less noise." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["1 · EDA", "2-D PCA scatter plots to see clusters in high-dimensional data"], ["5 · Classical ML", "dimensionality reduction before models; removing correlated noise"], ["6 · Deep learning", "understanding learned representations; whitening"], ["8 · LLMs", "visualizing embeddings; compressing vectors for search"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["`Av = λv`: v keeps its direction, λ is the stretch.", "PCA = center → covariance → eigenvectors → keep top k → project.", "Eigenvalue = variance along that component; ratio = explained variance.", "Symmetric matrices (like covariance) → real eigenvalues, perpendicular eigenvectors."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["Use `np.linalg.eigh` (not `eig`) for symmetric matrices.", "**Standardize** before PCA when features have different units.", "Pick k from the cumulative explained-variance curve (e.g. 90–95%).", "Fit PCA on training data only — put it inside the Pipeline.", "Components can flip sign between runs; v and −v are the same axis."] },
        { type: "callout", tone: "interview", text: "“How does PCA use eigenvectors?” → It takes the eigenvectors of the data's covariance matrix — the directions of maximum variance, ordered by eigenvalue — keeps the top k and projects the data onto them." },
      ],
    },
    {
      id: "definition",
      title: "The definition",
      kicker: "A v = λ v",
      icon: ArrowsOutSimple,
      blocks: [
        { type: "p", text: "A nonzero `v` is an **eigenvector** of a square `A` when `A` only scales it: `Av = λv`. `λ` is the **eigenvalue** — the stretch along that direction. Any other vector gets tilted." },
        { type: "code", code: `import numpy as np\n\nA = np.array([[2.0, 0.0], [0.0, 3.0]])\nfor v in [np.array([1.0, 0.0]), np.array([0.0, 1.0]), np.array([1.0, 1.0])]:\n    print(f"A @ {v} = {A @ v}")\nprint("(1,0) and (0,1) are only scaled (λ = 2, 3); (1,1) gets tilted → not an eigenvector")` },
        { type: "list", items: ["If `v` is an eigenvector, so is `2v` — direction matters; store unit vectors.", "`λ = 0` means `Av = 0`: that direction is crushed → the matrix is singular.", "A **symmetric** matrix has real eigenvalues and perpendicular eigenvectors — use `np.linalg.eigh`."] },
        { type: "code", code: `import numpy as np\n\nC = np.array([[2.0, 0.5], [0.5, 1.0]])\nvals, vecs = np.linalg.eigh(C)              # ascending eigenvalues, eigenvectors in columns\nv = vecs[:, -1]                             # largest\nprint("eigenvalues:", vals.round(4))\nprint("C @ v == λ v:", np.allclose(C @ v, vals[-1] * v))\nprint("eigenvectors perpendicular:", round(vecs[:, 0] @ vecs[:, 1], 12))` },
      ],
    },
    {
      id: "covariance",
      title: "Covariance: the matrix PCA uses",
      kicker: "Square, symmetric, d × d",
      icon: Scales,
      blocks: [
        { type: "p", text: "The data matrix is rectangular — eigenvectors need a square matrix. **Center** each feature, then `C = XᵀX / (n − 1)`: `C[i, j]` is how features i and j vary together; the diagonal holds the variances." },
        { type: "code", code: `${CLOUD}Xc = X - X.mean(axis=0)\nC = Xc.T @ Xc / (len(X) - 1)\nprint(C.round(3))\nprint("matches np.cov:", np.allclose(C, np.cov(X, rowvar=False)))` },
      ],
    },
    {
      id: "pca",
      title: "PCA step by step",
      kicker: "Center → covariance → eigenvectors → project",
      icon: ListNumbers,
      blocks: [
        { type: "code", code: `${CLOUD}import matplotlib.pyplot as plt\n\nXc = X - X.mean(axis=0)                                   # 1. center\nC = np.cov(Xc, rowvar=False)                              # 2. covariance\nvals, vecs = np.linalg.eigh(C)                            # 3. eigenvectors (unit, orthogonal)\norder = np.argsort(vals)[::-1]; vals, vecs = vals[order], vecs[:, order]   # 4. sort, largest first\nprint("variance along each component:", vals.round(3))\nprint("explained variance ratio:", (vals / vals.sum()).round(3))\nZ = Xc @ vecs[:, :1]                                      # 5. keep k=1, project\nprint("projected shape:", Z.shape, "| variance of Z:", Z.var(ddof=1).round(3))\n\nfig, ax = plt.subplots(figsize=(5, 4))\nax.scatter(*X.T, s=8, alpha=0.4)\nm = X.mean(axis=0)\nfor val, vec, c in zip(vals, vecs.T, ["#ef4444", "#22c55e"]):\n    ax.quiver(*m, *(vec * 2 * np.sqrt(val)), angles="xy", scale_units="xy", scale=1, color=c, width=0.012)\nax.set_aspect("equal"); ax.set_title("Principal components = eigenvectors of the covariance")` },
        { type: "list", ordered: true, items: ["Center the features (and standardize if units differ).", "Covariance `C` (d × d).", "Eigenvectors of `C`: unit length, perpendicular.", "Each **eigenvalue = variance of the data along its eigenvector**; sort largest first.", "Keep the top `k`; project: `Z = X_centered @ V_k`."] },
        { type: "callout", tone: "interview", text: "“How does PCA use eigenvectors?” → Center the data, form the covariance matrix, take its eigenvectors: they're the directions of maximum variance (eigenvalues = variance along each). Keep the top k and project onto them." },
      ],
    },
    {
      id: "sklearn",
      title: "Same thing with scikit-learn",
      kicker: "Check your understanding",
      icon: ChartScatter,
      blocks: [
        { type: "code", code: `${CLOUD}from sklearn.decomposition import PCA\n\npca = PCA(n_components=2).fit(X)\nvals, vecs = np.linalg.eigh(np.cov(X, rowvar=False))\nprint("sklearn explained_variance_:", pca.explained_variance_.round(3))\nprint("our eigenvalues (desc):     ", vals[::-1].round(3))\nprint("explained_variance_ratio_:  ", pca.explained_variance_ratio_.round(3))\nprint("first component (sign may differ):", pca.components_[0].round(3), vecs[:, -1].round(3))` },
        {
          type: "predict",
          id: "ratio",
          prompt: "Eigenvalues of a covariance matrix are 6, 3 and 1. What share of variance do the top **two** components explain?",
          options: ["60%", "90%", "66%", "100%"],
          answer: 1,
          explain: "(6 + 3) / (6 + 3 + 1) = 9 / 10 = **90%**. That's about the spread of the point cloud — not a promise that classes become separable.",
        },
      ],
    },
    {
      id: "limits",
      title: "Scaling and what PCA is not",
      kicker: "Variance isn't importance",
      icon: Warning,
      blocks: [
        { type: "code", code: `import numpy as np\nfrom sklearn.decomposition import PCA\nfrom sklearn.preprocessing import StandardScaler\n\nrng = np.random.default_rng(1)\nheight_m = rng.normal(1.7, 0.1, 500)\nincome = rng.normal(50_000, 15_000, 500)\nX = np.column_stack([height_m, income])\nprint("raw:          ", PCA().fit(X).explained_variance_ratio_.round(4), " ← income's units dominate")\nprint("standardized: ", PCA().fit(StandardScaler().fit_transform(X)).explained_variance_ratio_.round(4))` },
        { type: "list", items: ["**Centering is required; scaling is a decision** — standardize when units differ.", "It's **unsupervised**: it ignores `y`; it isn't a classifier.", "Only **linear** directions — rings and spirals need other methods.", "Components are unique only up to **sign** (`v` and `−v`).", "A decisive but low-variance feature (a rare flag) can be thrown away — variance ≠ importance."] },
      ],
    },
  ],

  exercises: [
    {
      id: "is_eigen",
      title: "is_eigenvector",
      level: "Easy",
      prompt: "Write `is_eigenvector(A, v)` returning `True` if `v` is nonzero and `A @ v` is a scalar multiple of `v` (use `np.allclose`). Hint: the candidate λ is `(Av · v) / (v · v)`.",
      hint: "`lam = (A @ v) @ v / (v @ v)`; check `np.allclose(A @ v, lam * v)`.",
      starter: `import numpy as np\n\ndef is_eigenvector(A, v):\n    pass`,
      solution: `import numpy as np\n\ndef is_eigenvector(A, v):\n    A, v = np.asarray(A, float), np.asarray(v, float)\n    if not v.any():\n        return False\n    lam = (A @ v) @ v / (v @ v)\n    return bool(np.allclose(A @ v, lam * v))`,
      tests: [
        { call: "is_eigenvector([[2, 0], [0, 3]], [0, 5])", expected: "True" },
        { call: "is_eigenvector([[2, 0], [0, 3]], [1, 1])", expected: "False" },
        { call: "is_eigenvector([[2, 0], [0, 3]], [0, 0])", expected: "False", label: "the zero vector doesn't count" },
      ],
    },
    {
      id: "covariance",
      title: "covariance_matrix",
      level: "Easy",
      prompt: "Write `covariance_matrix(X)` returning the sample covariance (`ddof = n − 1`) of the columns of `X`, computed by centering and `XᵀX / (n − 1)`, rounded to 3 decimals as a nested list.",
      hint: "`Xc = X - X.mean(axis=0)`; `Xc.T @ Xc / (len(X) - 1)`.",
      starter: `import numpy as np\n\ndef covariance_matrix(X):\n    pass`,
      solution: `import numpy as np\n\ndef covariance_matrix(X):\n    X = np.asarray(X, float)\n    Xc = X - X.mean(axis=0)\n    return np.round(Xc.T @ Xc / (len(X) - 1), 3).tolist()`,
      tests: [
        { call: "covariance_matrix([[1, 2], [2, 4], [3, 6]])", expected: "[[1.0, 2.0], [2.0, 4.0]]" },
        { call: "covariance_matrix([[0, 0], [2, 0], [0, 2], [2, 2]])", expected: "[[1.333, 0.0], [0.0, 1.333]]" },
      ],
    },
    {
      id: "explained",
      title: "explained_ratio",
      level: "Medium",
      prompt: "Write `explained_ratio(eigenvalues, k)` returning the fraction of total variance explained by the **largest** `k` eigenvalues, rounded to 3 decimals.",
      hint: "Sort descending, `sum(top k) / sum(all)`.",
      starter: `def explained_ratio(eigenvalues, k):\n    pass`,
      solution: `def explained_ratio(eigenvalues, k):\n    vals = sorted(eigenvalues, reverse=True)\n    return round(sum(vals[:k]) / sum(vals), 3)`,
      tests: [
        { call: "explained_ratio([1, 6, 3], 2)", expected: "0.9" },
        { call: "explained_ratio([5, 5], 1)", expected: "0.5", label: "a circle: no preferred direction" },
      ],
    },
    {
      id: "pca_project",
      title: "pca_project",
      level: "Interview",
      prompt: "Write `pca_project(X, k)` implementing PCA with NumPy only: center, covariance, `eigh`, take the top-`k` eigenvectors (largest eigenvalues first), project. Return the **variances of the projected columns** (`ddof=1`), rounded to 3 decimals, as a list.",
      hint: "`vals, vecs = np.linalg.eigh(np.cov(Xc, rowvar=False))`; `order = np.argsort(vals)[::-1]`; `Z = Xc @ vecs[:, order[:k]]`.",
      starter: `import numpy as np\n\ndef pca_project(X, k):\n    pass`,
      solution: `import numpy as np\n\ndef pca_project(X, k):\n    X = np.asarray(X, float)\n    Xc = X - X.mean(axis=0)\n    vals, vecs = np.linalg.eigh(np.cov(Xc, rowvar=False))\n    order = np.argsort(vals)[::-1]\n    Z = Xc @ vecs[:, order[:k]]\n    return [round(float(v), 3) for v in Z.var(axis=0, ddof=1)]`,
      tests: [
        { call: "pca_project([[1, 2], [2, 4], [3, 6]], 1)", expected: "[5.0]", label: "all variance lies on one line" },
        { call: "(lambda X: bool(np.allclose(pca_project(X, 2), sorted(np.linalg.eigvalsh(np.cov(np.asarray(X, float), rowvar=False)), reverse=True)[:2], atol=1e-3)))(np.random.default_rng(0).normal(size=(50, 3)).tolist())", expected: "True", label: "projected variances equal the top eigenvalues" },
      ],
    },
  ],

  flashcards: [
    { q: "What is an eigenvector?", a: "A nonzero vector v that a matrix only scales: Av = λv; λ is the eigenvalue (the stretch factor)." },
    { q: "How does PCA use eigenvectors?", a: "The eigenvectors of the (centered) data's covariance matrix are the directions of maximum variance; eigenvalues give the variance along each. Keep the top k and project." },
    { q: "Why are PCA components perpendicular?", a: "The covariance matrix is symmetric, and symmetric matrices have orthogonal eigenvectors." },
    { q: "What does “90% explained variance” mean?", a: "The kept components' eigenvalues sum to 90% of the total — the cloud's spread mostly lies in those axes. It says nothing about class separability." },
    { q: "Why standardize before PCA?", a: "Variance depends on units; a feature in large units would dominate the components. Centering is required, scaling is a choice." },
    { q: "Name two things PCA is not.", a: "Not supervised (ignores y) and not nonlinear; and variance isn't importance." },
  ],

  cheatsheet: `import numpy as np
from sklearn.decomposition import PCA

rng = np.random.default_rng(0)
X = rng.normal(size=(200, 2)) @ np.array([[3.0, 0.0], [1.5, 0.6]])
Xc = X - X.mean(axis=0)
vals, vecs = np.linalg.eigh(np.cov(Xc, rowvar=False))
vals, vecs = vals[::-1], vecs[:, ::-1]
print("eigenvalues", vals.round(3), "ratio", (vals / vals.sum()).round(3))
Z = Xc @ vecs[:, :1]
print("sklearn", PCA().fit(X).explained_variance_.round(3))`,

  resources: [
    { group: "Video", label: "3Blue1Brown — Eigenvectors and eigenvalues", href: "https://www.youtube.com/watch?v=PFDu9oVAE-g" },
    { group: "Official docs", label: "scikit-learn — PCA", href: "https://scikit-learn.org/stable/modules/decomposition.html#pca" },
    { group: "Reading", label: "Mathematics for Machine Learning (free book), ch. 10", href: "https://mml-book.github.io/" },
  ],
};

export default lesson;
