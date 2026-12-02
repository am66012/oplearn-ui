import { Lightbulb, ArrowUpRight, Compass, Crosshair, Stack } from "@phosphor-icons/react";

/**
 * Lesson: The gradient — vector of partials, steepest ascent/descent, perpendicular to contours,
 * gradient vs derivative vs Jacobian, what ∇L = 0 means
 * Source: AMJ/classnotes/calc-gradient.md · checklist AMJ/docs/02-math-and-statistics.md → "Calculus — P0"
 */
const lesson = {
  id: "calc-gradient",
  phaseId: "math-and-statistics",
  title: "The Gradient",
  subtitle: "All the partials in one vector — and the direction of steepest ascent",
  minutes: 30,
  source: "AMJ/classnotes/calc-gradient.md",
  why: ["every training step", "loss landscapes and contour plots", "vanishing/exploding gradients", "gradient clipping"],
  outcomes: [
    "Build `∇L` as the vector of partials in parameter order",
    "Explain why `∇L` points uphill and `−∇L` downhill",
    "Tell a derivative, a gradient and a Jacobian apart",
    "Explain what a zero gradient does and doesn't tell you",
  ],

  sections: [
    {
      id: "big-picture",
      title: "The gradient: which way is downhill",
      kicker: "All the partials in one arrow",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "The **gradient** stacks every partial derivative into one vector. It points in the direction where the loss **increases fastest**, so its negative points straight downhill. Its length says how steep the slope is." },
        { type: "p", text: "Every training step in every model you'll train follows the negative gradient. When people talk about gradients vanishing, exploding or being clipped, this is the vector they mean." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["2 · Math", "gradient descent and optimizers use it directly"], ["5 · Classical ML", "training logistic regression and linear models iteratively"], ["6 · Deep learning", "backprop computes it; vanishing/exploding gradients, gradient clipping"], ["8 · LLMs", "fine-tuning updates follow the gradient of the loss"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["`∇L` = vector of partials, same shape as the parameters.", "`∇L` points uphill; `−∇L` downhill.", "On a contour map, the gradient is perpendicular to the contour lines.", "`∇L = 0` → a minimum, maximum or saddle (can't tell which from the gradient alone)."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["Monitor the gradient norm during training: near zero = stalled, huge = unstable.", "Gradient checking: compare autograd with numeric gradients on a tiny example.", "The gradient of a loss is a vector; layer-to-layer derivatives are Jacobians.", "Clip by norm (not value) to keep the direction while limiting the size.", "In PyTorch, gradients accumulate — call `optimizer.zero_grad()` every step."] },
        { type: "callout", tone: "interview", text: "“Define the gradient and relate it to a training step.” → It's the vector of partial derivatives of the loss with respect to each parameter, pointing uphill; a training step moves the parameters a little in the opposite direction." },
      ],
    },
    {
      id: "definition",
      title: "Definition",
      kicker: "One partial per parameter",
      icon: Stack,
      blocks: [
        { type: "p", text: "For `L(θ₁, …, θₙ)`, the gradient `∇L` stacks every partial `∂L/∂θᵢ` into a vector — same length and order as the parameters. For squared error with `e = w·x + b − y`: `∇L = [e·x, e]`." },
        { type: "code", code: `import numpy as np\n\ndef grad_numeric(f, theta, h=1e-5):\n    theta = np.asarray(theta, float)\n    g = np.zeros_like(theta)\n    for i in range(len(theta)):\n        step = np.zeros_like(theta); step[i] = h\n        g[i] = (f(theta + step) - f(theta - step)) / (2 * h)\n    return g\n\nx, y = 3.0, 5.0\nL = lambda t: 0.5 * (t[0] * x + t[1] - y) ** 2          # t = [w, b]\ntheta = [2.0, 1.0]\ne = theta[0] * x + theta[1] - y\nprint("numeric ∇L:", grad_numeric(L, theta).round(4), "  analytic [e·x, e]:", [e * x, e])` },
      ],
    },
    {
      id: "geometry",
      title: "Steepest ascent",
      kicker: "Perpendicular to the contours",
      icon: Compass,
      blocks: [
        { type: "p", text: "`∇L` points in the direction of **steepest ascent**; `−∇L` is steepest descent, which gradient descent follows. Its length `||∇L||` is how steep. On a contour map (lines of equal loss), the gradient is perpendicular to the contour through your point." },
        { type: "code", code: `import numpy as np\nimport matplotlib.pyplot as plt\n\nL = lambda w, b: w ** 2 + 3 * b ** 2                     # an elongated bowl\ngrad = lambda w, b: np.array([2 * w, 6 * b])\nW, B = np.meshgrid(np.linspace(-3, 3, 200), np.linspace(-2, 2, 200))\nfig, ax = plt.subplots(figsize=(6.5, 4.3))\nax.contour(W, B, L(W, B), levels=12, cmap="viridis")\nfor w, b in [(2.5, 1.0), (-2, 1.2), (1, -1.5), (-1.5, -0.5)]:\n    g = grad(w, b)\n    ax.quiver(w, b, *(-g / np.linalg.norm(g) * 0.6), angles="xy", scale_units="xy", scale=1, color="#ef4444", width=0.008)\nax.set_aspect("equal"); ax.set_title("−∇L (red) points straight across the contours, downhill")` },
        {
          type: "predict",
          id: "circles",
          prompt: "The loss contours are circles centred on the origin. Which way does `−∇L` point from any position?",
          options: ["Along the circle", "Straight toward the origin", "Straight away from the origin", "It depends on the learning rate"],
          answer: 1,
          explain: "The gradient is perpendicular to the contour and points uphill (outward), so **−∇L points straight at the origin** — the minimum. Descent goes in a straight line toward it.",
        },
      ],
    },
    {
      id: "jacobian",
      title: "Derivative vs gradient vs Jacobian",
      kicker: "Shapes",
      icon: ArrowUpRight,
      blocks: [
        { type: "table", head: ["Object", "When", "Shape"], rows: [["derivative `f'`", "one input, one output", "scalar"], ["gradient `∇f`", "many inputs, one output (a loss)", "vector"], ["Jacobian", "many inputs, many outputs", "matrix"]] },
        { type: "p", text: "A loss is a single number, so training uses a **gradient**. Layers mapping vectors to vectors have Jacobians, which backpropagation multiplies along the way." },
      ],
    },
    {
      id: "zero",
      title: "When the gradient is zero",
      kicker: "Flat — but which kind of flat?",
      icon: Crosshair,
      blocks: [
        { type: "p", text: "`∇L = 0` means every direction looks flat to first order. That can be a **minimum**, a **maximum**, or a **saddle** — the gradient alone can't tell you which." },
        { type: "code", code: `import numpy as np\n\nh = 1e-5\nfor name, f in [("bowl  x² + y²", lambda x, y: x ** 2 + y ** 2), ("saddle x² − y²", lambda x, y: x ** 2 - y ** 2), ("hill −x² − y²", lambda x, y: -x ** 2 - y ** 2)]:\n    g = [(f(h, 0) - f(-h, 0)) / (2 * h), (f(0, h) - f(0, -h)) / (2 * h)]\n    print(f"{name}: ∇f(0,0) = {np.round(g, 6)}  ← zero in every case")` },
        { type: "callout", tone: "interview", text: "“Define the gradient and relate it to a training step.” → The gradient is the vector of partial derivatives of the loss with respect to each parameter; it points uphill. A training step moves the parameters a small amount in the opposite direction: `θ ← θ − α∇L`." },
      ],
    },
  ],

  exercises: [
    {
      id: "numerical_gradient",
      title: "numerical_gradient",
      level: "Easy",
      prompt: "Write `numerical_gradient(f, point, h=1e-5)` returning the central-difference gradient of `f(*point)` as a list of floats rounded to 4 decimals.",
      hint: "Loop over coordinates; nudge one at a time.",
      starter: `def numerical_gradient(f, point, h=1e-5):\n    pass`,
      solution: `def numerical_gradient(f, point, h=1e-5):\n    out = []\n    for i in range(len(point)):\n        up, down = list(point), list(point)\n        up[i] += h\n        down[i] -= h\n        out.append(round((f(*up) - f(*down)) / (2 * h), 4))\n    return out`,
      tests: [
        { call: "numerical_gradient(lambda x, y: x ** 2 + y ** 2, (1, 2))", expected: "[2.0, 4.0]" },
        { call: "numerical_gradient(lambda a, b, c: a * b + c, (2, 3, 7))", expected: "[3.0, 2.0, 1.0]" },
      ],
    },
    {
      id: "grad_norm",
      title: "grad_norm",
      level: "Easy",
      prompt: "Write `grad_norm(g)` returning the L2 length of a gradient vector, rounded to 4 decimals.",
      hint: "`sum(x * x for x in g) ** 0.5`",
      starter: `def grad_norm(g):\n    pass`,
      solution: `def grad_norm(g):\n    return round(float(sum(x * x for x in g) ** 0.5), 4)`,
      tests: [
        { call: "grad_norm([3, 4])", expected: "5.0" },
        { call: "grad_norm([0, 0, 0])", expected: "0.0" },
      ],
    },
    {
      id: "descent_unit",
      title: "descent_unit_vector",
      level: "Medium",
      prompt: "Write `descent_unit_vector(g)` returning the unit vector in the direction of steepest **descent** (`−g / ||g||`), rounded to 3 decimals. For a zero gradient return a list of zeros.",
      hint: "Compute the norm; if 0, return zeros; else `[-x / n for x in g]`.",
      starter: `def descent_unit_vector(g):\n    pass`,
      solution: `def descent_unit_vector(g):\n    n = sum(x * x for x in g) ** 0.5\n    if n == 0:\n        return [0.0 for _ in g]\n    return [round(-x / n, 3) for x in g]`,
      tests: [
        { call: "descent_unit_vector([3, 4])", expected: "[-0.6, -0.8]" },
        { call: "descent_unit_vector([0, 0])", expected: "[0.0, 0.0]" },
      ],
    },
    {
      id: "is_critical",
      title: "is_critical",
      level: "Interview",
      prompt: "Write `is_critical(f, point, tol=1e-6)` returning `True` when every central-difference partial at `point` has absolute value below `tol`.",
      hint: "Compute the numeric gradient (h = 1e-5) and check `all(abs(g) < tol ...)`.",
      starter: `def is_critical(f, point, tol=1e-6):\n    pass`,
      solution: `def is_critical(f, point, tol=1e-6, h=1e-5):\n    for i in range(len(point)):\n        up, down = list(point), list(point)\n        up[i] += h\n        down[i] -= h\n        if abs((f(*up) - f(*down)) / (2 * h)) >= tol:\n            return False\n    return True`,
      tests: [
        { call: "is_critical(lambda x, y: x ** 2 + y ** 2, (0, 0))", expected: "True" },
        { call: "is_critical(lambda x, y: x ** 2 + y ** 2, (1, 0))", expected: "False" },
        { call: "is_critical(lambda x, y: x ** 2 - y ** 2, (0, 0))", expected: "True", label: "a saddle is critical too" },
      ],
    },
  ],

  flashcards: [
    { q: "What is the gradient?", a: "The vector of all partial derivatives of a scalar function, in parameter order." },
    { q: "Which way does the gradient point?", a: "Steepest ascent; −∇L is steepest descent. Its length is the steepness." },
    { q: "How is the gradient related to contour lines?", a: "It's perpendicular to the contour through the current point, pointing toward higher values." },
    { q: "Derivative vs gradient vs Jacobian?", a: "Scalar (1 input → 1 output), vector (n inputs → 1 output), matrix (n inputs → m outputs)." },
    { q: "What does ∇L = 0 tell you?", a: "You're at a critical point — a minimum, maximum or saddle. The gradient alone can't say which." },
  ],

  cheatsheet: `import numpy as np

def grad(f, theta, h=1e-5):
    theta = np.asarray(theta, float); g = np.zeros_like(theta)
    for i in range(len(theta)):
        s = np.zeros_like(theta); s[i] = h
        g[i] = (f(theta + s) - f(theta - s)) / (2 * h)
    return g

f = lambda t: t[0] ** 2 + 3 * t[1] ** 2
g = grad(f, [1.0, 1.0])
print("∇f", g.round(4), "| ||∇f||", round(np.linalg.norm(g), 4), "| descent dir", (-g / np.linalg.norm(g)).round(3))`,

  resources: [
    { group: "Video", label: "Khan Academy — The gradient", href: "https://www.khanacademy.org/math/multivariable-calculus/multivariable-derivatives/partial-derivative-and-gradient-articles/a/the-gradient" },
    { group: "Reading", label: "Mathematics for Machine Learning (free book), ch. 5", href: "https://mml-book.github.io/" },
    { group: "Video", label: "3Blue1Brown — Gradient descent, how neural networks learn", href: "https://www.youtube.com/watch?v=IHZwWFHWa-w" },
  ],
};

export default lesson;
