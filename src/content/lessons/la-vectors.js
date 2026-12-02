import { Lightbulb, ArrowUpRight, Compass, Plus, Ruler, Table } from "@phosphor-icons/react";

/**
 * Lesson: Vectors — what a vector is, addition and scaling, linear combinations, L2 magnitude, unit vectors, ML notation
 * Source: AMJ/classnotes/la-vectors.md · checklist AMJ/docs/02-math-and-statistics.md → "Linear Algebra — P0"
 */
const lesson = {
  id: "la-vectors",
  phaseId: "math-and-statistics",
  title: "Vectors, Magnitude & Unit Vectors",
  subtitle: "The objects every model computes with",
  minutes: 30,
  source: "AMJ/classnotes/la-vectors.md",
  why: ["feature vectors and embeddings", "weight vectors in every linear model", "cosine similarity", "regularization (weight length)"],
  outcomes: [
    "Treat a feature list as a vector and combine vectors linearly",
    "Compute the L2 magnitude by hand and with NumPy",
    "Normalize to a unit vector — and know when you can't",
    "Name rows vs columns of a data matrix precisely",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Why vectors are the language of ML",
      kicker: "The big picture before the details",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "A **vector** is an ordered list of numbers that you can add, scale and measure. That's exactly what ML works with: one customer's features, one word's embedding, one image's pixels, a model's weights — all vectors. Linear algebra is the toolkit for doing arithmetic on them, and every later topic builds on it." },
        { type: "p", text: "Think of a vector two ways at once: as a **point** in space (where this example sits) and as an **arrow** (a direction and a length). Similar things end up close together; a model's weights point in the direction that separates classes." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["2 · Math", "dot products, matrices, norms and PCA all start here"], ["5 · Classical ML", "each row of X is a feature vector; k-NN and k-means compare distances between them"], ["6 · Deep learning", "activations and gradients are vectors flowing through layers"], ["8 · LLMs", "embeddings: words, documents and images as vectors; similarity search"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["A vector = a list of numbers with a direction and a length.", "Length (L2 norm) = Pythagoras: square, sum, square root.", "Unit vector = divide by the length → direction only.", "Linear combination `a·u + b·w` = “weights times features, summed”."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["In NumPy a 1-D array is the usual vector; `x.shape == (d,)`.", "Normalize embeddings before comparing them, unless their length carries meaning.", "Distance between two points is the norm of their difference: `np.linalg.norm(a - b)`.", "Remember (3, 4) → length 5: a quick sanity check for any norm code.", "Name the axis out loud: a **row** of X is an example, a **column** is a feature."] },
        { type: "callout", tone: "interview", text: "“What's an embedding?” → A learned vector representation where similar items (words, users, products) are close together, so geometry — distances and dot products — captures meaning." },
      ],
    },
    {
      id: "what",
      title: "What a vector is",
      kicker: "An ordered list of numbers",
      icon: ArrowUpRight,
      blocks: [
        { type: "p", text: "A vector is an ordered list of numbers — order matters: `(3, 1)` isn't `(1, 3)`. Geometrically it's a **displacement**: a direction plus a length. In ML, a row of features (age, tenure, fee) is treated as a vector." },
        { type: "code", code: `import numpy as np\nimport matplotlib.pyplot as plt\n\nu, w = np.array([3.0, 1.0]), np.array([1.0, 2.0])\nfig, ax = plt.subplots(figsize=(4.5, 4.5))\nfor vec, color, label in [(u, "#6366f1", "u = (3, 1)"), (w, "#22c55e", "w = (1, 2)"), (u + w, "#ef4444", "u + w = (4, 3)")]:\n    ax.quiver(0, 0, *vec, angles="xy", scale_units="xy", scale=1, color=color, label=label)\nax.quiver(*u, *w, angles="xy", scale_units="xy", scale=1, color="#22c55e", alpha=0.35)   # tail of w on head of u\nax.set_xlim(-0.5, 5); ax.set_ylim(-0.5, 4); ax.set_aspect("equal"); ax.grid(alpha=0.3); ax.legend(loc="upper left")\nax.set_title("Addition: tail to head")` },
        { type: "callout", tone: "info", text: "A **scalar** is one number. Adding a scalar to a vector isn't a linear-algebra operation — NumPy broadcasting does it anyway (`v + 1` adds 1 to every entry)." },
      ],
    },
    {
      id: "combos",
      title: "Addition, scaling, linear combinations",
      kicker: "How models build things",
      icon: Plus,
      blocks: [
        { type: "code", code: `import numpy as np\n\nu, w = np.array([3.0, 1.0]), np.array([1.0, 2.0])\nprint("u + w   =", u + w)\nprint("2u      =", 2 * u, " (same direction, twice as long)")\nprint("-1 * u  =", -1 * u, " (flipped)")\nprint("0.5u + 2w =", 0.5 * u + 2 * w, " ← a linear combination")` },
        { type: "p", text: "A **linear combination** `a·u + b·w` is the pattern behind “weight times feature, summed”, the columns of a design matrix, and the basis of a space." },
      ],
    },
    {
      id: "magnitude",
      title: "L2 magnitude",
      kicker: "Square, sum, square root",
      icon: Ruler,
      blocks: [
        { type: "p", text: "The L2 norm is the straight-line length — Pythagoras in any number of dimensions: `||v|| = sqrt(v1² + v2² + … + vn²)`." },
        { type: "code", code: `import numpy as np\n\nv = np.array([3.0, 4.0])\nprint(np.linalg.norm(v))            # 5.0\nprint(np.sqrt(np.sum(v ** 2)))      # 5.0 — same thing by hand\nprint(v @ v, "= ||v||² (sum of squares, no root)")` },
        {
          type: "predict",
          id: "norm",
          code: `import numpy as np\nprint(np.linalg.norm([6.0, 8.0]))`,
          options: ["14.0", "10.0", "100.0", "48.0"],
          answer: 1,
          explain: "sqrt(36 + 64) = sqrt(100) = **10.0** — the (3, 4, 5) triangle scaled by 2.",
        },
        { type: "callout", tone: "tip", text: "`||v||²` (no root) is what ridge regression penalizes: it picks the same weights as `||v||` and is easier to differentiate." },
      ],
    },
    {
      id: "unit",
      title: "Unit vectors",
      kicker: "Same direction, length 1",
      icon: Compass,
      blocks: [
        { type: "code", code: `import numpy as np\n\nv = np.array([3.0, 4.0])\nu = v / np.linalg.norm(v)\nprint(u, np.linalg.norm(u))          # [0.6 0.8] 1.0\n\nzero = np.zeros(2)\nwith np.errstate(invalid="ignore"):\n    print(zero / np.linalg.norm(zero), "← the zero vector can't be normalized")` },
        { type: "list", items: ["**Cosine similarity** compares directions — normalizing removes the effect of one vector being longer.", "Projecting onto a unit vector is just a dot product (next lessons).", "The zero vector has no direction: dividing by its norm divides by zero."] },
        { type: "callout", tone: "interview", text: "“Embeddings have very different lengths but same direction should mean same meaning — what do you do?” → Normalize each to unit length (then dot product = cosine similarity). Guard against the zero vector." },
      ],
    },
    {
      id: "notation",
      title: "Notation in ML",
      kicker: "Name the axis",
      icon: Table,
      blocks: [
        { type: "table", head: ["Symbol", "Meaning"], rows: [["`x`", "one example's feature vector, length `d`"], ["`X`", "matrix whose **rows** are examples, shape `(n, d)`"], ["`w`", "weights, one per feature"], ["`y`", "targets, one per row of `X`"], ["`||w||`", "length of the weights — L2 unless stated"]] },
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Saying “the vector” without saying row (example) or column (feature).", "Normalizing the zero vector.", "Confusing `||v||` with `||v||²`.", "Adding a scalar and calling it vector addition."] },
      ],
    },
  ],

  exercises: [
    {
      id: "l2_norm",
      title: "l2_norm",
      level: "Easy",
      prompt: "Write `l2_norm(v)` computing the L2 magnitude **without** `np.linalg.norm`, returned as a float rounded to 4 decimals.",
      hint: "`sum(x * x for x in v) ** 0.5`",
      starter: `def l2_norm(v):\n    pass`,
      solution: `def l2_norm(v):\n    return round(float(sum(x * x for x in v) ** 0.5), 4)`,
      tests: [
        { call: "l2_norm([3, 4])", expected: "5.0" },
        { call: "l2_norm([1, 1, 1, 1])", expected: "2.0" },
        { call: "l2_norm([0, 0])", expected: "0.0" },
      ],
    },
    {
      id: "unit_vector",
      title: "unit_vector",
      level: "Easy",
      prompt: "Write `unit_vector(v)` returning `v / ||v||` as a list of floats rounded to 4 decimals. Raise `ValueError` for the zero vector.",
      hint: "Compute the norm; if it's 0, `raise ValueError(...)`.",
      starter: `import numpy as np\n\ndef unit_vector(v):\n    pass`,
      solution: `import numpy as np\n\ndef unit_vector(v):\n    v = np.asarray(v, dtype=float)\n    n = np.linalg.norm(v)\n    if n == 0:\n        raise ValueError("cannot normalize the zero vector")\n    return [round(float(x), 4) for x in v / n]`,
      tests: [
        { call: "unit_vector([3, 4])", expected: "[0.6, 0.8]" },
        { call: "unit_vector([0, -5])", expected: "[0.0, -1.0]" },
        { call: "__raises(unit_vector, [0, 0])", expected: "'ValueError'" },
      ],
    },
    {
      id: "lin_comb",
      title: "linear_combination",
      level: "Medium",
      prompt: "Write `linear_combination(vectors, weights)` returning `w1·v1 + w2·v2 + …` as a list of floats.",
      hint: "`np.sum([w * np.asarray(v, float) for v, w in zip(vectors, weights)], axis=0)` — or `np.array(weights) @ np.array(vectors)`.",
      starter: `import numpy as np\n\ndef linear_combination(vectors, weights):\n    pass`,
      solution: `import numpy as np\n\ndef linear_combination(vectors, weights):\n    return [float(x) for x in np.asarray(weights, float) @ np.asarray(vectors, float)]`,
      tests: [
        { call: "linear_combination([[3, 1], [1, 2]], [0.5, 2])", expected: "[3.5, 4.5]" },
        { call: "linear_combination([[1, 0, 0], [0, 1, 0], [0, 0, 1]], [7, 8, 9])", expected: "[7.0, 8.0, 9.0]" },
      ],
    },
    {
      id: "distance",
      title: "distance",
      level: "Interview",
      prompt: "Write `distance(a, b)` returning the Euclidean distance between two points (the L2 norm of `a - b`), rounded to 3 decimals.",
      hint: "`np.linalg.norm(np.asarray(a, float) - np.asarray(b, float))`",
      starter: `import numpy as np\n\ndef distance(a, b):\n    pass`,
      solution: `import numpy as np\n\ndef distance(a, b):\n    return round(float(np.linalg.norm(np.asarray(a, float) - np.asarray(b, float))), 3)`,
      tests: [
        { call: "distance([1, 2], [4, 6])", expected: "5.0" },
        { call: "distance([0, 0, 0], [1, 1, 1])", expected: "1.732" },
      ],
    },
  ],

  flashcards: [
    { q: "How do you compute the L2 norm?", a: "Square each entry, sum, take the square root — Euclidean length. (3, 4) has length 5." },
    { q: "What is a unit vector?", a: "A vector of length 1: v / ||v||. Same direction as v." },
    { q: "Why can't you normalize the zero vector?", a: "Its norm is 0, so v / ||v|| divides by zero; it has no direction." },
    { q: "What is a linear combination?", a: "A weighted sum of vectors a·u + b·w — the form of “weights times features, summed”." },
    { q: "Why can a large weight-vector norm signal overfitting?", a: "Large weights mean the model reacts strongly to small input changes, often fitting noise — which is why regularizers penalize ||w||." },
  ],

  cheatsheet: `import numpy as np

v = np.array([3.0, 4.0])
print("norm", np.linalg.norm(v), "| by hand", np.sqrt((v ** 2).sum()), "| squared", v @ v)
print("unit", v / np.linalg.norm(v))
u, w = np.array([3.0, 1.0]), np.array([1.0, 2.0])
print("u + w", u + w, "| 2u", 2 * u, "| 0.5u + 2w", 0.5 * u + 2 * w)
print("distance", np.linalg.norm(u - w))`,

  resources: [
    { group: "Video", label: "3Blue1Brown — Vectors, what even are they?", href: "https://www.youtube.com/watch?v=fNk_zzaMoSs" },
    { group: "Video", label: "3Blue1Brown — Essence of Linear Algebra (playlist)", href: "https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab" },
    { group: "Official docs", label: "numpy.linalg.norm", href: "https://numpy.org/doc/stable/reference/generated/numpy.linalg.norm.html" },
  ],
};

export default lesson;
