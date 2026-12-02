import { Lightbulb, Lock, Sliders, Table, Target } from "@phosphor-icons/react";

/**
 * Lesson: Partial derivatives — two variables, holding others fixed, a loss example (∂L/∂w, ∂L/∂b), notation
 * Source: AMJ/classnotes/calc-partials.md · checklist AMJ/docs/02-math-and-statistics.md → "Calculus — P0"
 */
const lesson = {
  id: "calc-partials",
  phaseId: "math-and-statistics",
  title: "Partial Derivatives",
  subtitle: "Change one variable, hold the rest fixed",
  minutes: 30,
  source: "AMJ/classnotes/calc-partials.md",
  why: ["models with many weights", "∂L/∂w and ∂L/∂b for linear models", "building the gradient", "reading backprop notation"],
  outcomes: [
    "Compute `∂f/∂x` by treating every other variable as a constant",
    "Derive `∂L/∂w` and `∂L/∂b` for squared error",
    "Explain why one weight can matter more than another on the same batch",
    "Read `∂`, `∇` and `dL/dw` notation correctly",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Many weights, one at a time",
      kicker: "Sensitivity of the loss to each parameter",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "Real models have thousands to billions of weights. A **partial derivative** asks: how does the loss change if I nudge **just this one** weight and hold all the others still? Doing that for every weight tells you how much each one is responsible for the current error." },
        { type: "p", text: "Partials are the building blocks of the gradient — the full list of “how sensitive is the loss to each knob”." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["2 · Math", "the gradient is the vector of all partials"], ["5 · Classical ML", "∂L/∂w and ∂L/∂b for linear and logistic regression"], ["6 · Deep learning", "every parameter's gradient is a partial derivative"], ["Interviews", "deriving update rules for simple models"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Partial = derivative w.r.t. one variable, others held fixed.", "For squared error with error e: `∂L/∂w = e·x`, `∂L/∂b = e`.", "Bias behaves like a weight on a constant feature of 1.", "During training, the data (x, y) are constants."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["Compute partials numerically by nudging one coordinate at a time to check your math.", "Weights on zero inputs get zero partials — they can't learn from that example.", "Averaging partials over a batch gives the minibatch gradient.", "Write `∂` (not `d`) whenever several variables exist.", "Large partials on unscaled features are a sign you should standardize inputs."] },
        { type: "callout", tone: "interview", text: "“Why can two weights have very different partials on the same batch?” → Each partial is the error times that weight's input; weights on large or frequently non-zero inputs get big partials, weights on small or zero inputs barely move." },
      ],
    },
    {
      id: "two",
      title: "Two variables",
      kicker: "One slope per direction",
      icon: Table,
      blocks: [
        { type: "p", text: "For `f(x, y) = x² + 3y`: to get `∂f/∂x`, treat `y` as a constant → `2x`. For `∂f/∂y`, treat `x` as a constant → `3`. The `∂` symbol flags that the other variables are held fixed." },
        { type: "code", code: `f = lambda x, y: x ** 2 + 3 * y\nh = 1e-5\nx, y = 2.0, 5.0\ndfdx = (f(x + h, y) - f(x - h, y)) / (2 * h)       # nudge x only\ndfdy = (f(x, y + h) - f(x, y - h)) / (2 * h)       # nudge y only\nprint(f"∂f/∂x at (2, 5) = {dfdx:.4f}   (rule: 2x = {2 * x})")\nprint(f"∂f/∂y at (2, 5) = {dfdy:.4f}   (rule: 3)")` },
        {
          type: "predict",
          id: "partial-y",
          prompt: "For `f(x, y) = x²·y + y`, what is `∂f/∂y`?",
          options: ["2xy", "x² + 1", "x²·y", "2x + 1"],
          answer: 1,
          explain: "Treat `x` as a constant: `x²·y` differentiates to `x²`, and `y` to `1` → **x² + 1**.",
        },
      ],
    },
    {
      id: "fixed",
      title: "Holding the others fixed",
      kicker: "The whole definition",
      icon: Lock,
      blocks: [
        { type: "p", text: "`∂L/∂w₃` asks: how sensitive is the loss to `w₃` **alone**, with every other weight and the current batch frozen? You compute all the partials at the same frozen point, then update many weights at once. The vector of all partials is the **gradient** (next lesson)." },
        { type: "code", code: `import numpy as np\nimport matplotlib.pyplot as plt\n\nf = lambda x, y: x ** 2 + 3 * y\nxs = np.linspace(-3, 3, 100)\nfig, axes = plt.subplots(1, 2, figsize=(9, 3.2))\naxes[0].plot(xs, f(xs, 5.0), color="#6366f1"); axes[0].set_title("slice y = 5: f vs x (slope 2x)")\naxes[1].plot(xs, f(2.0, xs), color="#22c55e"); axes[1].set_title("slice x = 2: f vs y (slope 3)")\nfor ax in axes: ax.grid(alpha=0.3)\nfig.tight_layout()` },
      ],
    },
    {
      id: "loss",
      title: "A loss example",
      kicker: "∂L/∂w and ∂L/∂b",
      icon: Target,
      blocks: [
        { type: "p", text: "One data point, prediction `w·x + b`, loss `L = ½(w·x + b − y)²`. Let the error `e = w·x + b − y`. Then `∂L/∂w = e·x` and `∂L/∂b = e` — the bias has an effective feature of 1." },
        { type: "code", code: `def partials(w, b, x, y):\n    e = w * x + b - y\n    return e * x, e\n\nfor w, b in [(2.0, 1.0), (1.0, 0.0), (1.5, 0.5)]:\n    gw, gb = partials(w, b, x=3.0, y=5.0)\n    print(f"w={w}, b={b}: prediction {w * 3 + b:.1f} vs target 5 → ∂L/∂w = {gw:+.1f}, ∂L/∂b = {gb:+.1f}")` },
        { type: "p", text: "If `e > 0` the prediction was too high. With `x > 0`, raising `w` would make it even higher, so `∂L/∂w > 0` and descent lowers `w`." },
        { type: "callout", tone: "interview", text: "“Why can two weights have very different partials on the same batch?” → Each partial is the error times that weight's input. A weight attached to large or frequently non-zero inputs gets a large partial; one attached to small or zero inputs barely moves — even if both are “wrong”." },
      ],
    },
    {
      id: "notation",
      title: "Notation",
      kicker: "What you'll see",
      icon: Sliders,
      blocks: [
        { type: "table", head: ["Writing", "Meaning"], rows: [["`∂L/∂w`", "partial of the loss with respect to weight `w`"], ["`∇L`", "gradient: the vector of all partials"], ["`∂L/∂W`", "a matrix of partials when `W` is a weight matrix (same shape as `W`)"], ["`dL/dw`", "often written loosely in ML blogs; prefer `∂` when several variables exist"]] },
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Changing two variables at once when computing one partial.", "Forgetting the bias partial `∂L/∂b = e`.", "Treating data `x`, `y` as variables — during training they're constants.", "Mixing up `∂L/∂W` (same shape as W) with a Jacobian."] },
      ],
    },
  ],

  exercises: [
    {
      id: "partial",
      title: "partial",
      level: "Easy",
      prompt: "Write `partial(f, point, i, h=1e-5)` returning the central-difference partial derivative of `f(*point)` with respect to coordinate `i`, rounded to 4 decimals.",
      hint: "Copy `point` into two lists, add/subtract `h` at index `i`, and divide the difference by `2h`.",
      starter: `def partial(f, point, i, h=1e-5):\n    pass`,
      solution: `def partial(f, point, i, h=1e-5):\n    up, down = list(point), list(point)\n    up[i] += h\n    down[i] -= h\n    return round((f(*up) - f(*down)) / (2 * h), 4)`,
      tests: [
        { call: "partial(lambda x, y: x ** 2 + 3 * y, (2, 5), 0)", expected: "4.0" },
        { call: "partial(lambda x, y: x ** 2 + 3 * y, (2, 5), 1)", expected: "3.0" },
        { call: "partial(lambda x, y, z: x * y * z, (1, 2, 3), 2)", expected: "2.0" },
      ],
    },
    {
      id: "mse_partials",
      title: "mse_partials",
      level: "Easy",
      prompt: "For `L = ½(w·x + b − y)²`, write `mse_partials(w, b, x, y)` returning `(∂L/∂w, ∂L/∂b)` rounded to 4 decimals.",
      hint: "`e = w * x + b - y`; return `(e * x, e)`.",
      starter: `def mse_partials(w, b, x, y):\n    pass`,
      solution: `def mse_partials(w, b, x, y):\n    e = w * x + b - y\n    return round(float(e * x), 4), round(float(e), 4)`,
      tests: [
        { call: "mse_partials(2, 1, 3, 5)", expected: "(6.0, 2.0)" },
        { call: "mse_partials(1, 0, 2, 2)", expected: "(0.0, 0.0)", label: "perfect prediction → zero partials" },
      ],
    },
    {
      id: "batch_partials",
      title: "batch_partials",
      level: "Medium",
      prompt: "For the mean loss `L = mean(½(w·xᵢ + b − yᵢ)²)` over a batch, write `batch_partials(w, b, xs, ys)` returning `(∂L/∂w, ∂L/∂b)` — the means of `eᵢ·xᵢ` and `eᵢ` — rounded to 4 decimals.",
      hint: "`e = w * np.array(xs) + b - np.array(ys)`; return `(mean(e * xs), mean(e))`.",
      starter: `import numpy as np\n\ndef batch_partials(w, b, xs, ys):\n    pass`,
      solution: `import numpy as np\n\ndef batch_partials(w, b, xs, ys):\n    xs, ys = np.asarray(xs, float), np.asarray(ys, float)\n    e = w * xs + b - ys\n    return round(float(np.mean(e * xs)), 4), round(float(np.mean(e)), 4)`,
      tests: [
        { call: "batch_partials(0, 0, [1, 2], [1, 2])", expected: "(-2.5, -1.5)" },
        { call: "batch_partials(2, 0, [1, 2, 3], [2, 4, 6])", expected: "(0.0, 0.0)" },
      ],
    },
    {
      id: "most_sensitive",
      title: "most_sensitive",
      level: "Interview",
      prompt: "Write `most_sensitive(f, point)` returning the index of the variable with the largest **absolute** partial derivative at `point` (central differences, `h=1e-5`).",
      hint: "Compute each partial, then `max(range(n), key=lambda i: abs(parts[i]))`.",
      starter: `def most_sensitive(f, point):\n    pass`,
      solution: `def most_sensitive(f, point, h=1e-5):\n    parts = []\n    for i in range(len(point)):\n        up, down = list(point), list(point)\n        up[i] += h\n        down[i] -= h\n        parts.append((f(*up) - f(*down)) / (2 * h))\n    return max(range(len(point)), key=lambda i: abs(parts[i]))`,
      tests: [
        { call: "most_sensitive(lambda x, y: x ** 2 + 3 * y, (2, 5))", expected: "0", label: "|4| > |3|" },
        { call: "most_sensitive(lambda a, b, c: a + 10 * b - 20 * c, (0, 0, 0))", expected: "2" },
      ],
    },
  ],

  flashcards: [
    { q: "What is a partial derivative?", a: "The derivative with respect to one variable while every other variable is held constant." },
    { q: "∂L/∂w and ∂L/∂b for L = ½(wx + b − y)²?", a: "With e = wx + b − y: ∂L/∂w = e·x and ∂L/∂b = e." },
    { q: "Why can two weights have very different partials on one batch?", a: "Each partial scales with that weight's input; weights on large inputs get large partials, weights on zero inputs get none." },
    { q: "What do you hold fixed when computing ∂L/∂w₃?", a: "All other weights and the current batch of data." },
    { q: "How do partials relate to the gradient?", a: "The gradient ∇L is the vector of all the partial derivatives, in parameter order." },
  ],

  cheatsheet: `import numpy as np

f = lambda x, y: x ** 2 + 3 * y
h = 1e-5
print("∂f/∂x", round((f(2 + h, 5) - f(2 - h, 5)) / (2 * h), 4), " ∂f/∂y", round((f(2, 5 + h) - f(2, 5 - h)) / (2 * h), 4))
w, b = 0.0, 0.0
xs, ys = np.array([1.0, 2.0, 3.0]), np.array([2.0, 4.0, 6.0])
e = w * xs + b - ys
print("∂L/∂w", np.mean(e * xs), " ∂L/∂b", np.mean(e))`,

  resources: [
    { group: "Video", label: "Khan Academy — Partial derivatives intro", href: "https://www.khanacademy.org/math/multivariable-calculus/multivariable-derivatives" },
    { group: "Reading", label: "Mathematics for Machine Learning (free book), ch. 5.2", href: "https://mml-book.github.io/" },
    { group: "Video", label: "3Blue1Brown — Essence of Calculus (playlist)", href: "https://www.youtube.com/playlist?list=PLZHQObOWTQDMsr9K-rj53DwVRMYO3t5Yr" },
  ],
};

export default lesson;
