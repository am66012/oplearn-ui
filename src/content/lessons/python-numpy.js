import { Lightbulb, Copy, Crosshair, Cube, DiceFive, GridFour, Lightning, MathOperations, Ruler, Table, Warning } from "@phosphor-icons/react";

/**
 * Lesson: NumPy — arrays, shape/dtype, indexing, broadcasting, vectorization, axis, linalg, random
 * Source checklist: AMJ/docs/01-python-for-ml.md → "NumPy — P0"
 */

// test helper: checks the result AND that it ran under `limit` seconds (see python-time-complexity.js)
const timed = (call, limit) =>
  `(lambda __t0: (${call}, __import__('time').perf_counter() - __t0 < ${limit}))(__import__('time').perf_counter())`;

const lesson = {
  id: "numpy",
  phaseId: "python-for-ml",
  title: "NumPy",
  subtitle: "arrays, broadcasting, vectorization, and the axis parameter",
  minutes: 45,
  source: "AMJ/docs/01-python-for-ml.md",
  why: ["every ML library is built on it", "feature matrices and tensors", "fast math without loops", "PyTorch tensors feel the same"],
  outcomes: [
    "Create arrays and reason about `shape`, `dtype`, `reshape`",
    "Index with slices, boolean masks, and integer arrays",
    "Predict broadcasting results — and errors",
    "Replace Python loops with vectorized code, and use `axis` correctly",
  ],

  sections: [
    {
      id: "big-picture",
      title: "What NumPy is and why ML runs on it",
      kicker: "The big picture before the details",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "**NumPy** is Python's library for fast arrays of numbers. A NumPy array is one block of same-typed numbers stored side by side in memory, and its operations run in compiled C instead of Python loops — typically 10–100× faster. pandas, scikit-learn, PyTorch and TensorFlow are all built on this idea, so NumPy is the shared language of numerical Python." },
        { type: "p", text: "In ML, **everything becomes an array**: a dataset is a matrix `X` (one row per example, one column per feature), an image is a `(height, width, channels)` array, a batch of sentences becomes `(batch, tokens, embedding)`, and model weights are matrices. If you can read shapes and think in whole-array operations, the rest of the path gets much easier." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["1 · pandas", "every DataFrame column is a NumPy array; `.to_numpy()` hands data to models"], ["2 · Math", "vectors, dot products, matrix multiplication, PCA with `np.linalg`"], ["5 · Classical ML", "scikit-learn takes and returns arrays; you'll code logistic regression from scratch in NumPy"], ["6 · Deep learning", "PyTorch tensors copy NumPy's API: shapes, broadcasting, `axis`, slicing"], ["7–8 · NLP/CV & LLMs", "image arrays, embedding matrices, cosine similarity"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Think in **whole arrays**, not elements: write `a * 2`, not a loop.", "Always know the **shape** — print `a.shape` before and after each step.", "`axis=0` collapses rows (one result per column); `axis=1` collapses columns (one result per row).", "**Broadcasting**: compare shapes from the right; sizes must match or be 1.", "**Boolean masks** filter: `a[a > 0]`."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["Use `np.random.default_rng(seed)` for reproducible randomness (not the legacy `np.random.seed`).", "`@` is matrix multiplication; `*` is element-wise.", "Slices are **views** — changing them changes the original. Use `.copy()` when you need independence.", "Use `keepdims=True` to broadcast a reduction back: `x - x.mean(axis=1, keepdims=True)`.", "Reach for `np.where`, `np.clip`, `np.sum(..., axis=)` before writing a Python `for` loop over rows."] },
        { type: "callout", tone: "interview", text: "“Why is NumPy faster than Python lists?” → One contiguous block of a single dtype, operations implemented in C with no per-element Python overhead (vectorization), and optimized BLAS routines for linear algebra." },
      ],
    },
    {
      id: "arrays",
      title: "Creating arrays",
      kicker: "ndarray: one type, any number of dimensions",
      icon: Cube,
      blocks: [
        { type: "p", text: "A NumPy array is a grid of values that all share **one dtype**, stored in one contiguous block of memory. That's what makes it fast. (The first run installs NumPy in your browser — a few seconds, once.)" },
        { type: "code", code: `import numpy as np\n\nprint(np.array([1, 2, 3]))\nprint(np.zeros((2, 3)))\nprint(np.ones(3, dtype=int))\nprint(np.arange(0, 10, 2))          # like range, but an array\nprint(np.linspace(0, 1, 5))         # 5 evenly spaced points, ends included\nprint(np.eye(3))                    # identity matrix` },
        {
          type: "compare",
          title: "List vs array",
          bad: { label: "A list: + concatenates", code: `a = [1, 2, 3]\nprint(a + a)\nprint(a * 2)` },
          good: { label: "An array: + adds element-wise", code: `import numpy as np\n\na = np.array([1, 2, 3])\nprint(a + a)\nprint(a * 2)` },
        },
      ],
    },
    {
      id: "shape",
      title: "shape, dtype, reshape",
      kicker: "The three things to always check",
      icon: Ruler,
      blocks: [
        { type: "code", code: `import numpy as np\n\na = np.arange(12)\nprint(a.shape, a.ndim, a.dtype, a.size)\n\nm = a.reshape(3, 4)          # same data, new shape\nprint(m)\nprint(m.shape)\nprint(m.T.shape)             # transpose\nprint(a.reshape(2, -1).shape)   # -1 = "work it out"\n\nprint(np.array([1, 2, 3.5]).dtype)   # one float makes the whole array float\nprint(np.array([1, 2, 3]).astype(np.float32).dtype)` },
        { type: "callout", tone: "tip", text: "Most NumPy (and PyTorch) bugs are shape bugs. When something looks wrong, print `.shape` and `.dtype` first." },
        {
          type: "predict",
          id: "np-reshape",
          code: `import numpy as np\nprint(np.arange(6).reshape(2, 3).T.shape)`,
          options: ["(2, 3)", "(3, 2)", "(6,)", "(6, 1)"],
          answer: 1,
          explain: "`reshape(2, 3)` gives 2 rows × 3 columns; `.T` swaps the axes → `(3, 2)`.",
        },
      ],
    },
    {
      id: "indexing",
      title: "Indexing",
      kicker: "Slices, masks, and fancy indexing",
      icon: Crosshair,
      blocks: [
        { type: "code", code: `import numpy as np\n\nm = np.arange(12).reshape(3, 4)\nprint(m)\nprint(m[1, 2])          # row 1, column 2\nprint(m[0])             # first row\nprint(m[:, 1])          # second column\nprint(m[1:, ::2])       # rows 1.., every other column` },
        { type: "p", text: "A **boolean mask** keeps the elements where the condition is True — this is how you filter data without a loop:" },
        { type: "code", code: `import numpy as np\n\nscores = np.array([55, 91, 73, 40, 88])\nmask = scores >= 70\nprint(mask)\nprint(scores[mask])\nprint(scores[(scores > 50) & (scores < 90)])   # & and |, with parentheses\n\nscores[scores < 50] = 50                        # assign through a mask\nprint(scores)\n\nprint(scores[[0, 2, 4]])                        # fancy indexing: pick positions` },
        { type: "callout", tone: "warn", text: "Combine conditions with `&`, `|`, `~` — **not** `and` / `or` / `not` — and wrap each condition in parentheses." },
      ],
    },
    {
      id: "views",
      title: "Views vs copies",
      kicker: "The interview gotcha",
      icon: Copy,
      blocks: [
        { type: "p", text: "Basic slicing returns a **view** — a window onto the same memory. Changing the view changes the original. Masks and fancy indexing return **copies**:" },
        {
          type: "compare",
          bad: { label: "Slice → view (original changes!)", code: `import numpy as np\n\na = np.arange(5)\nfirst_three = a[:3]\nfirst_three[0] = 99\nprint(a)` },
          good: { label: ".copy() when you need independence", code: `import numpy as np\n\na = np.arange(5)\nfirst_three = a[:3].copy()\nfirst_three[0] = 99\nprint(a)` },
          note: "Views make slicing cheap (no copying), which matters for big arrays — just know when you have one. Lists behave the opposite way: a list slice is a copy.",
        },
      ],
    },
    {
      id: "broadcasting",
      title: "Broadcasting",
      kicker: "Operating on different shapes",
      icon: GridFour,
      blocks: [
        { type: "p", text: "Broadcasting lets arrays of different shapes combine without copying data. Align shapes from the **right**; each pair of dimensions must be **equal or 1**:" },
        { type: "widget", name: "broadcast-lab" },
        { type: "code", code: `import numpy as np\n\nX = np.array([[1.0, 200.0], [2.0, 300.0], [3.0, 400.0]])   # 3 samples × 2 features\nmean = X.mean(axis=0)                                       # shape (2,)\nstd = X.std(axis=0)\nX_scaled = (X - mean) / std                                 # (3,2) with (2,) → each column scaled\nprint(X_scaled.round(3))\nprint(X_scaled.mean(axis=0).round(6), X_scaled.std(axis=0))` },
        { type: "callout", tone: "interview", text: "“Broadcasting aligns shapes from the right; dimensions match if they're equal or one of them is 1. That's how `X - X.mean(axis=0)` standardizes every column at once.”" },
      ],
    },
    {
      id: "vectorization",
      title: "Vectorization",
      kicker: "Why NumPy is fast",
      icon: Lightning,
      blocks: [
        { type: "p", text: "A vectorized expression runs in compiled C over the whole array; a Python loop interprets every element one at a time. Race them:" },
        {
          type: "compare",
          bad: { label: "Python loop", code: `import time, math\n\nxs = [i / 1000 for i in range(200_000)]\nt = time.perf_counter()\nout = [1 / (1 + math.exp(-x)) for x in xs]\nprint(f"loop: {(time.perf_counter() - t) * 1000:.0f} ms")` },
          good: { label: "Vectorized", code: `import time\nimport numpy as np\n\nxs = np.arange(200_000) / 1000\nt = time.perf_counter()\nout = 1 / (1 + np.exp(-xs))\nprint(f"numpy: {(time.perf_counter() - t) * 1000:.1f} ms")` },
        },
        { type: "callout", tone: "interview", text: "“Vectorized ops run in optimized C on contiguous memory with one dtype, so they avoid Python's per-element overhead.”" },
      ],
    },
    {
      id: "axis",
      title: "Aggregations & axis",
      kicker: "sum, mean, std, max along a dimension",
      icon: Table,
      blocks: [
        { type: "widget", name: "axis-lab" },
        { type: "code", code: `import numpy as np\n\nm = np.array([[3, 7, 1, 5], [8, 2, 6, 4], [9, 0, 2, 7]])\nprint(m.sum(), m.sum(axis=0), m.sum(axis=1))\nprint(m.mean(axis=1).round(2))\nprint(m.max(axis=0), m.argmax(axis=1))\nprint(m.sum(axis=1, keepdims=True).shape)   # keep the collapsed axis as size 1` },
        {
          type: "predict",
          id: "np-axis",
          code: `import numpy as np\nm = np.ones((4, 3))\nprint(m.sum(axis=0).shape)`,
          options: ["(4,)", "(3,)", "(4, 3)", "()"],
          answer: 1,
          explain: "`axis=0` collapses the first dimension (the 4 rows), leaving one value per column → `(3,)`.",
        },
      ],
    },
    {
      id: "linalg",
      title: "Linear algebra",
      kicker: "dot, @, norm, inv",
      icon: MathOperations,
      blocks: [
        { type: "code", code: `import numpy as np\n\nA = np.array([[1, 2], [3, 4]])\nB = np.array([[5, 6], [7, 8]])\nprint(A * B)               # element-wise\nprint(A @ B)               # matrix product (same as np.dot(A, B))\n\nv = np.array([3, 4])\nprint(np.linalg.norm(v))   # length: sqrt(3² + 4²)\nprint(np.linalg.inv(A) @ A)   # ≈ identity (floating-point noise)\n\nX = np.random.default_rng(0).normal(size=(5, 3))\nw = np.array([0.5, -1.0, 2.0])\nprint((X @ w).shape)       # 5 predictions from a linear model` },
        { type: "callout", tone: "warn", text: "`*` is element-wise; `@` is matrix multiplication. Mixing them up is a classic bug — check shapes: `(m, n) @ (n, p) → (m, p)`." },
      ],
    },
    {
      id: "random",
      title: "Random numbers",
      kicker: "Reproducibility",
      icon: DiceFive,
      blocks: [
        { type: "code", code: `import numpy as np\n\nrng = np.random.default_rng(seed=42)       # the modern way\nprint(rng.normal(size=3).round(3))\nprint(rng.integers(0, 10, size=5))\nprint(rng.choice(["a", "b", "c"], size=4))\n\nrng = np.random.default_rng(seed=42)       # same seed → same numbers\nprint(rng.normal(size=3).round(3))\n\nnp.random.seed(0)                          # legacy global API — you'll still see it\nprint(np.random.randn(2).round(3))` },
        { type: "callout", tone: "tip", text: "Seed your generators so experiments are reproducible — splits, initial weights and augmentations all depend on randomness." },
      ],
    },
    {
      id: "pitfalls",
      title: "Common pitfalls",
      kicker: "Spot the bug",
      icon: Warning,
      blocks: [
        {
          type: "compare",
          title: "Truth value of an array",
          bad: { label: "ValueError: ambiguous", code: `import numpy as np\n\na = np.array([1, 2, 3])\nif a > 2:\n    print("big")` },
          good: { label: "Say what you mean", code: `import numpy as np\n\na = np.array([1, 2, 3])\nprint((a > 2).any(), (a > 2).all())` },
        },
        { type: "callout", tone: "warn", title: "Also watch out for", items: ["Slices are views — modify them and you modify the original.", "`*` vs `@`.", "Integer dtypes can overflow silently: `np.array([200], dtype=np.uint8) + 100` wraps around.", "`axis=0` collapses rows (per-column result), `axis=1` collapses columns (per-row result)."] },
      ],
    },
  ],

  exercises: [
    {
      id: "make_grid",
      title: "make_grid",
      level: "Easy",
      prompt: "Write `make_grid(n)` returning an `n × n` array holding `0 … n²−1` in row order.",
      hint: "`np.arange(n * n).reshape(n, n)`",
      starter: `import numpy as np\n\ndef make_grid(n):\n    pass`,
      solution: `import numpy as np\n\ndef make_grid(n):\n    return np.arange(n * n).reshape(n, n)`,
      tests: [
        { call: "make_grid(3).tolist()", expected: "[[0, 1, 2], [3, 4, 5], [6, 7, 8]]" },
        { call: "make_grid(4).shape", expected: "(4, 4)" },
      ],
    },
    {
      id: "clip_negatives",
      title: "clip_negatives",
      level: "Easy",
      prompt: "Write `clip_negatives(a)` returning a **new** array where negative values become 0 — no loops, and don't modify `a`.",
      hint: "`np.where(a < 0, 0, a)` or `np.maximum(a, 0)`.",
      starter: `import numpy as np\n\ndef clip_negatives(a):\n    pass`,
      solution: `import numpy as np\n\ndef clip_negatives(a):\n    return np.where(a < 0, 0, a)`,
      tests: [
        { call: "clip_negatives(np.array([-2, 3, -1, 4])).tolist()", expected: "[0, 3, 0, 4]" },
        { call: "(lambda a: (clip_negatives(a), a.tolist())[1])(np.array([-1, 5]))", expected: "[-1, 5]", label: "input is left unchanged" },
      ],
    },
    {
      id: "row_means",
      title: "row_means",
      level: "Easy",
      prompt: "Write `row_means(m)` returning the mean of each **row** of a 2-D array.",
      hint: "Collapse the columns: `axis=1`.",
      starter: `import numpy as np\n\ndef row_means(m):\n    pass`,
      solution: `import numpy as np\n\ndef row_means(m):\n    return m.mean(axis=1)`,
      tests: [
        { call: "row_means(np.array([[1, 2, 3], [4, 5, 6]])).tolist()", expected: "[2.0, 5.0]" },
        { call: "row_means(np.ones((5, 2))).shape", expected: "(5,)" },
      ],
    },
    {
      id: "standardize",
      title: "standardize",
      level: "Medium",
      prompt: "Write `standardize(X)` that scales **each column** of a 2-D array to mean 0 and standard deviation 1, using broadcasting.",
      hint: "`(X - X.mean(axis=0)) / X.std(axis=0)`",
      starter: `import numpy as np\n\ndef standardize(X):\n    pass`,
      solution: `import numpy as np\n\ndef standardize(X):\n    return (X - X.mean(axis=0)) / X.std(axis=0)`,
      tests: [
        { call: "standardize(np.array([[1.0, 10.0], [3.0, 30.0]])).tolist()", expected: "[[-1.0, -1.0], [1.0, 1.0]]" },
        { call: "bool(np.allclose(standardize(np.random.default_rng(0).normal(5, 3, (50, 4))).mean(axis=0), 0))", expected: "True", label: "every column has mean ≈ 0" },
      ],
    },
    {
      id: "euclidean",
      title: "euclidean",
      level: "Medium",
      prompt: "Write `euclidean(a, b)` returning the Euclidean distance between two vectors as a Python `float`.",
      hint: "`float(np.linalg.norm(a - b))`",
      starter: `import numpy as np\n\ndef euclidean(a, b):\n    pass`,
      solution: `import numpy as np\n\ndef euclidean(a, b):\n    return float(np.linalg.norm(np.asarray(a) - np.asarray(b)))`,
      tests: [
        { call: "euclidean(np.array([0, 0]), np.array([3, 4]))", expected: "5.0" },
        { call: "round(euclidean([1, 2, 3], [4, 6, 3]), 3)", expected: "5.0", label: "works with lists too" },
      ],
    },
    {
      id: "sigmoid",
      title: "sigmoid (vectorize it)",
      level: "Interview",
      prompt: "This loop-based sigmoid is too slow. Rewrite `sigmoid(x)` to work on a whole NumPy array at once. The last test times it on 500,000 values.",
      hint: "`1 / (1 + np.exp(-x))` works element-wise on arrays.",
      starter: `import math\nimport numpy as np\n\ndef sigmoid(x):\n    return np.array([1 / (1 + math.exp(-v)) for v in x])`,
      solution: `import numpy as np\n\ndef sigmoid(x):\n    return 1 / (1 + np.exp(-x))`,
      tests: [
        { call: "sigmoid(np.array([0.0])).tolist()", expected: "[0.5]" },
        { call: "[round(v, 4) for v in sigmoid(np.array([-2.0, 2.0])).tolist()]", expected: "[0.1192, 0.8808]" },
        { call: timed("sigmoid(np.zeros(500_000)).shape", 0.15), expected: "((500000,), True)", label: "500,000 values in under 0.15 s" },
      ],
    },
    {
      id: "top_k",
      title: "top_k",
      level: "Interview",
      prompt: "Write `top_k(scores, k)` returning the **indices** of the `k` largest scores, largest first, as a list.",
      hint: "`np.argsort(scores)[::-1][:k]` — argsort sorts ascending and returns positions.",
      starter: `import numpy as np\n\ndef top_k(scores, k):\n    pass`,
      solution: `import numpy as np\n\ndef top_k(scores, k):\n    return np.argsort(scores)[::-1][:k].tolist()`,
      tests: [
        { call: "top_k(np.array([0.1, 0.9, 0.4, 0.7]), 2)", expected: "[1, 3]" },
        { call: "top_k(np.array([5, 1, 3]), 3)", expected: "[0, 2, 1]" },
      ],
    },
  ],

  flashcards: [
    { q: "Why are NumPy operations faster than Python loops?", a: "They run in compiled C over contiguous memory with a single dtype, avoiding Python's per-element interpretation overhead." },
    { q: "Explain broadcasting.", a: "Shapes are aligned from the right; each pair of dimensions must be equal or 1, and size-1 dimensions are stretched virtually — no data is copied." },
    { q: "What does `axis=0` mean in `X.mean(axis=0)`?", a: "Collapse axis 0 (the rows), giving one value per column — e.g. per-feature means." },
    { q: "View vs copy?", a: "Basic slicing returns a view sharing memory with the original; boolean/fancy indexing and `.copy()` return copies." },
    { q: "`*` vs `@`?", a: "`*` multiplies element-wise; `@` is matrix multiplication (`(m, n) @ (n, p) → (m, p)`)." },
    { q: "How do you make random results reproducible?", a: "Create a seeded generator: `rng = np.random.default_rng(42)`, and draw everything from it." },
  ],

  cheatsheet: `import numpy as np

a = np.arange(12).reshape(3, 4)
print(a.shape, a.dtype)
print(a[1, 2], a[:, 1], a[a > 5])        # index, column, mask
print(a.sum(axis=0), a.mean(axis=1))      # per column, per row
print(a - a.mean(axis=0))                 # broadcasting
print(a @ a.T)                            # matrix product
rng = np.random.default_rng(42)
print(rng.normal(size=3).round(2))`,

  resources: [
    { group: "Official docs", label: "NumPy quickstart", href: "https://numpy.org/doc/stable/user/quickstart.html" },
    { group: "Official docs", label: "Broadcasting", href: "https://numpy.org/doc/stable/user/basics.broadcasting.html" },
    { group: "Official docs", label: "Copies and views", href: "https://numpy.org/doc/stable/user/basics.copies.html" },
  ],
};

export default lesson;
