import { Lightbulb, ArrowDown, Mountains, Shuffle, StopCircle } from "@phosphor-icons/react";

/**
 * Lesson: Gradient descent — the update rule, a 1D parabola by hand, 2D paths, batch / minibatch / SGD,
 * the local-approximation assumption, stopping criteria
 * Source: AMJ/classnotes/calc-gradient-descent.md · checklist AMJ/docs/02-math-and-statistics.md → "Calculus — P0"
 */
const lesson = {
  id: "calc-gradient-descent",
  phaseId: "math-and-statistics",
  title: "Gradient Descent",
  subtitle: "θ ← θ − α∇L, one small downhill step at a time",
  minutes: 35,
  source: "AMJ/classnotes/calc-gradient-descent.md",
  why: ["how every model is trained", "the classic “walk me through gradient descent” question", "minibatches and epochs", "reading training loops"],
  outcomes: [
    "Apply `θ ← θ − α∇L` by hand on a 1D parabola",
    "Run gradient descent on a 2D loss and read its path",
    "Compare batch, minibatch and stochastic gradient descent",
    "Name practical stopping criteria — and what they don't guarantee",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Gradient descent: how every model trains",
      kicker: "Small steps downhill, repeated",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "**Gradient descent** is the training loop of machine learning: compute the gradient of the loss, take a small step in the opposite direction, repeat. `θ ← θ − α∇L`. Linear regression, logistic regression, neural networks and LLMs all train this way (or with a refined version of it)." },
        { type: "p", text: "In practice you compute the gradient on a small random **minibatch** rather than the whole dataset — far cheaper per step, and the noise even helps." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["5 · Classical ML", "SGDClassifier/SGDRegressor; logistic regression from scratch"], ["6 · Deep learning", "every training loop: forward, loss, backward, `optimizer.step()`"], ["8 · LLMs", "pre-training and fine-tuning are gradient descent at scale"], ["Interviews", "“walk me through gradient descent step by step”"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Update: `θ ← θ − α·∇L(θ)`.", "Batch = all data, minibatch = small random subset (the default), SGD = one example.", "One epoch = one pass over the training data.", "It only sees local slope — the start and step size decide where it ends."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["Shuffle data every epoch so minibatches aren't biased.", "Typical batch sizes: 32–512; larger batches often need a larger learning rate.", "Plot training and validation loss every epoch; stop when validation stops improving.", "Standardize features — gradient descent converges much faster on well-scaled inputs.", "If loss is NaN, lower the learning rate before anything else."] },
        { type: "callout", tone: "interview", text: "“Explain gradient descent on a 1-D parabola.” → For L = θ², the gradient is 2θ; from θ = 4 with α = 0.1 each step multiplies θ by 0.8 (3.2, 2.56, …), sliding to the minimum at 0." },
      ],
    },
    {
      id: "rule",
      title: "The update rule",
      kicker: "Step opposite the gradient",
      icon: ArrowDown,
      blocks: [
        { type: "table", head: ["Symbol", "Meaning"], rows: [["`θ`", "parameters (weights, biases)"], ["`∇L(θ)`", "gradient of the loss at the current θ"], ["`α`", "learning rate (step size), a small positive number"], ["minus sign", "move opposite the gradient to **minimize**"]] },
        { type: "p", text: "One dimension, `L(θ) = θ²`, so `L'(θ) = 2θ`. Start at θ = 4 with α = 0.1:" },
        { type: "code", code: `theta, alpha = 4.0, 0.1\nfor step in range(1, 6):\n    grad = 2 * theta\n    theta = theta - alpha * grad\n    print(f"step {step}: grad {grad:6.3f} → θ = {theta:.4f}   loss {theta ** 2:.4f}")` },
        {
          type: "predict",
          id: "gd-step",
          prompt: "`L(θ) = θ²`, θ = 3, α = 0.25. What is θ after **one** step?",
          options: ["2.25", "1.5", "0.75", "−3"],
          answer: 1,
          explain: "Gradient `2θ = 6`; step `θ − 0.25 × 6 = 3 − 1.5 =` **1.5**. (Each step multiplies θ by `1 − 2α = 0.5`.)",
        },
      ],
    },
    {
      id: "path",
      title: "A path in two dimensions",
      kicker: "Downhill across the contours",
      icon: Mountains,
      blocks: [
        { type: "code", code: `import numpy as np\nimport matplotlib.pyplot as plt\n\nL = lambda p: (p[0] - 3) ** 2 + 2 * (p[1] + 1) ** 2\ngrad = lambda p: np.array([2 * (p[0] - 3), 4 * (p[1] + 1)])\np, alpha, path = np.array([-2.0, 2.0]), 0.1, []\nfor _ in range(40):\n    path.append(p.copy())\n    p = p - alpha * grad(p)\npath = np.array(path)\nprint("end point:", p.round(4), "  loss:", round(L(p), 6))\n\nX, Y = np.meshgrid(np.linspace(-3, 5, 200), np.linspace(-3, 3, 200))\nfig, ax = plt.subplots(figsize=(6.5, 4))\nax.contour(X, Y, L([X, Y]), levels=15, cmap="viridis")\nax.plot(path[:, 0], path[:, 1], "o-", color="#ef4444", ms=3)\nax.scatter([3], [-1], marker="*", s=200, color="black", zorder=5)\nax.set_title("Gradient descent from (−2, 2) to the minimum (3, −1)")` },
        { type: "p", text: "Big steps where the slope is steep, smaller ones near the minimum — the gradient shrinks, so the steps shrink automatically." },
      ],
    },
    {
      id: "batches",
      title: "Batch, minibatch, stochastic",
      kicker: "Which data goes into each gradient",
      icon: Shuffle,
      blocks: [
        { type: "table", head: ["Name", "Gradient computed on", "Trade-off"], rows: [["Batch GD", "the full training set", "stable, expensive per step"], ["Minibatch GD", "a small random batch (32–512)", "the practical default"], ["Stochastic GD", "one example", "noisy, cheap; noise can help escape shallow traps"]] },
        { type: "code", code: `import numpy as np\n\nrng = np.random.default_rng(0)\nX = rng.normal(size=1000); y = 3 * X + 2 + rng.normal(scale=0.5, size=1000)\n\ndef train(batch_size, epochs=5, alpha=0.05):\n    w = b = 0.0\n    updates = 0\n    for _ in range(epochs):\n        idx = rng.permutation(len(X))\n        for s in range(0, len(X), batch_size):\n            j = idx[s:s + batch_size]\n            e = w * X[j] + b - y[j]\n            w -= alpha * np.mean(e * X[j]); b -= alpha * np.mean(e)\n            updates += 1\n    return round(float(w), 3), round(float(b), 3), updates\n\nfor bs in [1000, 32, 1]:\n    w, b, n = train(bs)\n    print(f"batch size {bs:>4}: {n:>4} updates in 5 epochs → w = {w}, b = {b}   (true 3, 2)")` },
        { type: "callout", tone: "interview", text: "“Why minibatches instead of the full dataset?” → Each step is far cheaper and fits GPU memory, you get many updates per epoch, and the gradient noise acts as mild regularization and helps escape flat regions. Full batch gives cleaner but much slower progress." },
      ],
    },
    {
      id: "stopping",
      title: "Assumptions and stopping",
      kicker: "Local information only",
      icon: StopCircle,
      blocks: [
        { type: "p", text: "The gradient is a **local** linear approximation. A tiny step reduces the loss; a huge step can leave the region where that holds and increase it (next lesson). Gradient descent doesn't know the global shape — whether you reach the best minimum depends on the surface and the steps." },
        { type: "list", items: ["Stop after a maximum number of epochs.", "**Early stopping:** validation loss stops improving.", "The gradient norm `||∇L||` becomes tiny.", "Training loss plateaus.", "None of these guarantees a global minimum — they're practical exits."] },
      ],
    },
  ],

  exercises: [
    {
      id: "gd_parabola",
      title: "gd_path",
      level: "Easy",
      prompt: "For `L(θ) = θ²`, write `gd_path(theta, alpha, steps)` returning the list of θ values **after** each step, rounded to 3 decimals.",
      hint: "Repeat `theta -= alpha * 2 * theta` and append `round(theta, 3)`.",
      starter: `def gd_path(theta, alpha, steps):\n    pass`,
      solution: `def gd_path(theta, alpha, steps):\n    out = []\n    for _ in range(steps):\n        theta = theta - alpha * 2 * theta\n        out.append(round(theta, 3))\n    return out`,
      tests: [
        { call: "gd_path(4, 0.1, 3)", expected: "[3.2, 2.56, 2.048]" },
        { call: "gd_path(3, 0.25, 2)", expected: "[1.5, 0.75]" },
      ],
    },
    {
      id: "gd_minimize",
      title: "gd_minimize",
      level: "Medium",
      prompt: "Write `gd_minimize(grad, theta0, alpha, steps)` for a vector `theta0` (list): apply `θ ← θ − α·grad(θ)` `steps` times and return θ as a list rounded to 3 decimals.",
      hint: "Use NumPy arrays: `theta = theta - alpha * np.asarray(grad(theta))`.",
      starter: `import numpy as np\n\ndef gd_minimize(grad, theta0, alpha, steps):\n    pass`,
      solution: `import numpy as np\n\ndef gd_minimize(grad, theta0, alpha, steps):\n    theta = np.asarray(theta0, float)\n    for _ in range(steps):\n        theta = theta - alpha * np.asarray(grad(theta), float)\n    return [round(float(v), 3) for v in theta]`,
      tests: [
        { call: "gd_minimize(lambda t: [2 * (t[0] - 3), 2 * (t[1] + 1)], [0, 0], 0.1, 200)", expected: "[3.0, -1.0]" },
        { call: "gd_minimize(lambda t: [2 * t[0]], [5], 0.5, 1)", expected: "[0.0]", label: "α = 0.5 on θ² jumps straight to 0" },
      ],
    },
    {
      id: "linear_fit",
      title: "fit_line",
      level: "Medium",
      prompt: "Write `fit_line(xs, ys, alpha=0.1, epochs=500)` that fits `y ≈ w·x + b` with **full-batch** gradient descent on the mean of `½(w·x + b − y)²`, starting at `w = b = 0`. Return `(w, b)` rounded to 2 decimals.",
      hint: "Each epoch: `e = w*xs + b - ys`; `w -= alpha * mean(e*xs)`; `b -= alpha * mean(e)`.",
      starter: `import numpy as np\n\ndef fit_line(xs, ys, alpha=0.1, epochs=500):\n    pass`,
      solution: `import numpy as np\n\ndef fit_line(xs, ys, alpha=0.1, epochs=500):\n    xs, ys = np.asarray(xs, float), np.asarray(ys, float)\n    w = b = 0.0\n    for _ in range(epochs):\n        e = w * xs + b - ys\n        w, b = w - alpha * np.mean(e * xs), b - alpha * np.mean(e)\n    return round(float(w), 2), round(float(b), 2)`,
      tests: [
        { call: "fit_line([0, 1, 2, 3], [1, 3, 5, 7])", expected: "(2.0, 1.0)" },
      ],
    },
    {
      id: "minibatches",
      title: "minibatches",
      level: "Interview",
      prompt: "Write `minibatches(n, batch_size, seed=0)` returning a list of index lists that covers `range(n)` exactly once in a shuffled order (`np.random.default_rng(seed).permutation(n)`); the last batch may be smaller.",
      hint: "Permute, then slice in chunks of `batch_size`; convert each chunk to a list of ints.",
      starter: `import numpy as np\n\ndef minibatches(n, batch_size, seed=0):\n    pass`,
      solution: `import numpy as np\n\ndef minibatches(n, batch_size, seed=0):\n    idx = np.random.default_rng(seed).permutation(n)\n    return [[int(i) for i in idx[s:s + batch_size]] for s in range(0, n, batch_size)]`,
      tests: [
        { call: "[len(b) for b in minibatches(10, 3)]", expected: "[3, 3, 3, 1]" },
        { call: "sorted(i for b in minibatches(10, 3) for i in b) == list(range(10))", expected: "True", label: "every example exactly once" },
        { call: "minibatches(10, 3, seed=1) != minibatches(10, 3, seed=2)", expected: "True", label: "shuffled" },
      ],
    },
  ],

  flashcards: [
    { q: "Write the gradient descent update.", a: "θ ← θ − α·∇L(θ): move opposite the gradient by a step scaled by the learning rate." },
    { q: "Walk through GD on L(θ) = θ² from θ = 4, α = 0.1.", a: "Gradient 2θ = 8 → θ = 3.2; then 6.4 → 2.56; then 2.048 … each step multiplies θ by 0.8, converging to 0." },
    { q: "Batch vs minibatch vs SGD?", a: "Gradient on all data (stable, slow), on a small random batch (default), on one example (noisy, cheap)." },
    { q: "Why minibatches in deep learning?", a: "Cheaper steps that fit in memory, many updates per epoch, and helpful noise." },
    { q: "Does stopping when ||∇L|| is tiny guarantee the global minimum?", a: "No — you could be at a local minimum, a saddle or a plateau. Stopping rules are practical exits." },
  ],

  cheatsheet: `import numpy as np

theta, alpha = 4.0, 0.1
for _ in range(3):
    theta -= alpha * 2 * theta                  # L = θ²
print("θ after 3 steps:", round(theta, 3))

rng = np.random.default_rng(0)
X = rng.normal(size=500); y = 3 * X + 2
w = b = 0.0
for _ in range(200):
    e = w * X + b - y
    w -= 0.1 * np.mean(e * X); b -= 0.1 * np.mean(e)
print("fit:", round(w, 3), round(b, 3))`,

  resources: [
    { group: "Video", label: "3Blue1Brown — Gradient descent, how neural networks learn", href: "https://www.youtube.com/watch?v=IHZwWFHWa-w" },
    { group: "Reading", label: "Google ML Crash Course — Gradient descent", href: "https://developers.google.com/machine-learning/crash-course/linear-regression/gradient-descent" },
    { group: "Reading", label: "Dive into Deep Learning — Optimization algorithms", href: "https://d2l.ai/chapter_optimization/index.html" },
  ],
};

export default lesson;
