import { Lightbulb, ChartScatter, Scales, Table, Waves } from "@phosphor-icons/react";

/**
 * Lesson: Convex vs non-convex loss surfaces — convex sets and functions (below the chord), why convexity helps,
 * which ML losses are convex in their parameters, the trade-off for deep nets
 * Source: AMJ/classnotes/calc-convexity.md · checklist AMJ/docs/02-math-and-statistics.md → "Calculus — P0"
 */
const lesson = {
  id: "calc-convexity",
  phaseId: "math-and-statistics",
  title: "Convex vs Non-Convex Losses",
  subtitle: "One bowl, or many valleys",
  minutes: 30,
  source: "AMJ/classnotes/calc-convexity.md",
  why: ["why linear and logistic regression train reliably", "why deep nets need tricks", "choosing models", "“logistic regression is convex, so why neural nets?”"],
  outcomes: [
    "Define a convex function with the chord inequality",
    "State what convexity guarantees for gradient descent",
    "Name which common ML losses are convex in their parameters",
    "Explain the trade-off between guarantees and expressiveness",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Convexity: when optimization is guaranteed",
      kicker: "One bowl vs many valleys",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "A **convex** loss is a single bowl: every local minimum is the global minimum, so gradient descent (with a sensible step) always finds the best answer. Linear regression, logistic regression, ridge and lasso all have convex losses — that's why they train reliably and give the same answer every run." },
        { type: "p", text: "Neural networks are **non-convex**: many valleys and saddles, no guarantee of the best answer. We accept that trade for their far greater expressive power, and judge the result on validation data instead." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["5 · Classical ML", "why linear/logistic models are stable and reproducible"], ["6 · Deep learning", "why initialization, seeds and optimizers matter"], ["Model choice", "start with a convex baseline before reaching for deep models"], ["Interviews", "“logistic regression is convex — why use neural nets?”"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Convex = the function lies below every chord (a bowl).", "Convex ⇒ any local minimum is global; ∇L = 0 means optimal.", "Linear models with standard losses are convex in their weights.", "Deep nets are non-convex — guarantees traded for expressiveness."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["Always train a convex baseline (logistic/linear regression) first — it's your sanity check.", "If a convex model's loss won't decrease, suspect a bug or bad scaling, not a “bad basin”.", "Cross-entropy is convex in the logits, but not in a deep network's weights.", "Lasso is convex but not differentiable at 0 — solvers use coordinate descent.", "For non-convex models, report variability across seeds."] },
        { type: "callout", tone: "interview", text: "“Logistic regression is convex, so why use neural nets?” → Convexity guarantees the best *linear* model, but many problems need non-linear features; neural nets learn them, trading the global-optimum guarantee for expressiveness, judged on validation data." },
      ],
    },
    {
      id: "definition",
      title: "Convex functions",
      kicker: "Below the chord",
      icon: Waves,
      blocks: [
        { type: "p", text: "`f` is convex if for any `u`, `v` and `t ∈ [0, 1]`: `f(t·u + (1−t)·v) ≤ t·f(u) + (1−t)·f(v)` — the function lies **below the straight line** (chord) between any two of its points. Bowls like `x²` are convex; `sin(x)` is not. (A set is convex if the segment between any two of its points stays inside it.)" },
        { type: "code", code: `import numpy as np\nimport matplotlib.pyplot as plt\n\nxs = np.linspace(-2, 3, 300)\nfig, axes = plt.subplots(1, 2, figsize=(10, 3.4))\nfor ax, f, name, (u, v) in [(axes[0], lambda t: t ** 2, "convex: x²", (-1.5, 2.5)), (axes[1], lambda t: np.sin(2 * t) + 0.3 * t, "non-convex: sin(2x) + 0.3x", (-1.5, 2.5))]:\n    ax.plot(xs, f(xs), color="#6366f1", lw=2)\n    ax.plot([u, v], [f(u), f(v)], "--", color="#ef4444", label="chord")\n    ax.set_title(name); ax.legend(); ax.grid(alpha=0.3)\nfig.tight_layout()` },
        {
          type: "predict",
          id: "chord",
          prompt: "For `f(x) = x²` with `u = 0`, `v = 2`, `t = 0.5`: what is chord value − function value?",
          options: ["0", "1", "2", "−1"],
          answer: 1,
          explain: "Chord: `0.5·0 + 0.5·4 = 2`. Function at the midpoint: `f(1) = 1`. Gap `2 − 1 =` **1** ≥ 0, as convexity requires.",
        },
      ],
    },
    {
      id: "pictures",
      title: "What convexity buys you",
      kicker: "Every local minimum is global",
      icon: ChartScatter,
      blocks: [
        { type: "table", head: ["Convex loss", "Non-convex loss"], rows: [["one global bowl (maybe flat-bottomed)", "multiple valleys, hills, saddles"], ["every local minimum is global", "a local minimum may be worse than another valley"], ["`∇L = 0` ⇒ global minimizer", "`∇L = 0` doesn't mean the best model"], ["GD with a suitable step converges to the global minimum", "the outcome depends on the start and the steps"]] },
        { type: "code", code: `import numpy as np\n\ndef endpoints(grad, starts, alpha=0.05, steps=500):\n    out = set()\n    for t in starts:\n        for _ in range(steps):\n            t -= alpha * grad(t)\n        out.add(round(float(t), 2) + 0.0)\n    return sorted(out)\n\nstarts = np.linspace(-2, 2, 9)\nprint("convex (x − 1)²:        every start ends at", endpoints(lambda t: 2 * (t - 1), starts))\nprint("non-convex x⁴ − 2x² + x: starts end at   ", endpoints(lambda t: 4 * t ** 3 - 4 * t + 1, starts))` },
      ],
    },
    {
      id: "examples",
      title: "Which ML losses are convex?",
      kicker: "In the parameters",
      icon: Table,
      blocks: [
        { type: "table", head: ["Model + loss", "Convex in the parameters?"], rows: [["Linear regression + MSE", "yes"], ["Logistic regression + cross-entropy", "yes"], ["Ridge / lasso", "yes (lasso isn't differentiable at 0)"], ["Two-layer network with ReLU", "generally no"], ["Deep network", "no"]] },
        { type: "callout", tone: "warn", text: "Careful: cross-entropy is convex **in the logit**, but a deep net's map from weights to logits is a composition of nonlinearities, so the loss is non-convex **in the weights**. A network ending in a sigmoid is not logistic regression." },
      ],
    },
    {
      id: "tradeoff",
      title: "Why train non-convex models anyway?",
      kicker: "Guarantees vs expressiveness",
      icon: Scales,
      blocks: [
        { type: "list", items: ["**Convexity helps:** optimization theory gives guarantees, initialization matters less, and if the loss won't fall, the bug isn't a “wrong basin”.", "**But** convex models can't learn the layered representations deep nets do (edges → shapes → objects; tokens → meaning).", "So we trade guarantees for power — and judge the result on validation metrics."] },
        { type: "callout", tone: "interview", text: "“Logistic regression is convex, so why use neural nets?” → Convexity guarantees we find the best *linear* model, but many problems need non-linear features that a linear model can't represent. Neural nets learn those features; we give up the global-optimum guarantee and rely on validation performance instead." },
      ],
    },
  ],

  exercises: [
    {
      id: "chord_gap",
      title: "chord_gap",
      level: "Easy",
      prompt: "Write `chord_gap(f, u, v, t)` returning `t·f(u) + (1−t)·f(v) − f(t·u + (1−t)·v)` rounded to 4 decimals. (≥ 0 for every u, v, t means convex.)",
      hint: "Compute both sides and subtract.",
      starter: `def chord_gap(f, u, v, t):\n    pass`,
      solution: `def chord_gap(f, u, v, t):\n    return round(t * f(u) + (1 - t) * f(v) - f(t * u + (1 - t) * v), 4)`,
      tests: [
        { call: "chord_gap(lambda x: x ** 2, 0, 2, 0.5)", expected: "1.0" },
        { call: "chord_gap(lambda x: 3 * x + 1, -4, 7, 0.3)", expected: "0.0", label: "a line touches its chord" },
      ],
    },
    {
      id: "is_convex_on",
      title: "looks_convex",
      level: "Medium",
      prompt: "Write `looks_convex(f, xs)` that checks the **midpoint** inequality `f((a+b)/2) ≤ (f(a)+f(b))/2 + 1e-9` for every pair of points in `xs`, returning `True` only if all pass.",
      hint: "Two nested loops over `xs`, or `itertools.combinations`.",
      starter: `import itertools\nimport math\nimport numpy as np\n\ndef looks_convex(f, xs):\n    pass`,
      solution: `import itertools\nimport math\nimport numpy as np\n\ndef looks_convex(f, xs):\n    return all(f((a + b) / 2) <= (f(a) + f(b)) / 2 + 1e-9 for a, b in itertools.combinations(list(xs), 2))`,
      tests: [
        { call: "looks_convex(lambda x: x ** 2, np.linspace(-3, 3, 25))", expected: "True" },
        { call: "looks_convex(abs, np.linspace(-3, 3, 25))", expected: "True", label: "|x| is convex (not differentiable at 0)" },
        { call: "looks_convex(math.sin, np.linspace(0, 6.28, 25))", expected: "False" },
      ],
    },
    {
      id: "convex_models",
      title: "convex_models",
      level: "Easy",
      prompt: "Write `convex_models(names)` returning the sorted subset of names whose standard training loss is convex in the parameters. Convex: `\"linear_regression\"`, `\"logistic_regression\"`, `\"ridge\"`, `\"lasso\"`.",
      hint: "Intersect with a set of the convex names.",
      starter: `def convex_models(names):\n    pass`,
      solution: `CONVEX = {"linear_regression", "logistic_regression", "ridge", "lasso"}\n\ndef convex_models(names):\n    return sorted(set(names) & CONVEX)`,
      tests: [
        { call: "convex_models(['mlp', 'ridge', 'cnn', 'logistic_regression'])", expected: "['logistic_regression', 'ridge']" },
        { call: "convex_models(['transformer', 'resnet'])", expected: "[]" },
      ],
    },
    {
      id: "endpoints",
      title: "distinct_endpoints",
      level: "Interview",
      prompt: "Write `distinct_endpoints(grad, starts, alpha=0.05, steps=500)` running 1-D gradient descent from each start and returning the sorted list of **distinct** endpoints rounded to 2 decimals. A convex loss should give one endpoint.",
      hint: "Run GD per start, collect `round(t, 2)` in a set, return `sorted(...)`.",
      starter: `import numpy as np\n\ndef distinct_endpoints(grad, starts, alpha=0.05, steps=500):\n    pass`,
      solution: `import numpy as np\n\ndef distinct_endpoints(grad, starts, alpha=0.05, steps=500):\n    ends = set()\n    for t in starts:\n        t = float(t)\n        for _ in range(steps):\n            t -= alpha * grad(t)\n        ends.add(round(t, 2) + 0.0)\n    return sorted(ends)`,
      tests: [
        { call: "distinct_endpoints(lambda t: 2 * (t - 2), [-5, 0, 3, 9])", expected: "[2.0]", label: "convex: one answer from every start" },
        { call: "distinct_endpoints(lambda t: 4 * t ** 3 - 2 * t, [-1.5, 1.5])", expected: "[-0.71, 0.71]", label: "non-convex: depends on the start" },
      ],
    },
  ],

  flashcards: [
    { q: "Define a convex function.", a: "One that lies on or below the chord between any two of its points: f(tu + (1−t)v) ≤ t f(u) + (1−t) f(v)." },
    { q: "Why is a convex loss convenient?", a: "Every local minimum is global, a zero gradient means you're at the optimum, and gradient descent with a suitable step converges there." },
    { q: "Which common models have convex losses?", a: "Linear regression (MSE), logistic regression (cross-entropy), ridge and lasso — convex in their parameters." },
    { q: "Is a neural network's loss convex in its weights?", a: "No — composing nonlinear layers makes it non-convex, even if the loss is convex in the logits." },
    { q: "Logistic regression is convex — why use neural nets?", a: "It's limited to linear decision boundaries in the given features; nets learn non-linear representations, trading guarantees for expressiveness." },
  ],

  cheatsheet: `import itertools, numpy as np

gap = lambda f, u, v, t: t * f(u) + (1 - t) * f(v) - f(t * u + (1 - t) * v)
print("x² chord gap:", gap(lambda x: x ** 2, 0, 2, 0.5))
looks_convex = lambda f, xs: all(f((a + b) / 2) <= (f(a) + f(b)) / 2 + 1e-9 for a, b in itertools.combinations(xs, 2))
xs = np.linspace(-3, 3, 25)
print("x²:", looks_convex(lambda x: x ** 2, xs), "| sin:", looks_convex(np.sin, np.linspace(0, 6.28, 25)))`,

  resources: [
    { group: "Reading", label: "Boyd & Vandenberghe — Convex Optimization (free book), ch. 3", href: "https://web.stanford.edu/~boyd/cvxbook/" },
    { group: "Reading", label: "Dive into Deep Learning — Convexity", href: "https://d2l.ai/chapter_optimization/convexity.html" },
    { group: "Reading", label: "Mathematics for Machine Learning (free book), ch. 7", href: "https://mml-book.github.io/" },
  ],
};

export default lesson;
