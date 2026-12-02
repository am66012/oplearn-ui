import { Lightbulb, ArrowsLeftRight, Columns, GridFour, Shapes, Swap } from "@phosphor-icons/react";

/**
 * Lesson: Matrix multiplication — shape rule, row·column entries, not commutative, Ax as a combination of columns,
 * matrices as linear transformations
 * Source: AMJ/classnotes/la-matrix-multiplication.md · checklist AMJ/docs/02-math-and-statistics.md → "Linear Algebra — P0"
 */
const GRID = `import numpy as np\nimport matplotlib.pyplot as plt\n\ndef show(ax, M, title):\n    for t in np.linspace(-2, 2, 9):\n        for line in (np.array([[t, -2], [t, 2]]), np.array([[-2, t], [2, t]])):\n            p = line @ M.T\n            ax.plot(p[:, 0], p[:, 1], color="#94a3b8", lw=0.6)\n    for v, c in [((1, 0), "#ef4444"), ((0, 1), "#22c55e")]:\n        img = M @ np.array(v, float)\n        ax.quiver(0, 0, *img, angles="xy", scale_units="xy", scale=1, color=c)\n    ax.set_xlim(-3, 3); ax.set_ylim(-3, 3); ax.set_aspect("equal"); ax.set_title(title, fontsize=9); ax.set_xticks([]); ax.set_yticks([])\n`;

const lesson = {
  id: "la-matrix-multiplication",
  phaseId: "math-and-statistics",
  title: "Matrix Multiplication & Linear Transformations",
  subtitle: "Shape rules, why AB ≠ BA, and what a matrix does to space",
  minutes: 40,
  source: "AMJ/classnotes/la-matrix-multiplication.md",
  why: ["batch predictions X @ w", "every neural-network layer", "reasoning about rank and inverses", "the “not commutative” interview question"],
  outcomes: [
    "Apply the shape rule `(m×n)(n×p) = (m×p)`",
    "Explain why matrix multiplication isn't commutative",
    "Read `Ax` as a combination of A's columns",
    "See a matrix as a transformation of the plane",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Matrices as machines that transform space",
      kicker: "Why one multiply runs a whole layer",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "**Matrix multiplication** combines many dot products at once: entry (i, j) of AB is row i of A dotted with column j of B. That's how a whole **batch** of examples passes through a layer in one operation (`X @ W`), and why GPUs — built for exactly this — made deep learning practical." },
        { type: "p", text: "Geometrically, a matrix is a **transformation**: it rotates, stretches, squashes or shears space. Multiplying matrices composes transformations, which is why order matters (AB ≠ BA)." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["2 · Math", "rank, inverses and eigenvectors are all about what a matrix does to space"], ["5 · Classical ML", "predictions for all rows: `X @ w`"], ["6 · Deep learning", "every linear layer, convolution (as a matrix op) and batch"], ["8 · LLMs", "attention: `softmax(QKᵀ/√d) V` is three matrix multiplies"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Shape rule: `(m×n)(n×p) = (m×p)` — inner sizes must match.", "Not commutative: AB and BA differ (or one doesn't exist).", "`Ax` = a linear combination of A's **columns**.", "A matrix's columns are where it sends the basis vectors."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["Use `@` in NumPy/PyTorch; `*` is element-wise.", "When a product fails, write both shapes side by side and find the mismatched inner pair.", "`(AB)C = A(BC)` — multiply in the order that keeps intermediates small.", "A linear layer `Wx + b` is affine: the bias shifts the origin.", "Batch dimension first: `(batch, features) @ (features, out)`."] },
        { type: "callout", tone: "interview", text: "“Why isn't matrix multiplication commutative?” → Each matrix is a transformation and AB means “apply B, then A”; rotating then shearing differs from shearing then rotating — and the shapes often don't even allow BA." },
      ],
    },
    {
      id: "shape-rule",
      title: "The shape rule",
      kicker: "Inner sizes must match",
      icon: GridFour,
      blocks: [
        { type: "code", code: `import numpy as np\n\nA = np.array([[1, 2], [3, 4]])\nB = np.array([[5, 6], [7, 8]])\nprint(A @ B)                      # [[19 22] [43 50]]\nprint("entry (0,0) = row 0 · col 0 =", A[0] @ B[:, 0])\n\nprint((np.ones((2, 3)) @ np.ones((3, 4))).shape)    # (2, 4)\ntry:\n    np.ones((3, 4)) @ np.ones((2, 3))\nexcept ValueError as e:\n    print("ValueError:", str(e)[:60])` },
        { type: "p", text: "Entry `(i, j)` of `AB` is the dot product of **row i of A** with **column j of B**. That's why the inner dimensions must match." },
      ],
    },
    {
      id: "commutative",
      title: "Not commutative",
      kicker: "Order matters",
      icon: Swap,
      blocks: [
        { type: "code", code: `import numpy as np\n\nA = np.array([[1, 1], [0, 1]])     # shear\nB = np.array([[1, 0], [1, 1]])     # another shear\nprint("A @ B =\\n", A @ B)\nprint("B @ A =\\n", B @ A)\nD1, D2 = np.diag([2, 3]), np.diag([5, 7])\nprint("diagonal matrices commute:", np.array_equal(D1 @ D2, D2 @ D1))` },
        { type: "list", items: ["**Associative:** `(AB)C = A(BC)`.", "**Distributive:** `A(B + C) = AB + AC`.", "**Transpose:** `(AB)ᵀ = BᵀAᵀ`.", "**Not commutative** in general — some pairs (diagonal matrices, anything with `I`) happen to commute; you can't rely on it."] },
        { type: "callout", tone: "interview", text: "“Why isn't matrix multiplication commutative?” → Each matrix is a transformation; `AB` means apply B, then A. “Shear then rotate” isn't “rotate then shear”. Often `BA` doesn't even have a valid shape." },
      ],
    },
    {
      id: "columns",
      title: "Ax is a mix of the columns",
      kicker: "The picture behind span and rank",
      icon: Columns,
      blocks: [
        { type: "code", code: `import numpy as np\n\nA = np.array([[1, 2], [3, 4]])\nx = np.array([10, 1])\nprint("A @ x                 =", A @ x)\nprint("10*col0 + 1*col1      =", 10 * A[:, 0] + 1 * A[:, 1])\nprint("row view: [row0·x, row1·x] =", [int(A[0] @ x), int(A[1] @ x)])` },
        { type: "p", text: "The output of `Ax` is a **linear combination of A's columns**, weighted by the entries of `x`. A batch of predictions `X @ w` is the same: each row of the result is one example dotted with `w`." },
        {
          type: "predict",
          id: "xw",
          prompt: "`X` has shape (100, 5) and `w` has shape (5,). Which is correct?",
          options: ["w @ X", "X @ w", "X * w", "X.T @ w"],
          answer: 1,
          explain: "`X @ w` → (100, 5) @ (5,) = **(100,)**, one prediction per row. `w @ X` would need X to have 5 rows.",
        },
      ],
    },
    {
      id: "transform",
      title: "Linear transformations",
      kicker: "Where the basis vectors land",
      icon: ArrowsLeftRight,
      blocks: [
        { type: "p", text: "A matrix sends every vector `x` to `Ax`. It's fully determined by where it sends `(1, 0)` and `(0, 1)` — those images **are its columns**. Grid lines stay straight, parallel and evenly spaced; the origin stays put." },
        { type: "code", code: `${GRID}\nfig, axes = plt.subplots(1, 4, figsize=(12, 3))\nfor ax, (M, title) in zip(axes, [(np.eye(2), "identity"), (np.array([[2, 0], [0, 2]]), "scale ×2"),\n                                   (np.array([[0, -1], [1, 0]]), "rotate 90°"), (np.array([[1, 0], [0, 0]]), "project onto x (squash)")]):\n    show(ax, np.array(M, float), title)\nfig.tight_layout()` },
        { type: "callout", tone: "info", text: "A neural “linear layer” `Wx + b` is technically **affine**: `W` is the linear part, the bias `b` is a translation (it moves the origin)." },
      ],
    },
    {
      id: "singular",
      title: "When space gets squashed",
      kicker: "A preview of rank",
      icon: Shapes,
      blocks: [
        { type: "code", code: `import numpy as np\n\nA = np.array([[1.0, 2.0], [2.0, 4.0]])     # second column = 2 × first\nprint("rank:", np.linalg.matrix_rank(A))\nx = np.array([2.0, -1.0])\nprint("A @ (2, -1) =", A @ x, " ← a nonzero input mapped to zero")` },
        { type: "p", text: "If the columns land on the same line, 2D is squashed into 1D: some nonzero `x` gives `Ax = 0`, and you can't undo the map — no inverse. That's the next lesson." },
        { type: "callout", tone: "warn", title: "Watch out for", items: ["`w @ X` instead of `X @ w`.", "Using `*` (element-wise) for matrix products.", "Assuming `AB = BA`.", "Calling `Wx + b` strictly linear."] },
      ],
    },
  ],

  exercises: [
    {
      id: "matmul",
      title: "matmul",
      level: "Easy",
      prompt: "Write `matmul(A, B)` for lists of lists **without NumPy**. Raise `ValueError` if the inner dimensions don't match.",
      hint: "`[[sum(a * b for a, b in zip(row, col)) for col in zip(*B)] for row in A]`",
      starter: `def matmul(A, B):\n    pass`,
      solution: `def matmul(A, B):\n    if len(A[0]) != len(B):\n        raise ValueError("inner dimensions must match")\n    return [[sum(a * b for a, b in zip(row, col)) for col in zip(*B)] for row in A]`,
      tests: [
        { call: "matmul([[1, 2], [3, 4]], [[5, 6], [7, 8]])", expected: "[[19, 22], [43, 50]]" },
        { call: "matmul([[1, 2, 3]], [[1], [1], [1]])", expected: "[[6]]" },
        { call: "__raises(matmul, [[1, 2]], [[1, 2]])", expected: "'ValueError'" },
      ],
    },
    {
      id: "result_shape",
      title: "product_shape",
      level: "Easy",
      prompt: "Write `product_shape(a_shape, b_shape)` returning the shape of `A @ B` as a tuple, or `None` if the product is undefined (2-D shapes only).",
      hint: "Compare `a_shape[1]` with `b_shape[0]`.",
      starter: `def product_shape(a_shape, b_shape):\n    pass`,
      solution: `def product_shape(a_shape, b_shape):\n    return (a_shape[0], b_shape[1]) if a_shape[1] == b_shape[0] else None`,
      tests: [
        { call: "product_shape((2, 3), (3, 4))", expected: "(2, 4)" },
        { call: "product_shape((3, 4), (2, 3))", expected: "None" },
      ],
    },
    {
      id: "commute",
      title: "commutes",
      level: "Medium",
      prompt: "Write `commutes(A, B)` returning `True` if both `A @ B` and `B @ A` are defined **and** equal.",
      hint: "Check both shapes are square and equal first, then `np.array_equal(A @ B, B @ A)`.",
      starter: `import numpy as np\n\ndef commutes(A, B):\n    pass`,
      solution: `import numpy as np\n\ndef commutes(A, B):\n    A, B = np.asarray(A), np.asarray(B)\n    if A.shape[1] != B.shape[0] or B.shape[1] != A.shape[0]:\n        return False\n    AB, BA = A @ B, B @ A\n    return bool(AB.shape == BA.shape and np.array_equal(AB, BA))`,
      tests: [
        { call: "commutes([[1, 1], [0, 1]], [[1, 0], [1, 1]])", expected: "False" },
        { call: "commutes([[2, 0], [0, 3]], [[5, 0], [0, 7]])", expected: "True" },
        { call: "commutes([[1, 2, 3]], [[1], [2], [3]])", expected: "False", label: "1×1 vs 3×3 results" },
      ],
    },
    {
      id: "basis_images",
      title: "matrix_from_images",
      level: "Interview",
      prompt: "A linear map sends `(1, 0)` to `e1_image` and `(0, 1)` to `e2_image`. Write `matrix_from_images(e1_image, e2_image)` returning the 2×2 matrix as a nested list, then use it: the map is fully determined by these columns.",
      hint: "The images are the **columns**: `np.column_stack([e1_image, e2_image]).tolist()`.",
      starter: `import numpy as np\n\ndef matrix_from_images(e1_image, e2_image):\n    pass`,
      solution: `import numpy as np\n\ndef matrix_from_images(e1_image, e2_image):\n    return np.column_stack([e1_image, e2_image]).tolist()`,
      tests: [
        { call: "matrix_from_images([0, 1], [-1, 0])", expected: "[[0, -1], [1, 0]]", label: "rotate 90°" },
        { call: "(np.array(matrix_from_images([2, 0], [1, 1])) @ np.array([1, 1])).tolist()", expected: "[3, 1]", label: "(1,1) → (2,0) + (1,1)" },
      ],
    },
  ],

  flashcards: [
    { q: "What is the shape rule for A @ B?", a: "(m × n) @ (n × p) = (m × p): inner sizes must match, outer sizes give the result." },
    { q: "Why is matrix multiplication not commutative?", a: "Each matrix is a transformation and AB applies B then A; different orders give different results (and BA may not even be defined)." },
    { q: "What is Ax in terms of A's columns?", a: "A linear combination of the columns, weighted by the entries of x." },
    { q: "What do a matrix's columns tell you about the transformation?", a: "They're the images of the basis vectors (1,0), (0,1), …, which determine the whole map." },
    { q: "Is Wx + b a linear map?", a: "Strictly it's affine: Wx is linear, the bias b translates (moves the origin)." },
  ],

  cheatsheet: `import numpy as np

A, B = np.array([[1, 2], [3, 4]]), np.array([[5, 6], [7, 8]])
print(A @ B, "\\n", B @ A)                     # different
x = np.array([10, 1])
print(A @ x, 10 * A[:, 0] + 1 * A[:, 1])     # column picture
R = np.array([[0, -1], [1, 0]])              # rotate 90°
print(R @ np.array([1, 0]), R @ np.array([0, 1]))
X, w = np.ones((100, 5)), np.arange(5)
print((X @ w).shape)`,

  resources: [
    { group: "Video", label: "3Blue1Brown — Matrix multiplication as composition", href: "https://www.youtube.com/watch?v=XkY2DOUCWMU" },
    { group: "Video", label: "3Blue1Brown — Linear transformations and matrices", href: "https://www.youtube.com/watch?v=kYB8IZa5AuE" },
    { group: "Reading", label: "Mathematics for Machine Learning (free book), ch. 2", href: "https://mml-book.github.io/" },
  ],
};

export default lesson;
