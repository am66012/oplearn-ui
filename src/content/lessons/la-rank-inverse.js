import { Lightbulb, Function as FunctionIcon, LinkBreak, Stack, ArrowCounterClockwise, Warning } from "@phosphor-icons/react";

/**
 * Lesson: Rank and inverse — linear independence, rank, null space, when an inverse exists, closed-form linear regression,
 * multicollinearity, pseudoinverse
 * Source: AMJ/classnotes/la-rank-and-inverse.md · checklist AMJ/docs/02-math-and-statistics.md → "Linear Algebra — P0"
 */
const lesson = {
  id: "la-rank-inverse",
  phaseId: "math-and-statistics",
  title: "Rank, Inverse & Closed-Form Regression",
  subtitle: "When a matrix can be undone — and why duplicate features break regression",
  minutes: 40,
  source: "AMJ/classnotes/la-rank-and-inverse.md",
  why: ["the normal equation for linear regression", "multicollinearity", "why ridge regression helps", "“when does an inverse exist?” questions"],
  outcomes: [
    "Explain linear independence and rank as “independent directions”",
    "List the equivalent conditions for an inverse to exist",
    "Derive the shapes in `w = (XᵀX)⁻¹ Xᵀ y` and solve it in NumPy",
    "Explain multicollinearity with rank — and what ridge changes",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Rank and inverses: can a model learn unique weights?",
      kicker: "Redundancy, solvability, regression",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "**Rank** counts how many genuinely independent directions a matrix has — how many features carry new information. An **inverse** undoes a transformation, and it exists only when nothing is squashed (full rank). Together they answer a practical question: does a problem have **one** best answer?" },
        { type: "p", text: "That's linear regression's closed form `w = (XᵀX)⁻¹Xᵀy`. Duplicate or near-duplicate features make XᵀX (nearly) non-invertible — that's **multicollinearity**, and it's why ridge regression exists." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["2 · Math", "eigenvalues and PCA (zero eigenvalue ⇔ singular)"], ["5 · Classical ML", "normal equation, multicollinearity, ridge regularization"], ["5 · Feature engineering", "spotting redundant features (one is a sum of others)"], ["6 · Deep learning", "low-rank adaptation (LoRA) fine-tunes models with low-rank updates"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Rank = number of independent columns (≤ min(rows, cols)).", "Inverse exists ⇔ square + full rank ⇔ det ≠ 0.", "Normal equation: invert the small `d×d` matrix XᵀX, never the data.", "Near-duplicate features → huge, unstable weights; ridge adds λI to fix it."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["Solve, don't invert: `np.linalg.solve(A, b)` or `lstsq` — faster and more stable.", "`np.linalg.matrix_rank(X)` < number of columns ⇒ a redundant feature.", "`np.linalg.cond` measures how close to singular a matrix is (huge = trouble).", "Rectangular or rank-deficient? Use the pseudoinverse `np.linalg.pinv`.", "Drop one of each pair of perfectly correlated features before linear models."] },
        { type: "callout", tone: "interview", text: "“Explain multicollinearity with rank.” → Correlated features make X's columns (nearly) dependent, so XᵀX is (nearly) singular and its inverse explodes — weights become unstable. Ridge adds λ to every eigenvalue and fixes it." },
      ],
    },
    {
      id: "independence",
      title: "Linear independence",
      kicker: "Does each vector add a new direction?",
      icon: LinkBreak,
      blocks: [
        { type: "p", text: "Vectors are **independent** when the only weighted sum that gives zero uses all-zero weights. If some nonzero weights work, one vector is a mix of the others — redundant." },
        { type: "code", code: `import numpy as np\n\nindependent = np.array([[1, 0], [0, 1]]).T\ndependent = np.array([[1, 0], [2, 0]]).T        # (2,0) = 2 × (1,0)\nprint("rank of [(1,0), (0,1)]:", np.linalg.matrix_rank(independent))\nprint("rank of [(1,0), (2,0)]:", np.linalg.matrix_rank(dependent))\nprint("2*(1,0) - 1*(2,0) =", 2 * np.array([1, 0]) - np.array([2, 0]))` },
      ],
    },
    {
      id: "rank",
      title: "Rank",
      kicker: "The number of independent directions",
      icon: Stack,
      blocks: [
        { type: "table", head: ["Matrix", "Rank", "What happened"], rows: [["`I₃`", "3", "every direction survives"], ["`[[1, 2], [2, 4]]`", "1", "column 2 = 2 × column 1 — outputs on one line"], ["`1000 × 12`, independent features", "12", "rank ≤ min(rows, columns)"]] },
        { type: "code", code: `import numpy as np\n\nrng = np.random.default_rng(0)\nX = rng.normal(size=(1000, 3))\nprint("rank of X:", np.linalg.matrix_rank(X))\nX_dup = np.column_stack([X, X[:, 0] + X[:, 1]])   # 4th feature = sum of first two\nprint("with a derived column:", X_dup.shape, "rank", np.linalg.matrix_rank(X_dup))` },
        { type: "p", text: "**Full column rank** means every feature adds a direction the others don't cover. If rank < number of columns, some nonzero `x` gives `Ax = 0` — the **null space**. A model can't learn a unique weight along a null direction." },
      ],
    },
    {
      id: "inverse",
      title: "The inverse",
      kicker: "Undoing a transformation",
      icon: ArrowCounterClockwise,
      blocks: [
        { type: "p", text: "A square `A` has an inverse when `A A⁻¹ = A⁻¹ A = I`. These are **all the same condition**:" },
        { type: "list", items: ["`A` is square and full rank", "`det(A) ≠ 0`", "`Ax = 0` only for `x = 0`", "the columns are linearly independent"] },
        { type: "code", code: `import numpy as np\n\nA = np.array([[1.0, 2.0], [3.0, 4.0]])\nprint("det:", round(np.linalg.det(A), 6))\nprint("A @ inv(A):\\n", (A @ np.linalg.inv(A)).round(10))\nb = np.array([5.0, 6.0])\nprint("solve Ax = b:", np.linalg.solve(A, b), "(prefer solve over inv @ b)")\ntry:\n    np.linalg.inv(np.array([[1.0, 2.0], [2.0, 4.0]]))\nexcept np.linalg.LinAlgError as e:\n    print("singular:", e)` },
        {
          type: "predict",
          id: "invertible",
          prompt: "Which matrix has an inverse?",
          options: ["[[1, 2], [2, 4]]", "[[1, 2, 3], [4, 5, 6]]", "[[2, 0], [0, 3]]", "[[0, 0], [0, 1]]"],
          answer: 2,
          explain: "`[[2, 0], [0, 3]]` is square with determinant 6. The first has dependent columns, the second isn't square, the last has a zero column (det 0).",
        },
      ],
    },
    {
      id: "regression",
      title: "Closed-form linear regression",
      kicker: "w = (XᵀX)⁻¹ Xᵀ y",
      icon: FunctionIcon,
      blocks: [
        { type: "p", text: "Least squares minimizes `||Xw − y||²`. If `X` (shape `(n, d)`) has full column rank, the unique minimizer is the **normal equation**. You invert the `d × d` matrix `XᵀX`, never the data matrix." },
        { type: "code", code: `import numpy as np\n\nrng = np.random.default_rng(1)\nn = 200\nX = np.column_stack([np.ones(n), rng.normal(size=n), rng.normal(size=n)])   # intercept + 2 features\ntrue_w = np.array([3.0, 2.0, -1.0])\ny = X @ true_w + rng.normal(scale=0.1, size=n)\n\nw_normal = np.linalg.inv(X.T @ X) @ X.T @ y\nw_lstsq = np.linalg.lstsq(X, y, rcond=None)[0]\nprint("normal equation:", w_normal.round(3))\nprint("lstsq:          ", w_lstsq.round(3), " ← same answer, numerically safer")\nprint("shapes: XᵀX", (X.T @ X).shape, " Xᵀy", (X.T @ y).shape)` },
        { type: "callout", tone: "info", text: "Rectangular or rank-deficient `X`? Use the **pseudoinverse** `X⁺` (`np.linalg.pinv`). With full column rank it equals `(XᵀX)⁻¹Xᵀ`; otherwise it picks the least-squares solution with the smallest norm." },
      ],
    },
    {
      id: "collinear",
      title: "Multicollinearity",
      kicker: "Duplicate features break uniqueness",
      icon: Warning,
      blocks: [
        { type: "code", code: `import numpy as np\n\nrng = np.random.default_rng(2)\nn = 100\ntenure = rng.uniform(1, 36, n); fee = rng.uniform(400, 2500, n)\nannual_fee = 12 * fee                                  # exactly derived: a linear combination of another column\nX = np.column_stack([np.ones(n), tenure, fee, annual_fee])\nprint("rank", np.linalg.matrix_rank(X), "of", X.shape[1], "columns")\n\nX2 = np.column_stack([np.ones(n), tenure, tenure + rng.normal(scale=1e-3, size=n)])   # nearly duplicated\nprint("condition number of XᵀX:", f"{np.linalg.cond(X2.T @ X2):.1e}", " ← huge = unstable weights")\nlam = 1.0\nprint("with ridge (XᵀX + λI):   ", f"{np.linalg.cond(X2.T @ X2 + lam * np.eye(3)):.1e}")` },
        { type: "list", items: ["**Exact duplicate** (or exact sum of others) → `XᵀX` is singular; weights aren't unique.", "**Near duplicate** → the inverse exists but is huge; weights swing wildly — multicollinearity.", "**Ridge** inverts `XᵀX + λI` instead, which is full rank for any `λ > 0`."] },
        { type: "callout", tone: "interview", text: "“Explain multicollinearity with rank.” → Correlated features make `X`'s columns (nearly) dependent, so `XᵀX` is (nearly) rank-deficient and its inverse blows up. Ridge adds `λ` to every eigenvalue, making it well-conditioned." },
      ],
    },
  ],

  exercises: [
    {
      id: "rank",
      title: "rank_of",
      level: "Easy",
      prompt: "Write `rank_of(A)` returning the rank as a Python int.",
      hint: "`int(np.linalg.matrix_rank(A))`",
      starter: `import numpy as np\n\ndef rank_of(A):\n    pass`,
      solution: `import numpy as np\n\ndef rank_of(A):\n    return int(np.linalg.matrix_rank(np.asarray(A, dtype=float)))`,
      tests: [
        { call: "rank_of([[1, 2], [2, 4]])", expected: "1" },
        { call: "rank_of(np.eye(4))", expected: "4" },
        { call: "rank_of([[1, 2, 3], [4, 5, 6]])", expected: "2" },
      ],
    },
    {
      id: "invertible",
      title: "is_invertible",
      level: "Easy",
      prompt: "Write `is_invertible(A)` returning `True` only for a square matrix with full rank.",
      hint: "Check the shape is square, then `matrix_rank(A) == A.shape[0]`.",
      starter: `import numpy as np\n\ndef is_invertible(A):\n    pass`,
      solution: `import numpy as np\n\ndef is_invertible(A):\n    A = np.asarray(A, dtype=float)\n    return bool(A.ndim == 2 and A.shape[0] == A.shape[1] and np.linalg.matrix_rank(A) == A.shape[0])`,
      tests: [
        { call: "is_invertible([[1, 2], [3, 4]])", expected: "True" },
        { call: "is_invertible([[1, 2], [2, 4]])", expected: "False" },
        { call: "is_invertible([[1, 2, 3], [4, 5, 6]])", expected: "False" },
      ],
    },
    {
      id: "normal_eq",
      title: "normal_equation",
      level: "Medium",
      prompt: "Write `normal_equation(X, y)` returning `w = (XᵀX)⁻¹ Xᵀ y` as a list of floats rounded to 3 decimals. Use `np.linalg.solve(XᵀX, Xᵀy)` rather than forming the inverse.",
      hint: "`np.linalg.solve(X.T @ X, X.T @ y)`",
      starter: `import numpy as np\n\ndef normal_equation(X, y):\n    pass`,
      solution: `import numpy as np\n\ndef normal_equation(X, y):\n    X, y = np.asarray(X, float), np.asarray(y, float)\n    return [round(float(v), 3) for v in np.linalg.solve(X.T @ X, X.T @ y)]`,
      tests: [
        { call: "normal_equation([[1, 0], [1, 1], [1, 2], [1, 3]], [1, 3, 5, 7])", expected: "[1.0, 2.0]", label: "y = 1 + 2x" },
        { call: "normal_equation([[1, 1], [1, 2], [1, 3]], [2, 2, 5])", expected: "[0.0, 1.5]" },
      ],
    },
    {
      id: "ridge_closed",
      title: "ridge_closed_form",
      level: "Interview",
      prompt: "Write `ridge_closed_form(X, y, lam)` returning `w = (XᵀX + λI)⁻¹ Xᵀ y` rounded to 3 decimals. It must work even when `X` has duplicate columns (as long as `lam > 0`).",
      hint: "`np.linalg.solve(X.T @ X + lam * np.eye(X.shape[1]), X.T @ y)`",
      starter: `import numpy as np\n\ndef ridge_closed_form(X, y, lam):\n    pass`,
      solution: `import numpy as np\n\ndef ridge_closed_form(X, y, lam):\n    X, y = np.asarray(X, float), np.asarray(y, float)\n    return [round(float(v), 3) for v in np.linalg.solve(X.T @ X + lam * np.eye(X.shape[1]), X.T @ y)]`,
      tests: [
        { call: "ridge_closed_form([[1, 1], [2, 2], [3, 3]], [2, 4, 6], 1.0)", expected: "[0.966, 0.966]", label: "duplicate columns share the weight" },
        { call: "ridge_closed_form([[1, 0], [0, 1]], [4, 2], 1.0)", expected: "[2.0, 1.0]", label: "shrunk toward 0 by 1/(1+λ)" },
      ],
    },
  ],

  flashcards: [
    { q: "What is the rank of a matrix?", a: "The number of linearly independent columns (= independent rows): the dimension of the space its outputs can reach." },
    { q: "When does an inverse exist?", a: "For a square matrix with full rank — equivalently det ≠ 0, independent columns, and Ax = 0 only for x = 0." },
    { q: "Write the closed form for linear regression.", a: "w = (XᵀX)⁻¹ Xᵀ y — invert the d × d matrix XᵀX, valid when X has full column rank." },
    { q: "Explain multicollinearity with rank.", a: "(Nearly) dependent feature columns make XᵀX (nearly) singular, so its inverse is undefined or huge and weights are unstable." },
    { q: "What does ridge change in the formula?", a: "It inverts XᵀX + λI, which is full rank for λ > 0 — λ is added to every eigenvalue." },
    { q: "Why prefer np.linalg.solve over inv(A) @ b?", a: "It's faster and numerically more stable; forming an explicit inverse amplifies rounding errors." },
  ],

  cheatsheet: `import numpy as np

A = np.array([[1.0, 2.0], [3.0, 4.0]])
print(np.linalg.matrix_rank(A), round(np.linalg.det(A), 3))
print(np.linalg.solve(A, np.array([5.0, 6.0])))
rng = np.random.default_rng(0)
X = np.column_stack([np.ones(50), rng.normal(size=(50, 2))])
y = X @ np.array([1.0, 2.0, -3.0]) + rng.normal(scale=0.1, size=50)
print(np.linalg.solve(X.T @ X, X.T @ y).round(2))          # normal equation
print(np.linalg.lstsq(X, y, rcond=None)[0].round(2))        # what libraries do
print(np.linalg.solve(X.T @ X + 1.0 * np.eye(3), X.T @ y).round(2))   # ridge`,

  resources: [
    { group: "Video", label: "3Blue1Brown — Inverse matrices, column space, null space", href: "https://www.youtube.com/watch?v=uQhTuRlWMxw" },
    { group: "Reading", label: "Mathematics for Machine Learning (free book), ch. 2 & 9", href: "https://mml-book.github.io/" },
    { group: "Official docs", label: "numpy.linalg.lstsq", href: "https://numpy.org/doc/stable/reference/generated/numpy.linalg.lstsq.html" },
  ],
};

export default lesson;
