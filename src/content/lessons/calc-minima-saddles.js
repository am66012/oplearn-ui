import { Lightbulb, Horse, MapPin, Mountains, Path, Question } from "@phosphor-icons/react";

/**
 * Lesson: Local minima, saddle points, global minimum — critical points, local vs global (θ⁴ − θ²),
 * saddles (x² − y²), plateaus and vanishing gradients, what practitioners do
 * Source: AMJ/classnotes/calc-minima-saddles.md · checklist AMJ/docs/02-math-and-statistics.md → "Calculus — P0"
 */
const QUARTIC = `f = lambda t: t ** 4 - t ** 2\ndf = lambda t: 4 * t ** 3 - 2 * t\n`;

const lesson = {
  id: "calc-minima-saddles",
  phaseId: "math-and-statistics",
  title: "Local Minima, Saddles & the Global Minimum",
  subtitle: "Where gradient descent can stop — and why it usually isn't a bad local minimum",
  minutes: 35,
  source: "AMJ/classnotes/calc-minima-saddles.md",
  why: ["“GD got stuck in a local minimum” discussions", "training that stalls", "random restarts and initialization", "deep-learning optimization intuition"],
  outcomes: [
    "Classify critical points: local minimum, maximum, saddle, global minimum",
    "Show how the starting point decides which valley gradient descent ends in",
    "Explain saddles and plateaus, and why high-dimensional nets meet them often",
    "List what practitioners do instead of proving a global minimum",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Where training can stop",
      kicker: "Valleys, passes and plateaus",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "Gradient descent stops where the gradient is (nearly) zero — but not every flat point is the best answer. It might be a **local minimum** (a valley, maybe not the deepest), a **saddle point** (a mountain pass: down in some directions, up in others) or a **plateau** (a wide flat region where progress stalls)." },
        { type: "p", text: "In deep learning, bad local minima turn out to be rarer than feared; saddles and plateaus are the usual culprits, and noise, momentum and good architectures help escape them." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["5 · Classical ML", "convex models have no bad minima; trees/boosting aren't gradient-based"], ["6 · Deep learning", "initialization, momentum, residuals and normalization shape the landscape"], ["10 · System design", "multiple training runs/seeds and validation-based model selection"], ["Interviews", "“GD got stuck in a local minimum — what do you check?”"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Critical point: gradient = 0 (minimum, maximum or saddle).", "Local minimum ≠ global minimum in non-convex losses.", "Saddle: flat but with a downhill direction — a nudge escapes it.", "Plateaus and vanishing gradients stall progress without being minima."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["If loss is stuck, check learning rate and scaling before blaming local minima.", "Try several random seeds; compare validation scores, not training loss.", "Momentum and Adam roll through flat regions and shallow bumps.", "Minibatch noise is a feature: it helps escape saddles.", "Use ReLU-family activations and residual connections to avoid plateaus from vanishing gradients."] },
        { type: "callout", tone: "interview", text: "“Define local minimum, global minimum and saddle in ML terms.” → A local minimum is lower than nearby weights; the global minimum is the lowest loss anywhere; a saddle has zero gradient but slopes down in some direction — descent can escape it." },
      ],
    },
    {
      id: "critical",
      title: "Critical points",
      kicker: "Where ∇L = 0",
      icon: MapPin,
      blocks: [
        { type: "table", head: ["Type", "Picture", "Nearby loss"], rows: [["Local minimum", "bottom of a valley", "every nearby point is higher"], ["Local maximum", "top of a hill", "every nearby point is lower"], ["Saddle", "mountain pass", "up in some directions, down in others"], ["Global minimum", "lowest point anywhere", "nothing in the whole space is lower"]] },
      ],
    },
    {
      id: "local-global",
      title: "Local vs global",
      kicker: "The start decides the valley",
      icon: Mountains,
      blocks: [
        { type: "p", text: "`L(θ) = θ⁴ − θ²` has a local maximum at 0 and two minima at ±0.707. Gradient descent rolls into whichever valley is downhill from where it starts — and if it starts exactly on the hill top, the gradient is 0 and it never moves." },
        { type: "code", code: `import numpy as np\nimport matplotlib.pyplot as plt\n\n${QUARTIC}\ndef descend(t, alpha=0.05, steps=300):\n    for _ in range(steps):\n        t -= alpha * df(t)\n    return t\n\nfor start in [1.5, 0.3, -0.2, 0.0]:\n    print(f"start {start:+.1f} → ends at {descend(start):+.3f}")\nxs = np.linspace(-1.4, 1.4, 300)\nplt.figure(figsize=(6.5, 3.2)); plt.plot(xs, f(xs), color="#6366f1")\nplt.scatter([-0.7071, 0.7071, 0], [f(-0.7071), f(0.7071), 0], color=["#22c55e", "#22c55e", "#ef4444"], zorder=5)\nplt.title("θ⁴ − θ²: two minima (green), a local maximum (red)"); plt.grid(alpha=0.3)` },
        { type: "callout", tone: "info", text: "Here both valleys are equally deep. In nastier losses one is deeper, and a bad start settles in the shallow one. **Convex** losses (next lesson) can't have this problem — every local minimum is global." },
      ],
    },
    {
      id: "saddle",
      title: "Saddle points",
      kicker: "Flat, but not a valley",
      icon: Horse,
      blocks: [
        { type: "p", text: "`f(x, y) = x² − y²`: a valley along x, a hill along y. At the origin the gradient is 0, but it isn't a minimum. Gradient descent can **slow down** near a saddle (tiny gradient) and then slip away along the downhill direction — any tiny nudge, like minibatch noise, is enough." },
        { type: "code", code: `import numpy as np\n\ndef descend_saddle(y0, steps=60, alpha=0.1):\n    x, y = 1.0, y0\n    for _ in range(steps):\n        x, y = x - alpha * 2 * x, y + alpha * 2 * y     # gradient of x² − y² is (2x, −2y)\n    return round(x, 4), round(y, 4)\n\nprint("start exactly on the ridge (y = 0):    ", descend_saddle(0.0), " ← parks at the saddle")\nprint("start a hair off the ridge (y = 1e-6): ", descend_saddle(1e-6), " ← escapes downhill in y")` },
        { type: "p", text: "In high dimensions most critical points of neural-net losses appear to be saddles rather than bad local minima: with millions of directions, it's unlikely that **all** of them curve upward at once." },
        {
          type: "predict",
          id: "saddle-q",
          prompt: "At a saddle point, what is the gradient?",
          options: ["Large, pointing downhill", "Zero", "Undefined", "Equal to the Hessian"],
          answer: 1,
          explain: "A saddle is a **critical point**: the gradient is zero. What makes it a saddle is mixed curvature — up in some directions, down in others.",
        },
      ],
    },
    {
      id: "plateaus",
      title: "Plateaus and vanishing gradients",
      kicker: "Stalled, not stuck",
      icon: Question,
      blocks: [
        { type: "p", text: "A **plateau** is a region where the gradient is near zero over a wide area. Progress stalls, and tiny learning rates make it worse. Vanishing gradients in deep sigmoid networks are a plateau story: local derivatives below 1 multiply (chain rule) into almost nothing." },
        { type: "code", code: `import numpy as np\n\nsig = lambda z: 1 / (1 + np.exp(-z))\nfor depth in [1, 5, 10, 20]:\n    grad = 0.25 ** depth          # sigmoid'(z) ≤ 0.25, multiplied once per layer\n    print(f"{depth:2} sigmoid layers: gradient factor ≤ {grad:.2e}")` },
      ],
    },
    {
      id: "practice",
      title: "What practitioners do",
      kicker: "Validation, not proofs",
      icon: Path,
      blocks: [
        { type: "list", items: ["**Random init and several runs** — different starts, different valleys.", "**Minibatch noise** — jitter that escapes shallow traps and saddles.", "**Momentum / Adam** — keep moving through flat-ish regions.", "**Architecture**: residual connections, normalization, good init reshape the landscape.", "**Early stopping on validation** — a non-global training minimum can generalize well."] },
        { type: "callout", tone: "interview", text: "“GD failed because it got stuck in a local minimum.” → Ask: is the loss actually flat, or still decreasing slowly? Is it a saddle/plateau? What are the learning rate, initialization and scaling? Does a different seed or optimizer help? Is validation performance the real problem?" },
      ],
    },
  ],

  exercises: [
    {
      id: "classify_2d",
      title: "classify_critical_2d",
      level: "Medium",
      prompt: "Write `classify_critical_2d(f, x, y, h=1e-3)` for a critical point of `f(x, y)`: build the 2×2 Hessian with central second differences, then return `\"minimum\"` if both eigenvalues > 0, `\"maximum\"` if both < 0, `\"saddle\"` if they have opposite signs.",
      hint: "`fxx = (f(x+h,y) - 2f(x,y) + f(x-h,y))/h²`, similarly `fyy`; `fxy = (f(x+h,y+h) - f(x+h,y-h) - f(x-h,y+h) + f(x-h,y-h)) / (4h²)`; `np.linalg.eigvalsh`.",
      starter: `import numpy as np\n\ndef classify_critical_2d(f, x, y, h=1e-3):\n    pass`,
      solution: `import numpy as np\n\ndef classify_critical_2d(f, x, y, h=1e-3):\n    fxx = (f(x + h, y) - 2 * f(x, y) + f(x - h, y)) / h ** 2\n    fyy = (f(x, y + h) - 2 * f(x, y) + f(x, y - h)) / h ** 2\n    fxy = (f(x + h, y + h) - f(x + h, y - h) - f(x - h, y + h) + f(x - h, y - h)) / (4 * h ** 2)\n    ev = np.linalg.eigvalsh(np.array([[fxx, fxy], [fxy, fyy]]))\n    if (ev > 0).all():\n        return "minimum"\n    if (ev < 0).all():\n        return "maximum"\n    return "saddle"`,
      tests: [
        { call: "classify_critical_2d(lambda x, y: x ** 2 + y ** 2, 0, 0)", expected: "'minimum'" },
        { call: "classify_critical_2d(lambda x, y: -(x ** 2) - y ** 2, 0, 0)", expected: "'maximum'" },
        { call: "classify_critical_2d(lambda x, y: x ** 2 - y ** 2, 0, 0)", expected: "'saddle'" },
      ],
    },
    {
      id: "grid_minima",
      title: "grid_local_minima",
      level: "Easy",
      prompt: "Write `grid_local_minima(f, xs)` returning the grid points (rounded to 2 decimals) where `f` is strictly lower than both neighbours.",
      hint: "Loop `i` from 1 to `len(xs) - 2`; compare `f(xs[i])` with `f(xs[i-1])` and `f(xs[i+1])`.",
      starter: `import numpy as np\n\ndef grid_local_minima(f, xs):\n    pass`,
      solution: `import numpy as np\n\ndef grid_local_minima(f, xs):\n    xs = list(xs)\n    return [round(float(xs[i]), 2) for i in range(1, len(xs) - 1) if f(xs[i]) < f(xs[i - 1]) and f(xs[i]) < f(xs[i + 1])]`,
      tests: [
        { call: "grid_local_minima(lambda t: t ** 4 - t ** 2, np.linspace(-1.5, 1.5, 301))", expected: "[-0.71, 0.71]" },
        { call: "grid_local_minima(lambda t: (t - 1) ** 2, np.linspace(-3, 3, 61))", expected: "[1.0]" },
      ],
    },
    {
      id: "gd_endpoint",
      title: "gd_endpoint",
      level: "Medium",
      prompt: "Write `gd_endpoint(start, alpha=0.05, steps=500)` running gradient descent on `L(θ) = θ⁴ − θ²` (gradient `4θ³ − 2θ`) and returning the final θ rounded to 2 decimals.",
      hint: "Loop `theta -= alpha * (4 * theta**3 - 2 * theta)`.",
      starter: `def gd_endpoint(start, alpha=0.05, steps=500):\n    pass`,
      solution: `def gd_endpoint(start, alpha=0.05, steps=500):\n    theta = float(start)\n    for _ in range(steps):\n        theta -= alpha * (4 * theta ** 3 - 2 * theta)\n    return round(theta, 2)`,
      tests: [
        { call: "gd_endpoint(1.5)", expected: "0.71" },
        { call: "gd_endpoint(-0.3)", expected: "-0.71" },
        { call: "gd_endpoint(0.0)", expected: "0.0", label: "starting on the hill top: zero gradient, no movement" },
      ],
    },
    {
      id: "escapes",
      title: "escapes_saddle",
      level: "Interview",
      prompt: "Write `escapes_saddle(y0, steps=100, alpha=0.1)`: run gradient descent on `f(x, y) = x² − y²` from `(1, y0)` and return `True` if `|y| > 1` at the end (it slid off the saddle).",
      hint: "The gradient is `(2x, −2y)`: `x -= alpha*2*x`, `y -= alpha*(-2*y)`.",
      starter: `def escapes_saddle(y0, steps=100, alpha=0.1):\n    pass`,
      solution: `def escapes_saddle(y0, steps=100, alpha=0.1):\n    x, y = 1.0, float(y0)\n    for _ in range(steps):\n        x, y = x - alpha * 2 * x, y - alpha * (-2 * y)\n    return abs(y) > 1`,
      tests: [
        { call: "escapes_saddle(0.0)", expected: "False", label: "exactly on the ridge: stuck at the saddle" },
        { call: "escapes_saddle(1e-6)", expected: "True", label: "a tiny nudge is enough" },
      ],
    },
  ],

  flashcards: [
    { q: "Local minimum vs global minimum?", a: "A local minimum is lower than its neighbourhood; the global minimum is the lowest value anywhere." },
    { q: "What is a saddle point?", a: "A critical point (zero gradient) where the surface curves up in some directions and down in others — not a minimum." },
    { q: "Why are saddles more common than bad local minima in deep nets?", a: "With millions of directions it's unlikely all curve upward at once; most flat points have some downhill direction." },
    { q: "What helps gradient descent escape saddles and plateaus?", a: "Minibatch noise, momentum/Adam, good initialization and architectures (residuals, normalization)." },
    { q: "Someone blames a local minimum for bad training. What do you ask?", a: "Is the loss really flat or just slow? Learning rate, init, scaling? Different seeds/optimizers? Is validation the real issue?" },
  ],

  cheatsheet: `f = lambda t: t ** 4 - t ** 2
df = lambda t: 4 * t ** 3 - 2 * t
def descend(t, a=0.05, n=300):
    for _ in range(n): t -= a * df(t)
    return round(t, 3)
print({s: descend(s) for s in [1.5, 0.3, -0.2, 0.0]})
x, y = 1.0, 1e-6                                    # saddle x² − y²
for _ in range(60): x, y = x - 0.2 * x, y + 0.2 * y
print("saddle escape:", round(x, 4), round(y, 4))`,

  resources: [
    { group: "Reading", label: "Dauphin et al. — Saddle points in high-dimensional optimization", href: "https://arxiv.org/abs/1406.2572" },
    { group: "Reading", label: "Dive into Deep Learning — Optimization and deep learning", href: "https://d2l.ai/chapter_optimization/optimization-intro.html" },
    { group: "Video", label: "3Blue1Brown — Gradient descent, how neural networks learn", href: "https://www.youtube.com/watch?v=IHZwWFHWa-w" },
  ],
};

export default lesson;
