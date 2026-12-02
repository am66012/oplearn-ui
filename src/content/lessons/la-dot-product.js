import { Lightbulb, Angle, Brain, Compass, MagnifyingGlass, Plus } from "@phosphor-icons/react";

/**
 * Lesson: Dot product — definition, geometric meaning (angle), projection, cosine similarity, where it appears in models
 * Source: AMJ/classnotes/la-dot-product.md · checklist AMJ/docs/02-math-and-statistics.md → "Linear Algebra — P0"
 */
const lesson = {
  id: "la-dot-product",
  phaseId: "math-and-statistics",
  title: "The Dot Product",
  subtitle: "Sum of products — and an angle in disguise",
  minutes: 35,
  source: "AMJ/classnotes/la-dot-product.md",
  why: ["every linear prediction w·x + b", "attention scores in transformers", "embedding similarity search", "projections and least squares"],
  outcomes: [
    "Compute a dot product and know it's a **scalar**",
    "Read its sign as an angle: acute, perpendicular, obtuse",
    "Project one vector onto another",
    "Choose cosine similarity vs a raw dot product",
  ],

  sections: [
    {
      id: "big-picture",
      title: "The one operation behind most of ML",
      kicker: "Multiply, add — and measure alignment",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "The **dot product** multiplies two vectors entry by entry and adds the results into one number. That single number means two things: algebraically it's a **weighted sum** (a linear model's prediction `w·x`), geometrically it's **alignment** — `||a|| ||b|| cos θ`, large when vectors point the same way, zero when they're perpendicular." },
        { type: "p", text: "Every neuron, every linear model, every attention score and every similarity search is a dot product at heart." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["2 · Math", "projections, orthogonality and least squares"], ["5 · Classical ML", "linear and logistic regression predict with `w·x + b`"], ["6 · Deep learning", "each neuron is a dot product followed by a nonlinearity"], ["8 · LLMs", "attention = query·key scores; retrieval ranks by cosine similarity"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["`a·b = a₁b₁ + a₂b₂ + …` — the result is a **scalar**.", "Positive = same direction, zero = perpendicular, negative = opposite.", "Cosine similarity = dot product of the unit vectors (length removed).", "Projection of a onto a unit vector u = `(a·u) u`."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["In NumPy: `a @ b` or `np.dot(a, b)`; `a * b` is element-wise, not a dot product.", "Use cosine similarity when vector length is an artifact (document length, embedding norms).", "Attention divides by `√d` because dot products of random vectors grow with dimension.", "Batch many dot products as one matrix multiply: `X @ w` scores every row at once.", "Clip cosine values to [−1, 1] before `arccos` to avoid NaNs from rounding."] },
        { type: "callout", tone: "interview", text: "“What does the dot product represent geometrically?” → Length × length × cos(angle): how aligned two vectors are, scaled by their sizes. Zero means perpendicular." },
      ],
    },
    {
      id: "definition",
      title: "Definition",
      kicker: "Multiply pairwise, then add",
      icon: Plus,
      blocks: [
        { type: "code", code: `import numpy as np\n\na = np.array([1.0, 2.0, 3.0])\nb = np.array([4.0, 5.0, 6.0])\nprint("a @ b       =", a @ b, "   (4 + 10 + 18)")\nprint("np.dot(a,b) =", np.dot(a, b))\nprint("a * b       =", a * b, " ← element-wise: a vector, NOT the dot product")` },
        { type: "p", text: "Both vectors need the same length — one weight per feature. The result collapses the pair to **one number**." },
      ],
    },
    {
      id: "geometry",
      title: "Geometric meaning",
      kicker: "a·b = ||a|| ||b|| cos θ",
      icon: Angle,
      blocks: [
        { type: "table", head: ["Dot product", "Angle", "Meaning"], rows: [["positive", "< 90°", "roughly the same direction"], ["zero", "90°", "perpendicular — no shared direction"], ["negative", "> 90°", "pointing against each other"], ["`||a|| ||b||`", "0°", "parallel"]] },
        { type: "code", code: `import numpy as np\n\nx = np.array([1.0, 0.0])\nfor other in [(1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0)]:\n    o = np.array(other, dtype=float)\n    angle = np.degrees(np.arccos(x @ o / (np.linalg.norm(x) * np.linalg.norm(o))))\n    print(f"(1,0)·{other} = {x @ o:+.0f}   angle {angle:5.1f}°")` },
        {
          type: "predict",
          id: "sign",
          code: `import numpy as np\nprint(np.array([2, -1]) @ np.array([1, 2]))`,
          options: ["0 — perpendicular", "4", "-4", "[2, -2]"],
          answer: 0,
          explain: "2·1 + (−1)·2 = **0** — the vectors are perpendicular even though neither is on an axis.",
        },
      ],
    },
    {
      id: "projection",
      title: "Projection",
      kicker: "The shadow of a on b",
      icon: Compass,
      blocks: [
        { type: "p", text: "`proj_b(a) = (a·b / b·b) · b` — a **vector** along `b`. If `u` is a unit vector it simplifies to `(a·u) · u`, and the scalar `a·u` is “how far along u”." },
        { type: "code", code: `import numpy as np\nimport matplotlib.pyplot as plt\n\na, b = np.array([3.0, 2.0]), np.array([4.0, 1.0])\nproj = (a @ b) / (b @ b) * b\nresid = a - proj\nprint("projection", proj.round(3), "| residual", resid.round(3), "| residual · b =", round(resid @ b, 10))\n\nfig, ax = plt.subplots(figsize=(5, 3.5))\nfor v, c, l in [(a, "#6366f1", "a"), (b, "#94a3b8", "b"), (proj, "#22c55e", "proj of a on b")]:\n    ax.quiver(0, 0, *v, angles="xy", scale_units="xy", scale=1, color=c, label=l)\nax.plot([a[0], proj[0]], [a[1], proj[1]], "--", color="#ef4444", label="residual (⊥ b)")\nax.set_xlim(-0.3, 4.5); ax.set_ylim(-0.3, 2.6); ax.set_aspect("equal"); ax.legend(fontsize=8); ax.grid(alpha=0.3)` },
        { type: "callout", tone: "info", text: "The leftover `a − proj` is perpendicular to `b`. In least squares that leftover is the residual — the part of `y` the features can't explain." },
      ],
    },
    {
      id: "cosine",
      title: "Cosine similarity",
      kicker: "Direction only",
      icon: MagnifyingGlass,
      blocks: [
        { type: "code", code: `import numpy as np\n\nquery = np.array([1.0, 1.0, 0.0])            # counts of words "ml", "python", "cooking"\nshort_on_topic = np.array([2.0, 2.0, 0.0])\nlong_off_topic = np.array([3.0, 0.0, 20.0])\ncos = lambda a, b: a @ b / (np.linalg.norm(a) * np.linalg.norm(b))\nfor name, d in [("short, on-topic", short_on_topic), ("long, off-topic", long_off_topic)]:\n    print(f"{name:16} dot={query @ d:5.1f}   cosine={cos(query, d):.2f}")` },
        { type: "p", text: "Cosine similarity is the dot product of the two **unit** vectors, always in [−1, 1]. Use it when length is an artifact (long documents, embeddings of varying norm). Use the raw dot product when magnitude is real signal (`w·x` in a model)." },
      ],
    },
    {
      id: "models",
      title: "Where it shows up in models",
      kicker: "Everywhere",
      icon: Brain,
      blocks: [
        { type: "list", items: ["**Linear prediction:** `ŷ = w·x + b` — each feature votes `weight × value`, the dot product adds the votes.", "**A neuron:** the same, followed by a nonlinearity.", "**Attention:** query·key scores, divided by `sqrt(d)` so scores don't grow with dimension.", "**Retrieval:** cosine similarity between embeddings."] },
        { type: "callout", tone: "interview", text: "“What does the dot product represent geometrically?” → `||a|| ||b|| cos θ`: how long the vectors are times how aligned they are. Zero means perpendicular. Projecting onto a unit vector is just the dot product." },
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Calling element-wise `a * b` a dot product.", "Ranking by raw dot product when vector lengths vary.", "Projection is a vector; the dot product is a scalar.", "Mismatched lengths (no weight per feature)."] },
      ],
    },
  ],

  exercises: [
    {
      id: "dot",
      title: "dot",
      level: "Easy",
      prompt: "Write `dot(a, b)` **without NumPy**. Raise `ValueError` if the lengths differ.",
      hint: "`sum(x * y for x, y in zip(a, b))` after checking `len(a) == len(b)`.",
      starter: `def dot(a, b):\n    pass`,
      solution: `def dot(a, b):\n    if len(a) != len(b):\n        raise ValueError("vectors must have the same length")\n    return sum(x * y for x, y in zip(a, b))`,
      tests: [
        { call: "dot([1, 2, 3], [4, 5, 6])", expected: "32" },
        { call: "dot([2, -1], [1, 2])", expected: "0" },
        { call: "__raises(dot, [1, 2], [1])", expected: "'ValueError'" },
      ],
    },
    {
      id: "cosine_sim",
      title: "cosine_similarity",
      level: "Easy",
      prompt: "Write `cosine_similarity(a, b)` rounded to 3 decimals.",
      hint: "`a @ b / (norm(a) * norm(b))`",
      starter: `import numpy as np\n\ndef cosine_similarity(a, b):\n    pass`,
      solution: `import numpy as np\n\ndef cosine_similarity(a, b):\n    a, b = np.asarray(a, float), np.asarray(b, float)\n    return round(float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b))), 3)`,
      tests: [
        { call: "cosine_similarity([1, 0], [5, 0])", expected: "1.0", label: "length doesn't matter" },
        { call: "cosine_similarity([1, 0], [0, 3])", expected: "0.0" },
        { call: "cosine_similarity([1, 1], [-1, -1])", expected: "-1.0" },
      ],
    },
    {
      id: "project",
      title: "project",
      level: "Medium",
      prompt: "Write `project(a, b)` returning the projection of `a` onto `b` as a list of floats rounded to 3 decimals.",
      hint: "`(a @ b) / (b @ b) * b`",
      starter: `import numpy as np\n\ndef project(a, b):\n    pass`,
      solution: `import numpy as np\n\ndef project(a, b):\n    a, b = np.asarray(a, float), np.asarray(b, float)\n    return [round(float(x), 3) for x in (a @ b) / (b @ b) * b]`,
      tests: [
        { call: "project([3, 1], [1, 0])", expected: "[3.0, 0.0]" },
        { call: "project([3, 2], [4, 1])", expected: "[3.294, 0.824]" },
      ],
    },
    {
      id: "angle",
      title: "angle_deg",
      level: "Interview",
      prompt: "Write `angle_deg(a, b)` returning the angle between two vectors in degrees, rounded to 1 decimal. Clip the cosine to [−1, 1] before `arccos` to avoid floating-point errors.",
      hint: "`np.degrees(np.arccos(np.clip(cos, -1, 1)))`",
      starter: `import numpy as np\n\ndef angle_deg(a, b):\n    pass`,
      solution: `import numpy as np\n\ndef angle_deg(a, b):\n    a, b = np.asarray(a, float), np.asarray(b, float)\n    c = a @ b / (np.linalg.norm(a) * np.linalg.norm(b))\n    return round(float(np.degrees(np.arccos(np.clip(c, -1.0, 1.0)))), 1)`,
      tests: [
        { call: "angle_deg([1, 0], [1, 1])", expected: "45.0" },
        { call: "angle_deg([1, 0], [-1, 0])", expected: "180.0" },
        { call: "angle_deg([0.1, 0.2], [0.2, 0.4])", expected: "0.0", label: "parallel, despite rounding error" },
      ],
    },
  ],

  flashcards: [
    { q: "What does the dot product represent geometrically?", a: "||a|| ||b|| cos θ — length times length times alignment. Positive: acute angle; zero: perpendicular; negative: obtuse." },
    { q: "Dot product vs element-wise product?", a: "The dot product sums the pairwise products into one scalar; element-wise returns a vector." },
    { q: "Formula for projecting a onto b?", a: "(a·b / b·b) · b — a vector along b; with a unit vector u it's (a·u)·u." },
    { q: "When use cosine similarity instead of the dot product?", a: "When vector length is an artifact (document length, embedding norms) and only direction should matter." },
    { q: "Why does attention divide by sqrt(d)?", a: "Dot products of random vectors grow with dimension; scaling keeps scores in a range where softmax isn't saturated." },
  ],

  cheatsheet: `import numpy as np

a, b = np.array([3.0, 2.0]), np.array([4.0, 1.0])
dot = a @ b
cos = dot / (np.linalg.norm(a) * np.linalg.norm(b))
proj = dot / (b @ b) * b
print(f"dot {dot}  cos {cos:.3f}  angle {np.degrees(np.arccos(cos)):.1f}°")
print("projection", proj.round(3), "residual·b", round((a - proj) @ b, 10))`,

  resources: [
    { group: "Video", label: "3Blue1Brown — Dot products and duality", href: "https://www.youtube.com/watch?v=LyGKycYT2v0" },
    { group: "Reading", label: "Mathematics for Machine Learning (free book), ch. 3", href: "https://mml-book.github.io/" },
    { group: "Official docs", label: "numpy.dot / matmul", href: "https://numpy.org/doc/stable/reference/generated/numpy.matmul.html" },
  ],
};

export default lesson;
