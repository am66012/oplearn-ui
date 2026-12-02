import { Lightbulb, ArrowsDownUp, ChartLine, Function as FunctionIcon, Speedometer, Waves } from "@phosphor-icons/react";

/**
 * Lesson: Derivatives — slope of a tangent, rate of change (loss per unit weight), limit definition,
 * power rule, second derivative
 * Source: AMJ/classnotes/calc-derivatives.md · checklist AMJ/docs/02-math-and-statistics.md → "Calculus — P0"
 */
const lesson = {
  id: "calc-derivatives",
  phaseId: "math-and-statistics",
  title: "Derivatives: Slope & Rate of Change",
  subtitle: "How fast the loss changes when you nudge one weight",
  minutes: 30,
  source: "AMJ/classnotes/calc-derivatives.md",
  why: ["gradient descent", "reading training curves", "backpropagation", "“explain gradient descent on a parabola”"],
  outcomes: [
    "Read a derivative as the slope of the tangent line",
    "Interpret `L'(w)` as “loss per unit weight” and use its sign",
    "Apply the power rule and its friends by hand",
    "Use the second derivative to tell a valley from a hill",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Why calculus is how models learn",
      kicker: "The big picture before the details",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "Training a model means **adjusting weights to reduce a loss**. To know which way to adjust, you need to know how the loss changes when a weight changes — that's a **derivative**. Calculus is the mathematics of change, and in ML it's what turns “make the error smaller” into concrete update steps." },
        { type: "p", text: "You won't compute derivatives by hand in practice — PyTorch does it for you (autograd). But understanding them is what lets you debug training, choose learning rates and answer “why isn't my model learning?”" },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["2 · Math", "partials, gradients and the chain rule build on this"], ["5 · Classical ML", "gradient descent for logistic regression from scratch"], ["6 · Deep learning", "backprop and autograd compute derivatives for every weight"], ["Interviews", "“explain gradient descent on a parabola”"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Derivative = slope of the tangent = rate of change.", "Sign says direction: positive → rising, negative → falling.", "To minimize, step **opposite** the derivative.", "Second derivative > 0 at a flat point → a minimum."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["Check any derivative numerically: `(f(x+h) − f(x−h)) / 2h` with h ≈ 1e-5.", "Power rule covers most hand calculations: `d/dx xⁿ = n·xⁿ⁻¹`.", "A zero derivative isn't always a minimum — check curvature.", "Think of `L'(w)` in units: loss per unit of weight.", "PyTorch: `loss.backward()` fills `w.grad` with exactly this derivative."] },
        { type: "callout", tone: "interview", text: "“Explain a derivative using a loss and one weight.” → It's the slope of the loss curve at the current weight: how much the loss changes per small change in that weight. Its sign says which way is downhill." },
      ],
    },
    {
      id: "slope",
      title: "Slope of a curve",
      kicker: "The tangent line",
      icon: ChartLine,
      blocks: [
        { type: "p", text: "A straight line has one slope. A curve's slope changes point to point. The **derivative** `f'(x)` is the slope of the tangent — the best straight-line approximation when you zoom in. For `f(x) = x²`, `f'(x) = 2x`." },
        { type: "code", code: `import numpy as np\nimport matplotlib.pyplot as plt\n\nx = np.linspace(-3, 4, 200)\nf, df = (lambda t: t ** 2), (lambda t: 2 * t)\nfig, ax = plt.subplots(figsize=(7, 4))\nax.plot(x, f(x), color="#6366f1", lw=2, label="f(x) = x²")\nfor x0, c in [(-2, "#ef4444"), (0, "#94a3b8"), (3, "#22c55e")]:\n    t = np.linspace(x0 - 1.2, x0 + 1.2, 10)\n    ax.plot(t, f(x0) + df(x0) * (t - x0), color=c, lw=2, label=f"tangent at x={x0}: slope {df(x0)}")\n    ax.scatter([x0], [f(x0)], color=c, zorder=5)\nax.set_ylim(-2, 14); ax.legend(fontsize=8); ax.grid(alpha=0.3); ax.set_title("The derivative is the slope of the tangent")` },
        { type: "table", head: ["`f'(x)`", "Local behaviour"], rows: [["positive", "rising as x grows"], ["negative", "falling as x grows"], ["zero", "flat: a valley, a peak, or a shelf"]] },
      ],
    },
    {
      id: "rate",
      title: "Rate of change",
      kicker: "Loss per unit weight",
      icon: Speedometer,
      blocks: [
        { type: "p", text: "If `x` is time and `f(x)` position, `f'(x)` is velocity. In ML, if `w` is a weight and `L(w)` the loss, `L'(w)` says how fast the loss changes when you move that weight. A large derivative: a small step moves the loss a lot. Near 0: a flat region." },
        { type: "code", code: `# one data point: prediction w*x, target y, loss L(w) = ½(w·x − y)²\nx, y = 2.0, 6.0\nL = lambda w: 0.5 * (w * x - y) ** 2\ndL = lambda w: (w * x - y) * x            # derived with the chain rule (lesson 4)\nfor w in [0.0, 2.0, 3.0, 4.0]:\n    print(f"w={w}: loss={L(w):5.1f}   dL/dw={dL(w):+5.1f}  →  {'decrease w' if dL(w) > 0 else 'increase w' if dL(w) < 0 else 'at the minimum'}")` },
        {
          type: "predict",
          id: "step-dir",
          prompt: "For `L(θ) = θ²` at `θ = 2`, what is `L'(θ)` and which way should you step to reduce the loss?",
          options: ["L' = 4, step right (increase θ)", "L' = 4, step left (decrease θ)", "L' = 2, step left", "L' = 0, stay"],
          answer: 1,
          explain: "`L'(θ) = 2θ = 4` — positive, so the loss rises to the right. Step **left**, opposite the derivative. That's gradient descent in one dimension.",
        },
      ],
    },
    {
      id: "limit",
      title: "The limit definition",
      kicker: "Why the rules exist",
      icon: Waves,
      blocks: [
        { type: "p", text: "`f'(x) = lim(h→0) [f(x+h) − f(x)] / h` — change in `f` divided by how far you moved, with a tiny step. You'll rarely compute a training derivative this way, but it's how libraries **check** gradients numerically." },
        { type: "code", code: `f = lambda x: x ** 2\nx0 = 3.0\nfor h in [1, 0.1, 0.01, 0.0001]:\n    print(f"h={h:<7} forward difference = {(f(x0 + h) - f(x0)) / h:.6f}")\nprint("central difference (more accurate):", round((f(x0 + 1e-5) - f(x0 - 1e-5)) / 2e-5, 6), "  exact: 6")` },
      ],
    },
    {
      id: "rules",
      title: "Power rule and friends",
      kicker: "Compute by hand",
      icon: FunctionIcon,
      blocks: [
        { type: "table", head: ["Rule", "Example"], rows: [["`d/dx xⁿ = n·xⁿ⁻¹`", "`d/dx x² = 2x`"], ["`d/dx c = 0`", "`d/dx 5 = 0`"], ["`d/dx c·f = c·f'`", "`d/dx 3x = 3`"], ["`d/dx (f+g) = f' + g'`", "`d/dx (x² + 4) = 2x`"]] },
        { type: "code", code: `# check the rules numerically\nd = lambda f, x, h=1e-5: (f(x + h) - f(x - h)) / (2 * h)\nx = 1.5\nfor name, f, exact in [("x^3", lambda t: t ** 3, 3 * x ** 2), ("½x²", lambda t: 0.5 * t ** 2, x), ("3x + 7", lambda t: 3 * t + 7, 3.0)]:\n    print(f"d/dx {name:6} at {x}: numeric {d(f, x):.5f}   rule {exact:.5f}")` },
      ],
    },
    {
      id: "second",
      title: "Second derivative",
      kicker: "Bending up or down",
      icon: ArrowsDownUp,
      blocks: [
        { type: "p", text: "`f''(x)` is the derivative of the derivative — how the slope itself changes. At a flat point: `f'' > 0` bends up (a **minimum**), `f'' < 0` bends down (a **maximum**), `f'' = 0` is inconclusive (e.g. `x³` at 0)." },
        { type: "code", code: `d2 = lambda f, x, h=1e-3: (f(x + h) - 2 * f(x) + f(x - h)) / h ** 2\nfor name, f in [("x²", lambda t: t ** 2), ("−x²", lambda t: -t ** 2), ("x³", lambda t: t ** 3)]:\n    v = d2(f, 0.0)\n    print(f"{name:3} at 0: f'' ≈ {v:+.3f} → {'minimum' if v > 1e-6 else 'maximum' if v < -1e-6 else 'inconclusive'}")` },
        { type: "callout", tone: "interview", text: "“Explain a derivative using loss and one weight.” → It's the slope of the loss curve at the current weight: how much the loss changes per small change in that weight. Its sign says which way is downhill; its size, how steep." },
      ],
    },
  ],

  exercises: [
    {
      id: "numeric_derivative",
      title: "numeric_derivative",
      level: "Easy",
      prompt: "Write `numeric_derivative(f, x, h=1e-5)` using the **central difference** `(f(x+h) − f(x−h)) / 2h`, rounded to 4 decimals.",
      hint: "`round((f(x + h) - f(x - h)) / (2 * h), 4)`",
      starter: `def numeric_derivative(f, x, h=1e-5):\n    pass`,
      solution: `def numeric_derivative(f, x, h=1e-5):\n    return round((f(x + h) - f(x - h)) / (2 * h), 4)`,
      tests: [
        { call: "numeric_derivative(lambda x: x ** 2, 3)", expected: "6.0" },
        { call: "numeric_derivative(__import__('math').sin, 0)", expected: "1.0" },
        { call: "numeric_derivative(lambda x: 5, 2)", expected: "0.0" },
      ],
    },
    {
      id: "power_rule",
      title: "power_rule",
      level: "Easy",
      prompt: "A term is `coef · xⁿ`. Write `power_rule(coef, n)` returning its derivative as a tuple `(new_coef, new_n)`. A constant (`n = 0`) differentiates to `(0, 0)`.",
      hint: "`(coef * n, n - 1)`, with a special case for `n == 0`.",
      starter: `def power_rule(coef, n):\n    pass`,
      solution: `def power_rule(coef, n):\n    if n == 0:\n        return (0, 0)\n    return (coef * n, n - 1)`,
      tests: [
        { call: "power_rule(3, 2)", expected: "(6, 1)" },
        { call: "power_rule(4, 1)", expected: "(4, 0)" },
        { call: "power_rule(7, 0)", expected: "(0, 0)" },
      ],
    },
    {
      id: "descent_direction",
      title: "descent_direction",
      level: "Medium",
      prompt: "Given the derivative function `df` of a loss, write `descent_direction(df, x)` returning `\"left\"` if you should decrease `x` to reduce the loss, `\"right\"` to increase it, or `\"stay\"` when `df(x) == 0`.",
      hint: "Step opposite the sign of the derivative.",
      starter: `def descent_direction(df, x):\n    pass`,
      solution: `def descent_direction(df, x):\n    g = df(x)\n    if g > 0:\n        return "left"\n    if g < 0:\n        return "right"\n    return "stay"`,
      tests: [
        { call: "descent_direction(lambda t: 2 * t, 2)", expected: "'left'" },
        { call: "descent_direction(lambda t: 2 * t, -3)", expected: "'right'" },
        { call: "descent_direction(lambda t: 2 * t, 0)", expected: "'stay'" },
      ],
    },
    {
      id: "classify_flat",
      title: "classify_flat_point",
      level: "Interview",
      prompt: "Write `classify_flat_point(f, x, h=1e-3)` using the numeric second derivative `(f(x+h) − 2f(x) + f(x−h)) / h²`: return `\"minimum\"` if it's > 1e-6, `\"maximum\"` if < −1e-6, else `\"inconclusive\"`.",
      hint: "Compute the second difference, then compare against ±1e-6.",
      starter: `def classify_flat_point(f, x, h=1e-3):\n    pass`,
      solution: `def classify_flat_point(f, x, h=1e-3):\n    d2 = (f(x + h) - 2 * f(x) + f(x - h)) / h ** 2\n    if d2 > 1e-6:\n        return "minimum"\n    if d2 < -1e-6:\n        return "maximum"\n    return "inconclusive"`,
      tests: [
        { call: "classify_flat_point(lambda t: t ** 2, 0)", expected: "'minimum'" },
        { call: "classify_flat_point(lambda t: -t ** 2, 0)", expected: "'maximum'" },
        { call: "classify_flat_point(lambda t: t ** 3, 0)", expected: "'inconclusive'" },
      ],
    },
  ],

  flashcards: [
    { q: "What is a derivative?", a: "The slope of the tangent line at a point — the instantaneous rate of change of the function." },
    { q: "What does L'(w) mean in training?", a: "How fast the loss changes per small change in weight w; its sign says which direction is downhill." },
    { q: "State the power rule.", a: "d/dx xⁿ = n·xⁿ⁻¹ (and constants differentiate to 0)." },
    { q: "What does the second derivative tell you at a flat point?", a: "f'' > 0: a minimum (bends up); f'' < 0: a maximum; f'' = 0: inconclusive." },
    { q: "Why compute numeric derivatives at all?", a: "Gradient checking: compare an analytic/autograd gradient against (f(x+h) − f(x−h)) / 2h to catch bugs." },
  ],

  cheatsheet: `f = lambda x: x ** 2
d = lambda f, x, h=1e-5: (f(x + h) - f(x - h)) / (2 * h)      # first derivative
d2 = lambda f, x, h=1e-3: (f(x + h) - 2 * f(x) + f(x - h)) / h ** 2
print("f'(3) ≈", round(d(f, 3), 4), " f''(3) ≈", round(d2(f, 3), 3))
x, y = 2.0, 6.0
dL = lambda w: (w * x - y) * x                                   # loss ½(wx − y)²
print("dL/dw at w=1:", dL(1.0), "→ step", "left" if dL(1.0) > 0 else "right")`,

  resources: [
    { group: "Video", label: "3Blue1Brown — Essence of Calculus (playlist)", href: "https://www.youtube.com/playlist?list=PLZHQObOWTQDMsr9K-rj53DwVRMYO3t5Yr" },
    { group: "Reading", label: "Mathematics for Machine Learning (free book), ch. 5", href: "https://mml-book.github.io/" },
    { group: "Course", label: "Khan Academy — Differential calculus", href: "https://www.khanacademy.org/math/differential-calculus" },
  ],
};

export default lesson;
