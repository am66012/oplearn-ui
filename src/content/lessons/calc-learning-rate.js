import { Lightbulb, ChartLineDown, Gauge, Ruler, Timer, Warning } from "@phosphor-icons/react";

/**
 * Lesson: The learning rate — too small (slow), too large (oscillate/diverge), just right, schedules,
 * interaction with feature scaling
 * Source: AMJ/classnotes/calc-learning-rate.md · checklist AMJ/docs/02-math-and-statistics.md → "Calculus — P0"
 */
const lesson = {
  id: "calc-learning-rate",
  phaseId: "math-and-statistics",
  title: "The Learning Rate",
  subtitle: "Too small crawls, too large explodes",
  minutes: 30,
  source: "AMJ/classnotes/calc-learning-rate.md",
  why: ["debugging training that won't converge", "loss that turns into NaN", "learning-rate schedules and warmup", "“what if the learning rate is too large?”"],
  outcomes: [
    "Recognize too-small and too-large learning rates from a loss curve",
    "Explain divergence with the “bowl” picture — and the exact threshold on a quadratic",
    "Use step decay, cosine decay and warmup schedules",
    "Connect feature scaling to learning-rate sensitivity",
  ],

  sections: [
    {
      id: "big-picture",
      title: "The learning rate: the most important knob",
      kicker: "Step size decides success",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "The **learning rate** α sets how big each gradient-descent step is. It's usually the single most important hyperparameter: too small and training crawls; too large and the loss bounces around or explodes to NaN; just right and it drops steadily." },
        { type: "p", text: "Modern training rarely uses a fixed α — **schedules** start larger to make progress and shrink to settle, often with a short **warmup** at the start." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["5 · Classical ML", "`learning_rate` in SGD and gradient boosting (shrinkage)"], ["6 · Deep learning", "optimizer `lr`, schedulers, warmup, LR finder"], ["8 · LLMs", "warmup + cosine decay is the standard recipe"], ["Interviews", "“what happens if the learning rate is too large?”"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Too small → slow; too large → oscillates or diverges.", "On L = θ², GD converges only for 0 < α < 1.", "Loss rising or NaN → cut α by about 10×.", "Schedules: step decay, cosine, warmup, reduce-on-plateau."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["Adam: start around 1e-3 or 3e-4; SGD + momentum usually needs larger values.", "Try a quick sweep on a log scale (1e-4, 3e-4, 1e-3, 3e-3) for a few hundred steps.", "Gradient boosting: smaller learning rate + more trees usually generalizes better.", "Needing a tiny α like 1e-8 often means badly scaled inputs or logits.", "Change one thing at a time: learning rate and batch size interact."] },
        { type: "callout", tone: "interview", text: "“What happens if the learning rate is too large?” → Steps overshoot the minimum; the loss oscillates or grows, possibly to NaN. Lower it, add warmup or gradient clipping, and check input scaling." },
      ],
    },
    {
      id: "compare",
      title: "Too small, too large, about right",
      kicker: "Same loss, three step sizes",
      icon: Gauge,
      blocks: [
        { type: "code", code: `import numpy as np\nimport matplotlib.pyplot as plt\n\ndef run(alpha, steps=25, theta=1.0):\n    path = [theta]\n    for _ in range(steps):\n        theta = theta - alpha * 2 * theta        # L(θ) = θ²\n        path.append(theta)\n    return np.array(path)\n\nfig, axes = plt.subplots(1, 2, figsize=(10, 3.5))\nfor alpha, c in [(0.02, "#94a3b8"), (0.3, "#22c55e"), (0.9, "#f59e0b"), (1.05, "#ef4444")]:\n    p = run(alpha)\n    axes[0].plot(p, "o-", ms=3, color=c, label=f"α = {alpha}")\n    axes[1].plot(p ** 2, color=c, label=f"α = {alpha}")\naxes[0].set_title("θ over steps"); axes[1].set_title("loss over steps (log scale)"); axes[1].set_yscale("log")\nfor ax in axes: ax.legend(fontsize=8); ax.grid(alpha=0.3)\nfig.tight_layout()` },
        { type: "table", head: ["α on L = θ²", "Behaviour"], rows: [["0.02", "creeps toward 0 — too slow for the budget"], ["0.3", "converges quickly"], ["0.9", "overshoots, oscillates side to side, still converges"], ["1.05", "every step overshoots further — **diverges**"]] },
      ],
    },
    {
      id: "large",
      title: "Too large",
      kicker: "Leaping across the bowl",
      icon: Warning,
      blocks: [
        { type: "p", text: "A huge step jumps past where the linear approximation holds — to the opposite wall of the bowl, higher than where you started, then further each time. On `L = θ²` each step multiplies θ by `(1 − 2α)`: it shrinks only if `|1 − 2α| < 1`, i.e. **0 < α < 1**." },
        { type: "list", items: ["Loss **increases** or jumps around.", "Loss becomes **NaN** (overflow).", "Parameters oscillate with growing amplitude."] },
        {
          type: "predict",
          id: "diverge",
          prompt: "Gradient descent on `L(θ) = θ²` from θ = 1 with α = 1.5. What is θ after two steps?",
          options: ["0.25", "−2 then 4", "1, unchanged", "0"],
          answer: 1,
          explain: "Each step multiplies θ by `1 − 2·1.5 = −2`: θ becomes **−2, then 4** — flipping sides and growing. That's divergence.",
        },
        { type: "callout", tone: "interview", text: "“What happens if the learning rate is too large?” → Steps overshoot the minimum; the loss oscillates or grows, possibly to NaN. Fix: lower α (often 10×), add warmup or gradient clipping, and check input scaling." },
      ],
    },
    {
      id: "small",
      title: "Too small",
      kicker: "Correct, but out of budget",
      icon: Timer,
      blocks: [
        { type: "code", code: `def steps_to_converge(alpha, tol=1e-3, theta=1.0, cap=100_000):\n    for k in range(1, cap + 1):\n        theta -= alpha * 2 * theta\n        if abs(theta) < tol:\n            return k\n    return None\n\nfor alpha in [0.001, 0.01, 0.1, 0.4]:\n    print(f"α = {alpha:<6} steps to |θ| < 0.001: {steps_to_converge(alpha)}")` },
        { type: "p", text: "Tiny steps are not wrong math — they're the wrong budget. The loss curve looks almost flat while gradients are healthy." },
      ],
    },
    {
      id: "schedules",
      title: "Schedules",
      kicker: "Big steps early, small steps late",
      icon: ChartLineDown,
      blocks: [
        { type: "code", code: `import numpy as np\nimport matplotlib.pyplot as plt\n\nepochs = np.arange(100)\nstep_decay = 0.1 * 0.5 ** (epochs // 25)\ncosine = 0.001 + 0.5 * (0.1 - 0.001) * (1 + np.cos(np.pi * epochs / 100))\nwarmup = np.where(epochs < 10, 0.1 * (epochs + 1) / 10, cosine)\nfig, ax = plt.subplots(figsize=(7, 3.2))\nfor y, l in [(step_decay, "step decay"), (cosine, "cosine decay"), (warmup, "warmup + cosine")]:\n    ax.plot(epochs, y, label=l)\nax.set_xlabel("epoch"); ax.set_ylabel("learning rate"); ax.legend(); ax.grid(alpha=0.3)` },
        { type: "table", head: ["Schedule", "Behaviour"], rows: [["Step decay", "drop α by a factor every N epochs"], ["Cosine / linear decay", "smoothly shrink toward a floor"], ["Warmup", "start small, ramp up, then decay (standard for transformers)"], ["Reduce on plateau", "drop α when validation loss stalls"]] },
      ],
    },
    {
      id: "scaling",
      title: "Learning rate and scaling",
      kicker: "Same α, different features",
      icon: Ruler,
      blocks: [
        { type: "p", text: "Huge features mean huge partials, so the same α oversteps. Standardizing inputs (or adaptive optimizers like Adam) reduces that sensitivity." },
        { type: "code", code: `import numpy as np\n\nrng = np.random.default_rng(0)\nx_small = rng.normal(size=200); x_big = x_small * 1000          # same data, different units\nfor name, x in [("standardized", x_small), ("unscaled ×1000", x_big)]:\n    y = 2 * x_small                                            # same target\n    w = 0.0\n    with np.errstate(over="ignore", invalid="ignore"):\n        for _ in range(50):\n            w -= 0.1 * np.mean((w * x - y) * x)\n    print(f"{name:15} α=0.1 → w = {w:.4g}")` },
        { type: "callout", tone: "warn", title: "Rules of thumb (not laws)", items: ["Adam: try 1e-3 or 3e-4 first.", "SGD + momentum usually wants a larger α plus a schedule.", "Loss explodes → cut α by 10× and retry.", "Loss crawls → raise α carefully — but first rule out bugs and bad scaling.", "Needing α = 1e-8 usually means badly scaled inputs or logits."] },
      ],
    },
  ],

  exercises: [
    {
      id: "diverges",
      title: "diverges",
      level: "Easy",
      prompt: "Write `diverges(alpha, steps=50)` that runs gradient descent on `L(θ) = θ²` from θ = 1 and returns `True` if `|θ| > 1` at the end.",
      hint: "Repeat `theta -= alpha * 2 * theta`; return `abs(theta) > 1`.",
      starter: `def diverges(alpha, steps=50):\n    pass`,
      solution: `def diverges(alpha, steps=50):\n    theta = 1.0\n    for _ in range(steps):\n        theta -= alpha * 2 * theta\n    return abs(theta) > 1`,
      tests: [
        { call: "diverges(0.1)", expected: "False" },
        { call: "diverges(1.1)", expected: "True" },
        { call: "diverges(0.9)", expected: "False", label: "oscillates but still converges" },
      ],
    },
    {
      id: "steps_to_converge",
      title: "steps_to_converge",
      level: "Easy",
      prompt: "Write `steps_to_converge(alpha, tol=1e-3)` returning how many steps of GD on `L(θ) = θ²` from θ = 1 it takes until `|θ| < tol`, or `None` if it doesn't happen within 10,000 steps.",
      hint: "Loop with a counter; return the counter as soon as `abs(theta) < tol`.",
      starter: `def steps_to_converge(alpha, tol=1e-3):\n    pass`,
      solution: `def steps_to_converge(alpha, tol=1e-3):\n    theta = 1.0\n    for k in range(1, 10_001):\n        theta -= alpha * 2 * theta\n        if abs(theta) < tol:\n            return k\n    return None`,
      tests: [
        { call: "steps_to_converge(0.1)", expected: "31" },
        { call: "steps_to_converge(0.4)", expected: "5" },
        { call: "steps_to_converge(1.1)", expected: "None" },
      ],
    },
    {
      id: "step_decay",
      title: "step_decay",
      level: "Medium",
      prompt: "Write `step_decay(alpha0, drop, every, epoch)` returning `alpha0 · drop^(epoch // every)`, rounded to 6 decimals.",
      hint: "`round(alpha0 * drop ** (epoch // every), 6)`",
      starter: `def step_decay(alpha0, drop, every, epoch):\n    pass`,
      solution: `def step_decay(alpha0, drop, every, epoch):\n    return round(alpha0 * drop ** (epoch // every), 6)`,
      tests: [
        { call: "step_decay(0.1, 0.5, 10, 25)", expected: "0.025" },
        { call: "step_decay(0.1, 0.5, 10, 9)", expected: "0.1" },
      ],
    },
    {
      id: "best_alpha",
      title: "best_alpha",
      level: "Interview",
      prompt: "Write `best_alpha(alphas, steps=20)` returning the α from the list that ends with the smallest `|θ|` after `steps` of GD on `L(θ) = θ²` from θ = 1. Treat non-finite results as infinitely bad.",
      hint: "Run each α; key = `abs(theta)` (use `float('inf')` if it isn't finite); return the min.",
      starter: `import math\n\ndef best_alpha(alphas, steps=20):\n    pass`,
      solution: `import math\n\ndef best_alpha(alphas, steps=20):\n    def final(alpha):\n        theta = 1.0\n        for _ in range(steps):\n            theta -= alpha * 2 * theta\n        return abs(theta) if math.isfinite(theta) else float("inf")\n    return min(alphas, key=final)`,
      tests: [
        { call: "best_alpha([0.01, 0.1, 0.5, 1.2])", expected: "0.5", label: "α = 0.5 reaches 0 in one step" },
        { call: "best_alpha([0.001, 0.2, 2.0])", expected: "0.2" },
      ],
    },
  ],

  flashcards: [
    { q: "What happens if the learning rate is too large?", a: "Steps overshoot the minimum; the loss oscillates or increases, possibly to NaN." },
    { q: "What happens if it's too small?", a: "Training is correct but painfully slow; the loss curve looks flat within the epoch budget." },
    { q: "On L = θ², for which α does gradient descent converge?", a: "0 < α < 1: each step multiplies θ by (1 − 2α), which must have magnitude below 1." },
    { q: "Why use a learning-rate schedule?", a: "Larger steps early make progress; smaller steps later let the parameters settle. Warmup avoids early instability." },
    { q: "You switched to Adam and reused α = 0.1; loss exploded. First fix?", a: "Drop α to Adam's usual range (1e-3 / 3e-4), then check input scaling." },
  ],

  cheatsheet: `def run(alpha, steps=20, theta=1.0):
    for _ in range(steps):
        theta -= alpha * 2 * theta          # L = θ²
    return theta

for a in [0.01, 0.3, 0.9, 1.1]:
    print(f"α={a}: θ after 20 steps = {run(a):.4g}")
step_decay = lambda a0, drop, every, ep: a0 * drop ** (ep // every)
print("step decay at epoch 25:", step_decay(0.1, 0.5, 10, 25))`,

  resources: [
    { group: "Reading", label: "CS231n — Babysitting the learning process", href: "https://cs231n.github.io/neural-networks-3/" },
    { group: "Reading", label: "Dive into Deep Learning — Learning rate scheduling", href: "https://d2l.ai/chapter_optimization/lr-scheduler.html" },
    { group: "Official docs", label: "PyTorch — torch.optim.lr_scheduler", href: "https://pytorch.org/docs/stable/optim.html#how-to-adjust-learning-rate" },
  ],
};

export default lesson;
