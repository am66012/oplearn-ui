import { Lightbulb, ArrowsClockwise, GridFour, Shapes, Square } from "@phosphor-icons/react";

/**
 * Lesson: Matrices — shape, ML conventions, transpose and its rules, identity, special shapes
 * Source: AMJ/classnotes/la-matrices.md · checklist AMJ/docs/02-math-and-statistics.md → "Linear Algebra — P0"
 */
const lesson = {
  id: "la-matrices",
  phaseId: "math-and-statistics",
  title: "Matrices: Shape, Transpose, Identity",
  subtitle: "Read shapes fluently — most bugs are shape bugs",
  minutes: 30,
  source: "AMJ/classnotes/la-matrices.md",
  why: ["data matrices X", "layer weights in neural nets", "covariance matrices", "debugging shape errors"],
  outcomes: [
    "Read `(rows, columns)` and the standard ML shapes for `X`, `w`, `y`, `W`",
    "Transpose and apply `(AB)ᵀ = BᵀAᵀ`",
    "Use the identity matrix and know it's always square",
    "Recognize diagonal, symmetric and orthogonal matrices",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Why matrices are everywhere in ML",
      kicker: "Tables of numbers with superpowers",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "A **matrix** is a rectangular grid of numbers. In ML your **dataset** is a matrix (rows = examples, columns = features), a neural-network **layer** is a matrix of weights, and a **covariance** matrix summarizes how features vary together. Reading shapes fluently is the most practical linear-algebra skill there is: most bugs in ML code are shape bugs." },
        { type: "p", text: "The transpose, the identity and a few special shapes (symmetric, diagonal, orthogonal) show up constantly — recognizing them tells you what operations are allowed and cheap." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["1 · Python", "NumPy 2-D arrays and pandas DataFrames are matrices"], ["5 · Classical ML", "X of shape (n, d); the normal equation uses XᵀX"], ["6 · Deep learning", "layer weights W, batches of inputs, `nn.Linear` shapes"], ["7–8 · NLP/CV & LLMs", "images as matrices; attention score matrices"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Shape is `(rows, columns)`; first index picks a row.", "Transpose swaps the two: `(m, n) → (n, m)`; `(AB)ᵀ = BᵀAᵀ`.", "The identity `I` is square and changes nothing: `AI = A`.", "Symmetric `Aᵀ = A` (covariance, XᵀX); orthogonal `QᵀQ = I` (rotations)."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["Print `.shape` at every step when debugging; write expected shapes as comments.", "`X.T @ X` is `(d, d)` — small, even for millions of rows.", "PyTorch's `nn.Linear` stores weights as `(out, in)` and computes `x @ W.T`.", "`np.eye(n)` for the identity, `np.diag(v)` for a diagonal matrix.", "Only square matrices can have inverses or eigenvalues — check squareness first."] },
        { type: "callout", tone: "interview", text: "“A layer computes y = xW with x shaped (batch, in). What shape must W be for an output of (batch, out)?” → `(in, out)` — inner dimensions must match." },
      ],
    },
    {
      id: "shape",
      title: "Shape",
      kicker: "m rows × n columns",
      icon: GridFour,
      blocks: [
        { type: "code", code: `import numpy as np\n\nA = np.array([[1, 2, 3],\n              [4, 5, 6]])\nprint(A.shape)        # (2, 3): 2 rows, 3 columns\nprint(A[0, 2])        # row 0, column 2 → 3\nprint(A[:, 1])        # a column: [2 5]\nprint(A[1])           # a row:    [4 5 6]` },
        { type: "table", head: ["Object", "Usual shape", "Meaning"], rows: [["`X`", "`(n_samples, n_features)`", "one row per example"], ["`w`", "`(n_features,)`", "one weight per feature"], ["`y`", "`(n_samples,)`", "one target per example"], ["`W` (layer)", "`(in, out)` for `X @ W`", "PyTorch `nn.Linear` stores `(out, in)` and computes `x @ W.T`"]] },
        { type: "callout", tone: "tip", text: "Say your convention out loud. The math is the same in NumPy and PyTorch layouts; the storage isn't." },
      ],
    },
    {
      id: "transpose",
      title: "Transpose",
      kicker: "Rows become columns",
      icon: ArrowsClockwise,
      blocks: [
        { type: "code", code: `import numpy as np\n\nA = np.array([[1, 2, 3], [4, 5, 6]])\nB = np.array([[1, 0], [2, 1], [0, 3]])\nprint(A.T, A.T.shape)\nprint("(A @ B).T == B.T @ A.T:", np.array_equal((A @ B).T, B.T @ A.T))` },
        { type: "list", items: ["`(Aᵀ)ᵀ = A`", "`(A + B)ᵀ = Aᵀ + Bᵀ`", "`(AB)ᵀ = BᵀAᵀ` — **the order flips**"] },
        {
          type: "predict",
          id: "transpose-shape",
          code: `import numpy as np\nX = np.ones((100, 5))\nprint((X.T @ X).shape)`,
          options: ["(100, 100)", "(5, 5)", "(5, 100)", "Error"],
          answer: 1,
          explain: "`X.T` is (5, 100), `X` is (100, 5) → inner sizes 100 match → **(5, 5)**. This `d × d` matrix shows up in linear regression and covariance.",
        },
        { type: "callout", tone: "info", text: "A **symmetric** matrix equals its transpose. `XᵀX` and covariance matrices are symmetric — and symmetric matrices have perpendicular eigenvectors, which is why PCA axes are at right angles." },
      ],
    },
    {
      id: "identity",
      title: "Identity",
      kicker: "The do-nothing matrix",
      icon: Square,
      blocks: [
        { type: "code", code: `import numpy as np\n\nI = np.eye(3)\nA = np.arange(6).reshape(2, 3)\nprint(I)\nprint("A @ I3 == A:", np.array_equal(A @ I, A))\nprint("I2 @ A == A:", np.array_equal(np.eye(2) @ A, A))` },
        { type: "p", text: "`I` is square, with 1s on the diagonal. It's the transformation that changes nothing, and it defines an inverse: `A @ A⁻¹ = I`. A 2×3 matrix needs `I₃` on the right but `I₂` on the left." },
      ],
    },
    {
      id: "special",
      title: "Special shapes",
      kicker: "Notice them before you invert",
      icon: Shapes,
      blocks: [
        { type: "table", head: ["Name", "Clue", "Shows up in"], rows: [["Diagonal", "off-diagonal entries are 0", "scaling each axis; PCA in its own basis"], ["Symmetric", "`A.T == A`", "covariance, `XᵀX`"], ["Orthogonal", "square, `QᵀQ = I`", "rotations, PCA axes"], ["Rank-1", "an outer product `u vᵀ`", "a column times a row"]] },
        { type: "code", code: `import numpy as np\n\nX = np.random.default_rng(0).normal(size=(50, 3))\nC = np.cov(X, rowvar=False)                 # 3 × 3 covariance\nprint("symmetric:", np.allclose(C, C.T))\nprint("outer product rank:", np.linalg.matrix_rank(np.outer([1, 2, 3], [4, 5])))` },
        { type: "callout", tone: "interview", text: "“Someone tries to invert a 1000 × 12 feature matrix.” → It isn't square, so it has no inverse. Ordinary least squares inverts the **12 × 12** matrix `XᵀX` (or better, solves the system with `lstsq`)." },
      ],
    },
  ],

  exercises: [
    {
      id: "transpose_manual",
      title: "transpose",
      level: "Easy",
      prompt: "Write `transpose(M)` for a list of lists **without NumPy**, returning the transpose as a list of lists.",
      hint: "`[list(col) for col in zip(*M)]`",
      starter: `def transpose(M):\n    pass`,
      solution: `def transpose(M):\n    return [list(col) for col in zip(*M)]`,
      tests: [
        { call: "transpose([[1, 2, 3], [4, 5, 6]])", expected: "[[1, 4], [2, 5], [3, 6]]" },
        { call: "transpose([[7]])", expected: "[[7]]" },
      ],
    },
    {
      id: "is_symmetric",
      title: "is_symmetric",
      level: "Easy",
      prompt: "Write `is_symmetric(A)` returning `True` if `A` is square and equals its transpose.",
      hint: "Check `A.shape[0] == A.shape[1]` then `np.array_equal(A, A.T)` — return a Python `bool`.",
      starter: `import numpy as np\n\ndef is_symmetric(A):\n    pass`,
      solution: `import numpy as np\n\ndef is_symmetric(A):\n    A = np.asarray(A)\n    return bool(A.ndim == 2 and A.shape[0] == A.shape[1] and np.array_equal(A, A.T))`,
      tests: [
        { call: "is_symmetric([[2, 1], [1, 3]])", expected: "True" },
        { call: "is_symmetric([[2, 1], [0, 3]])", expected: "False" },
        { call: "is_symmetric([[1, 2, 3], [2, 1, 2]])", expected: "False", label: "not square" },
      ],
    },
    {
      id: "layer_shape",
      title: "weight_shape",
      level: "Medium",
      prompt: "A layer computes `y = x @ W` with `x` shaped `(batch, in_features)`. Write `weight_shape(x_shape, out_features)` returning the required shape of `W` as a tuple.",
      hint: "`x @ W` needs W's first dimension to equal x's last.",
      starter: `def weight_shape(x_shape, out_features):\n    pass`,
      solution: `def weight_shape(x_shape, out_features):\n    return (x_shape[-1], out_features)`,
      tests: [
        { call: "weight_shape((32, 10), 4)", expected: "(10, 4)" },
        { call: "weight_shape((1, 784), 128)", expected: "(784, 128)" },
      ],
    },
    {
      id: "gram",
      title: "gram_matrix",
      level: "Interview",
      prompt: "Write `gram_matrix(X)` returning `Xᵀ X` as a nested list (ints if `X` has ints). Then it's `d × d` for `X` of shape `(n, d)`.",
      hint: "`(np.asarray(X).T @ np.asarray(X)).tolist()`",
      starter: `import numpy as np\n\ndef gram_matrix(X):\n    pass`,
      solution: `import numpy as np\n\ndef gram_matrix(X):\n    X = np.asarray(X)\n    return (X.T @ X).tolist()`,
      tests: [
        { call: "gram_matrix([[1, 2], [3, 4], [5, 6]])", expected: "[[35, 44], [44, 56]]" },
        { call: "len(gram_matrix(np.ones((100, 3), dtype=int)))", expected: "3", label: "d × d, not n × n" },
      ],
    },
  ],

  flashcards: [
    { q: "What does shape (m, n) mean?", a: "m rows and n columns; the first index selects a row, the second a column." },
    { q: "What is (AB)ᵀ?", a: "BᵀAᵀ — reverse the order, then transpose each piece." },
    { q: "Is the identity matrix always square?", a: "Yes. An m × n matrix needs Iₙ on the right and Iₘ on the left." },
    { q: "Why can't you invert a 1000 × 12 data matrix?", a: "Only square (full-rank) matrices have inverses; least squares inverts the 12 × 12 XᵀX instead." },
    { q: "Name a symmetric matrix you meet in ML.", a: "Covariance matrices and XᵀX." },
  ],

  cheatsheet: `import numpy as np

A = np.array([[1, 2, 3], [4, 5, 6]])
print(A.shape, A.T.shape, A[0, 2])
B = np.array([[1, 0], [2, 1], [0, 3]])
print(np.array_equal((A @ B).T, B.T @ A.T))
print(np.eye(3) @ A.T)
X = np.random.default_rng(0).normal(size=(20, 3))
G = X.T @ X
print(G.shape, np.allclose(G, G.T))`,

  resources: [
    { group: "Video", label: "3Blue1Brown — Linear transformations and matrices", href: "https://www.youtube.com/watch?v=kYB8IZa5AuE" },
    { group: "Reading", label: "Mathematics for Machine Learning (free book), ch. 2", href: "https://mml-book.github.io/" },
    { group: "Official docs", label: "NumPy — linear algebra", href: "https://numpy.org/doc/stable/reference/routines.linalg.html" },
  ],
};

export default lesson;
