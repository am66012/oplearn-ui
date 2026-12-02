import { Lightbulb, ArrowsOut, Crosshair, Cube, LineSegments, Square } from "@phosphor-icons/react";

/**
 * Lesson: Orthogonality — orthogonal and orthonormal vectors, orthogonal matrices, projection onto a line and onto a
 * subspace (least squares as projection), projection matrices, ties to PCA
 * Source: AMJ/classnotes/la-orthogonality.md · checklist AMJ/docs/02-math-and-statistics.md → "Linear Algebra — P0"
 */
const lesson = {
  id: "la-orthogonality",
  phaseId: "math-and-statistics",
  title: "Orthogonality & Projections",
  subtitle: "Right angles, rotations, and least squares as a projection",
  minutes: 40,
  source: "AMJ/classnotes/la-orthogonality.md",
  why: ["least squares geometry", "PCA axes", "rotations that preserve length", "explaining residuals"],
  outcomes: [
    "Test orthogonality with a dot product and build orthonormal sets",
    "Use `Qᵀ = Q⁻¹` for orthogonal matrices",
    "Project onto a line and explain why the residual is perpendicular",
    "Derive the normal equation from “residual ⊥ every column”",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Right angles: independence and best fits",
      kicker: "Why least squares is a projection",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "Two vectors are **orthogonal** when their dot product is zero — they share no direction, so they carry completely separate information. Orthogonal bases make calculations easy (coordinates are just dot products) and orthogonal matrices are pure rotations that preserve lengths." },
        { type: "p", text: "The big idea: the **best approximation** within a space is the **orthogonal projection** onto it. Least-squares regression is exactly that — the predictions are the projection of y onto the space spanned by your features, and the residual is perpendicular to every feature." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["2 · Math", "PCA axes are orthogonal; projections underlie least squares"], ["5 · Classical ML", "why regression residuals are uncorrelated with the features"], ["6 · Deep learning", "orthogonal weight initialization keeps signals stable"], ["8 · LLMs", "embedding dimensions, decorrelating features, Gram–Schmidt ideas"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Orthogonal ⇔ dot product 0.", "Orthonormal = orthogonal + unit length → coordinates are dot products.", "Orthogonal matrix: `QᵀQ = I`, so `Q⁻¹ = Qᵀ` (cheap to invert).", "Best fit = projection; residual ⊥ the subspace."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["Check orthogonality numerically with a tolerance: `abs(u @ v) < 1e-9`.", "Never invert a rotation matrix — transpose it.", "Kept k of d PCA components? `VᵀV = I_k`, but `VVᵀ` is a projection, not `I_d`.", "Regression residuals should look like noise; patterns in them mean missing features.", "`np.linalg.qr` gives an orthonormal basis for the columns of a matrix."] },
        { type: "callout", tone: "interview", text: "“Explain least squares as a projection.” → Predictions live in the column space of X; the best one is y's orthogonal projection onto it, so the residual is perpendicular to every column: XᵀXw = Xᵀy." },
      ],
    },
    {
      id: "orthogonal",
      title: "Orthogonal vectors",
      kicker: "Dot product zero",
      icon: LineSegments,
      blocks: [
        { type: "code", code: `import numpy as np\n\nu, v = np.array([1.0, 2.0, 0.0]), np.array([-2.0, 1.0, 5.0])\nprint("u · v =", u @ v, "→ orthogonal")\nprint("Pythagoras: ||u+v||² =", round(np.linalg.norm(u + v) ** 2, 6), " ||u||² + ||v||² =", round(u @ u + v @ v, 6))` },
        { type: "list", items: ["In any dimension, “perpendicular” means **dot product 0**.", "Nonzero, pairwise orthogonal vectors are automatically **linearly independent**.", "The zero vector is orthogonal to everything — and useless as a direction."] },
      ],
    },
    {
      id: "orthonormal",
      title: "Orthonormal sets and orthogonal matrices",
      kicker: "Qᵀ Q = I, so Q⁻¹ = Qᵀ",
      icon: Square,
      blocks: [
        { type: "p", text: "**Orthonormal** = orthogonal **and** unit length. Then coordinates are just dot products: the component of `x` along `u` is `x · u`. A square matrix with orthonormal columns is called **orthogonal**: its inverse is its transpose, and it preserves lengths and angles (rotations, reflections)." },
        { type: "code", code: `import numpy as np\n\ntheta = np.radians(30)\nQ = np.array([[np.cos(theta), -np.sin(theta)], [np.sin(theta), np.cos(theta)]])   # rotation\nx = np.array([3.0, 4.0])\nprint("QᵀQ = I:", np.allclose(Q.T @ Q, np.eye(2)))\nprint("inverse == transpose:", np.allclose(np.linalg.inv(Q), Q.T))\nprint("length before/after:", np.linalg.norm(x), round(np.linalg.norm(Q @ x), 10))` },
        {
          type: "predict",
          id: "vvt",
          prompt: "`V` is (20, 3) with orthonormal columns (3 kept PCA components). Which is true?",
          options: ["V @ V.T = I₂₀", "V.T @ V = I₃", "Both", "Neither"],
          answer: 1,
          explain: "`VᵀV` dots each kept column with each other → **I₃**. `VVᵀ` is a 20×20 *projection* onto a 3-D subspace — rank 3, so it can't be I₂₀. Keeping a subset is a projection, not a rotation.",
        },
      ],
    },
    {
      id: "line",
      title: "Projection onto a line",
      kicker: "The closest point",
      icon: Crosshair,
      blocks: [
        { type: "code", code: `import numpy as np\n\ny = np.array([3.0, 1.0])\na = np.array([2.0, 1.0])\nproj = (y @ a) / (a @ a) * a\nresid = y - proj\nprint("projection", proj, "| residual", resid, "| residual · a =", round(resid @ a, 12))\nfor t in [0.5, 1.0, 1.4, 1.8, 2.2]:\n    print(f"  distance from y to {t:.1f}·a = {np.linalg.norm(y - t * a):.3f}")` },
        { type: "p", text: "The residual stands at a **right angle** to the line. That's what “closest” means — if it weren't perpendicular, you could slide along the line and get closer. (The minimum above is at t = 1.4 = y·a / a·a.)" },
      ],
    },
    {
      id: "subspace",
      title: "Least squares is a projection",
      kicker: "Xᵀ(y − Xw) = 0",
      icon: Cube,
      blocks: [
        { type: "p", text: "The columns of `X` span every prediction the model can make. Least squares picks the point `Xw` in that column space closest to `y`, so the residual must be orthogonal to **every column**: `Xᵀ(y − Xw) = 0`. Expand it → `XᵀX w = Xᵀy`, the normal equation." },
        { type: "code", code: `import numpy as np\n\nrng = np.random.default_rng(0)\nX = np.column_stack([np.ones(30), rng.normal(size=30)])\ny = 2 + 3 * X[:, 1] + rng.normal(scale=0.5, size=30)\nw = np.linalg.solve(X.T @ X, X.T @ y)\nresid = y - X @ w\nprint("w =", w.round(3))\nprint("Xᵀ residual =", (X.T @ resid).round(10), " ← orthogonal to every column")\nP = X @ np.linalg.inv(X.T @ X) @ X.T              # projection matrix (n × n)\nprint("P @ P == P:", np.allclose(P @ P, P), "| symmetric:", np.allclose(P, P.T), "| P @ y == Xw:", np.allclose(P @ y, X @ w))` },
        { type: "callout", tone: "interview", text: "“Explain least squares as a projection.” → Predictions live in the column space of X; the best one is the orthogonal projection of y onto it, so the residual is perpendicular to every feature column. That gives `XᵀXw = Xᵀy`, i.e. `w = (XᵀX)⁻¹Xᵀy`." },
      ],
    },
    {
      id: "pca",
      title: "How this ties to PCA",
      kicker: "Perpendicular axes, no repeats",
      icon: ArrowsOut,
      blocks: [
        { type: "p", text: "The first principal component is the unit vector `u` maximizing `||X u||` (after centering). The second is the best unit vector **perpendicular** to the first — so you never get two copies of the same direction. PCA axes form an orthonormal basis." },
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Calling a projection matrix orthogonal (it shortens vectors).", "Computing `inv(Q)` for a rotation — just transpose.", "Building the n×n projection matrix for big data — `Xw` is enough.", "Assuming `V Vᵀ = I` after dropping components."] },
      ],
    },
  ],

  exercises: [
    {
      id: "is_orthogonal",
      title: "are_orthogonal",
      level: "Easy",
      prompt: "Write `are_orthogonal(u, v, tol=1e-9)` returning `True` when `|u · v| < tol`.",
      hint: "`abs(np.dot(u, v)) < tol` — return a Python bool.",
      starter: `import numpy as np\n\ndef are_orthogonal(u, v, tol=1e-9):\n    pass`,
      solution: `import numpy as np\n\ndef are_orthogonal(u, v, tol=1e-9):\n    return bool(abs(np.dot(u, v)) < tol)`,
      tests: [
        { call: "are_orthogonal([1, 2, 0], [-2, 1, 5])", expected: "True" },
        { call: "are_orthogonal([1, 1], [1, 0])", expected: "False" },
      ],
    },
    {
      id: "is_orthogonal_matrix",
      title: "is_orthogonal_matrix",
      level: "Medium",
      prompt: "Write `is_orthogonal_matrix(Q)` returning `True` if `Q` is square and `QᵀQ ≈ I` (use `np.allclose`).",
      hint: "Check square, then `np.allclose(Q.T @ Q, np.eye(n))`.",
      starter: `import numpy as np\n\ndef is_orthogonal_matrix(Q):\n    pass`,
      solution: `import numpy as np\n\ndef is_orthogonal_matrix(Q):\n    Q = np.asarray(Q, float)\n    return bool(Q.ndim == 2 and Q.shape[0] == Q.shape[1] and np.allclose(Q.T @ Q, np.eye(Q.shape[0])))`,
      tests: [
        { call: "is_orthogonal_matrix([[0, -1], [1, 0]])", expected: "True", label: "rotation" },
        { call: "is_orthogonal_matrix([[1, 0], [0, 0]])", expected: "False", label: "projection" },
        { call: "is_orthogonal_matrix([[2, 0], [0, 2]])", expected: "False", label: "orthogonal columns, not unit length" },
      ],
    },
    {
      id: "residual",
      title: "projection_residual",
      level: "Medium",
      prompt: "Write `projection_residual(y, a)` returning `(proj, resid)` — the projection of `y` onto `a` and `y - proj` — each as a list of floats rounded to 3 decimals.",
      hint: "`proj = (y @ a) / (a @ a) * a`",
      starter: `import numpy as np\n\ndef projection_residual(y, a):\n    pass`,
      solution: `import numpy as np\n\ndef projection_residual(y, a):\n    y, a = np.asarray(y, float), np.asarray(a, float)\n    proj = (y @ a) / (a @ a) * a\n    r = lambda v: [round(float(x), 3) for x in v]\n    return r(proj), r(y - proj)`,
      tests: [
        { call: "projection_residual([3, 1], [2, 1])", expected: "([2.8, 1.4], [0.2, -0.4])" },
        { call: "projection_residual([3, 1], [1, 0])", expected: "([3.0, 0.0], [0.0, 1.0])" },
      ],
    },
    {
      id: "gram_schmidt",
      title: "orthonormalize",
      level: "Interview",
      prompt: "Write `orthonormalize(vectors)` implementing Gram–Schmidt: for each vector, subtract its projections onto the already-accepted unit vectors, normalize, and keep it. Return the orthonormal vectors as lists rounded to 3 decimals.",
      hint: "`for v in vectors: w = v - sum((v @ q) * q for q in basis); basis.append(w / norm(w))`",
      starter: `import numpy as np\n\ndef orthonormalize(vectors):\n    pass`,
      solution: `import numpy as np\n\ndef orthonormalize(vectors):\n    basis = []\n    for v in np.asarray(vectors, float):\n        w = v - sum(((v @ q) * q for q in basis), np.zeros_like(v))\n        basis.append(w / np.linalg.norm(w))\n    return [[round(float(x), 3) for x in q] for q in basis]`,
      tests: [
        { call: "orthonormalize([[3, 0], [1, 1]])", expected: "[[1.0, 0.0], [0.0, 1.0]]" },
        { call: "(lambda B: round(float(np.dot(B[0], B[1])), 6))(orthonormalize([[1, 1, 0], [1, 0, 1]]))", expected: "0.0", label: "results are perpendicular" },
      ],
    },
  ],

  flashcards: [
    { q: "When are two vectors orthogonal?", a: "When their dot product is 0 — perpendicular in any dimension." },
    { q: "What makes a matrix orthogonal, and why is it convenient?", a: "Square with orthonormal columns: QᵀQ = I, so Q⁻¹ = Qᵀ, and it preserves lengths and angles." },
    { q: "Why is the residual of a projection perpendicular to the line/subspace?", a: "That's the condition for the closest point; any non-perpendicular error could be reduced by moving along the subspace." },
    { q: "Explain least squares as a projection.", a: "Xw is the projection of y onto X's column space; the residual is orthogonal to every column, giving XᵀXw = Xᵀy." },
    { q: "Two properties of a projection matrix P?", a: "P² = P (projecting twice changes nothing) and P = Pᵀ (symmetric)." },
    { q: "V is (20, 3) with orthonormal columns. VᵀV vs VVᵀ?", a: "VᵀV = I₃; VVᵀ is a rank-3 projection in 20-D, not I₂₀." },
  ],

  cheatsheet: `import numpy as np

u, v = np.array([1.0, 2.0, 0.0]), np.array([-2.0, 1.0, 5.0])
print("u·v", u @ v)
t = np.radians(30); Q = np.array([[np.cos(t), -np.sin(t)], [np.sin(t), np.cos(t)]])
print("QᵀQ=I", np.allclose(Q.T @ Q, np.eye(2)))
y, a = np.array([3.0, 1.0]), np.array([2.0, 1.0])
p = (y @ a) / (a @ a) * a; print("proj", p, "resid·a", round((y - p) @ a, 12))
X = np.column_stack([np.ones(5), np.arange(5.0)]); yy = np.array([1, 3, 4, 7, 9.0])
w = np.linalg.solve(X.T @ X, X.T @ yy); print("w", w.round(2), "Xᵀr", (X.T @ (yy - X @ w)).round(10))`,

  resources: [
    { group: "Video", label: "3Blue1Brown — Essence of Linear Algebra (playlist)", href: "https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab" },
    { group: "Course", label: "MIT 18.06 — Projections onto subspaces (Strang)", href: "https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/" },
    { group: "Reading", label: "Mathematics for Machine Learning (free book), ch. 3", href: "https://mml-book.github.io/" },
  ],
};

export default lesson;
