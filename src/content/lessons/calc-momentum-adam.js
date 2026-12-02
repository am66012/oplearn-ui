import { Lightbulb, Lightning, Rocket, Scales, Sliders, Waves } from "@phosphor-icons/react";

/**
 * Lesson: Momentum and Adam — velocity, narrow valleys and zigzags, adaptive learning rates (AdaGrad, RMSProp),
 * Adam's two moments and bias correction, Adam vs SGD + momentum
 * Source: AMJ/classnotes/calc-momentum-adam.md · checklist AMJ/docs/02-math-and-statistics.md → "Calculus — P0"
 */
const VALLEY = `import numpy as np\n\nL = lambda p: 0.5 * (p[0] ** 2 + 50 * p[1] ** 2)      # long, narrow valley ("taco shell")\ngrad = lambda p: np.array([p[0], 50 * p[1]])\n`;

const lesson = {
  id: "calc-momentum-adam",
  phaseId: "math-and-statistics",
  title: "Momentum & Adam",
  subtitle: "Velocity and per-parameter step sizes",
  minutes: 40,
  source: "AMJ/classnotes/calc-momentum-adam.md",
  why: ["choosing an optimizer", "torch.optim.SGD(momentum=0.9) and Adam", "zigzagging, slow training", "“explain Adam in three sentences”"],
  outcomes: [
    "Explain momentum with the ball-in-a-valley picture",
    "Show why plain gradient descent zigzags in narrow valleys",
    "Describe adaptive learning rates: AdaGrad, RMSProp and Adam",
    "Compare Adam with SGD + momentum honestly",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Optimizers: smarter steps than plain gradient descent",
      kicker: "Momentum, RMSProp, Adam",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "Plain gradient descent struggles in narrow valleys (it zigzags) and treats every parameter the same. **Momentum** adds velocity, smoothing the path and speeding up along consistent directions. **Adaptive** methods (RMSProp, Adam) give each parameter its own step size based on its recent gradients." },
        { type: "p", text: "**Adam** combines both and is the default optimizer for most deep learning and almost all LLM training. SGD with momentum remains a strong, sometimes better-generalizing choice for vision." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["6 · Deep learning", "`torch.optim.SGD(momentum=0.9)` vs `torch.optim.Adam`/`AdamW`"], ["7 · NLP/CV", "AdamW + warmup for transformers; SGD + momentum for many CNNs"], ["8 · LLMs", "AdamW is the standard for pre-training and fine-tuning"], ["Interviews", "“explain Adam in three sentences”"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Momentum: `v ← βv + ∇L`, `θ ← θ − αv` (β ≈ 0.9).", "Adaptive: divide each step by the root of recent squared gradients.", "Adam = momentum + RMSProp + bias correction.", "Defaults: β₁ = 0.9, β₂ = 0.999, α = 1e-3."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["Prefer **AdamW** (decoupled weight decay) over Adam + L2 for regularization.", "Don't reuse an SGD learning rate (like 0.1) with Adam — it often explodes.", "Adam needs two extra buffers per parameter — memory matters for big models.", "Pair any optimizer with a learning-rate schedule for best results.", "If Adam overfits or generalizes worse, try tuned SGD + momentum with a schedule."] },
        { type: "callout", tone: "interview", text: "“Explain Adam in three sentences.” → It keeps moving averages of gradients and of squared gradients; it divides the smoothed gradient by the root of the squared average so each parameter gets its own step size; and it bias-corrects both averages early in training." },
      ],
    },
    {
      id: "momentum",
      title: "Momentum",
      kicker: "A ball with inertia",
      icon: Rocket,
      blocks: [
        { type: "p", text: "Momentum keeps a velocity: `v ← β·v + ∇L`, then `θ ← θ − α·v`, with `β ≈ 0.9`. Velocity builds up when gradients keep pointing the same way and cancels out when they flip sign every step." },
        { type: "list", items: ["Faster progress along consistent directions.", "Dampens oscillation across a valley.", "Rolls through shallow bumps and some saddle regions.", "Costs one extra buffer the size of the parameters; still one global α."] },
      ],
    },
    {
      id: "valley",
      title: "Why narrow valleys hurt plain GD",
      kicker: "Zigzag vs glide",
      icon: Waves,
      blocks: [
        { type: "p", text: "In a long, narrow valley the gradient is huge across the valley and tiny along it. Plain gradient descent bounces wall to wall and creeps forward. Momentum cancels the side-to-side flips and accumulates the forward motion." },
        { type: "code", code: `${VALLEY}import matplotlib.pyplot as plt\n\ndef run(beta, alpha=0.035, steps=60, start=(-9.0, 1.0)):\n    p, v, path = np.array(start), np.zeros(2), []\n    for _ in range(steps):\n        path.append(p.copy())\n        v = beta * v + grad(p)\n        p = p - alpha * v\n    return np.array(path)\n\nsgd, mom = run(beta=0.0), run(beta=0.9)\nprint(f"after 60 steps — plain GD loss {L(sgd[-1]):.4f}   momentum loss {L(mom[-1]):.4f}")\nX, Y = np.meshgrid(np.linspace(-10, 2, 300), np.linspace(-1.5, 1.5, 200))\nfig, ax = plt.subplots(figsize=(8, 3.4))\nax.contour(X, Y, L([X, Y]), levels=20, cmap="viridis", alpha=0.6)\nax.plot(sgd[:, 0], sgd[:, 1], "o-", ms=2, color="#ef4444", label="plain GD (zigzag)")\nax.plot(mom[:, 0], mom[:, 1], "o-", ms=2, color="#22c55e", label="momentum β=0.9")\nax.legend(); ax.set_title("Same α, same start, 60 steps")` },
        {
          type: "predict",
          id: "momentum-step",
          prompt: "Momentum with `v = 0`, gradient `2`, `α = 0.1`, `β = 0.9`. After one step from θ = 1, what are `v` and θ?",
          options: ["v = 2, θ = 0.8", "v = 1.8, θ = 0.82", "v = 0.2, θ = 0.98", "v = 2, θ = 0.98"],
          answer: 0,
          explain: "`v = 0.9·0 + 2 = 2`, then `θ = 1 − 0.1·2 =` **0.8**. Momentum only differs from plain GD once a velocity has built up.",
        },
      ],
    },
    {
      id: "adaptive",
      title: "Adaptive learning rates",
      kicker: "A step size per parameter",
      icon: Sliders,
      blocks: [
        { type: "p", text: "Different parameters may need different step sizes: a weight that rarely gets a gradient should move more when a signal appears; one with huge, noisy gradients should move less." },
        { type: "table", head: ["Method", "Idea"], rows: [["AdaGrad", "divide each coordinate's step by the root of its accumulated squared gradients — can shrink too much over long runs"], ["RMSProp", "use a moving average of squared gradients instead, so the scaling stays fresh"], ["Adam", "momentum-style first moment + RMSProp-style second moment + bias correction"]] },
      ],
    },
    {
      id: "adam",
      title: "Adam",
      kicker: "Two moving averages",
      icon: Lightning,
      blocks: [
        { type: "p", text: "`m ← β₁m + (1−β₁)∇L` (mean gradient), `v ← β₂v + (1−β₂)(∇L)²` (mean squared gradient), bias-correct both (`m̂ = m / (1−β₁ᵗ)`, `v̂ = v / (1−β₂ᵗ)`), then step `α · m̂ / (√v̂ + ε)`. Defaults: β₁ = 0.9, β₂ = 0.999, α = 1e-3." },
        { type: "code", code: `import numpy as np\n\ndef adam_step(theta, m, v, g, t, alpha=1e-3, b1=0.9, b2=0.999, eps=1e-8):\n    m = b1 * m + (1 - b1) * g\n    v = b2 * v + (1 - b2) * g ** 2\n    m_hat, v_hat = m / (1 - b1 ** t), v / (1 - b2 ** t)\n    return theta - alpha * m_hat / (np.sqrt(v_hat) + eps), m, v\n\n# two parameters whose gradients differ by 10,000×\ng = np.array([100.0, 0.01])\ntheta, m, v = np.zeros(2), np.zeros(2), np.zeros(2)\nnew_theta, m, v = adam_step(theta, m, v, g, t=1)\nprint("plain GD step (α=1e-3):", -1e-3 * g)\nprint("Adam step:              ", new_theta.round(6), " ← each coordinate moves ≈ α")` },
        { type: "callout", tone: "interview", text: "“Explain Adam in three sentences.” → Adam keeps a moving average of gradients (like momentum) and of squared gradients. It divides the smoothed gradient by the root of the squared average, so each parameter gets its own step size — large where gradients are small, small where they're large. Bias correction fixes the averages' start-up toward zero." },
      ],
    },
    {
      id: "compare",
      title: "Adam vs SGD + momentum",
      kicker: "No universal winner",
      icon: Scales,
      blocks: [
        { type: "table", head: ["", "SGD + momentum", "Adam"], rows: [["Per-parameter scaling", "no (one α)", "yes"], ["Memory", "velocity", "velocity + second moment"], ["Typical use", "vision baselines, many from-scratch CNNs", "default for NLP, transformers, quick starts"], ["Tuning", "usually needs an LR schedule", "still needs an LR, more forgiving at first"], ["Generalization", "sometimes better final results in vision", "sometimes worse than tuned SGD; it depends"]] },
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Reusing an SGD learning rate (e.g. 0.1) with Adam — it often explodes.", "Saying “Adam is always better” — tuned SGD + momentum can match or beat it.", "Aggressive α and β together with momentum — overshooting.", "Forgetting Adam's extra memory (two buffers per parameter)."] },
      ],
    },
  ],

  exercises: [
    {
      id: "momentum_step",
      title: "momentum_step",
      level: "Easy",
      prompt: "Write `momentum_step(theta, v, grad, alpha, beta)` returning `(theta_new, v_new)` with `v_new = beta·v + grad` and `theta_new = theta − alpha·v_new`, both rounded to 4 decimals.",
      hint: "Update `v` first, then `theta`.",
      starter: `def momentum_step(theta, v, grad, alpha, beta):\n    pass`,
      solution: `def momentum_step(theta, v, grad, alpha, beta):\n    v = beta * v + grad\n    return round(theta - alpha * v, 4), round(v, 4)`,
      tests: [
        { call: "momentum_step(1.0, 0.0, 2.0, 0.1, 0.9)", expected: "(0.8, 2.0)" },
        { call: "momentum_step(0.8, 2.0, 2.0, 0.1, 0.9)", expected: "(0.42, 3.8)", label: "velocity builds up" },
      ],
    },
    {
      id: "adam_step",
      title: "adam_step",
      level: "Medium",
      prompt: "Write `adam_step(theta, m, v, g, t, alpha=0.001, b1=0.9, b2=0.999, eps=1e-8)` for scalars, returning `(theta, m, v)` after one Adam update with bias correction, each rounded to 6 decimals.",
      hint: "Update `m`, `v`; `m_hat = m/(1-b1**t)`, `v_hat = v/(1-b2**t)`; `theta -= alpha*m_hat/(sqrt(v_hat)+eps)`.",
      starter: `import math\n\ndef adam_step(theta, m, v, g, t, alpha=0.001, b1=0.9, b2=0.999, eps=1e-8):\n    pass`,
      solution: `import math\n\ndef adam_step(theta, m, v, g, t, alpha=0.001, b1=0.9, b2=0.999, eps=1e-8):\n    m = b1 * m + (1 - b1) * g\n    v = b2 * v + (1 - b2) * g * g\n    m_hat, v_hat = m / (1 - b1 ** t), v / (1 - b2 ** t)\n    theta = theta - alpha * m_hat / (math.sqrt(v_hat) + eps)\n    return round(theta, 6), round(m, 6), round(v, 6)`,
      tests: [
        { call: "adam_step(1.0, 0.0, 0.0, 2.0, 1)", expected: "(0.999, 0.2, 0.004)" },
        { call: "adam_step(1.0, 0.0, 0.0, -50.0, 1)[0]", expected: "1.001", label: "first step ≈ α regardless of gradient size" },
      ],
    },
    {
      id: "adam_scale",
      title: "adam_first_update",
      level: "Medium",
      prompt: "Write `adam_first_update(grads, alpha=0.001)` returning the **magnitude** of each coordinate's first Adam update (t = 1, starting from m = v = 0, eps = 1e-8) as a list rounded to 4 decimals. Notice it's ≈ α for every coordinate.",
      hint: "At t = 1 the bias-corrected moments are `m̂ = g` and `v̂ = g²`, so the update is `α·g/(|g| + eps)`.",
      starter: `def adam_first_update(grads, alpha=0.001):\n    pass`,
      solution: `def adam_first_update(grads, alpha=0.001, eps=1e-8):\n    return [round(abs(alpha * g / (abs(g) + eps)), 4) for g in grads]`,
      tests: [
        { call: "adam_first_update([100.0, 0.01])", expected: "[0.001, 0.001]" },
        { call: "adam_first_update([-3.0, 7.0], alpha=0.01)", expected: "[0.01, 0.01]" },
      ],
    },
    {
      id: "valley_race",
      title: "steps_to_tol",
      level: "Interview",
      prompt: "On the narrow valley `L = ½(x² + 50y²)` (gradient `(x, 50y)`), write `steps_to_tol(beta, alpha=0.035, tol=1e-4)` that runs momentum GD (`beta = 0` is plain GD) from `(−9, 1)` and returns the number of steps until `L < tol`, or `None` after 5,000 steps.",
      hint: "Loop: `v = beta*v + grad(p)`; `p = p - alpha*v`; check `L(p) < tol`.",
      starter: `import numpy as np\n\ndef steps_to_tol(beta, alpha=0.035, tol=1e-4):\n    pass`,
      solution: `import numpy as np\n\ndef steps_to_tol(beta, alpha=0.035, tol=1e-4):\n    p, v = np.array([-9.0, 1.0]), np.zeros(2)\n    L = lambda q: 0.5 * (q[0] ** 2 + 50 * q[1] ** 2)\n    for k in range(1, 5001):\n        v = beta * v + np.array([p[0], 50 * p[1]])\n        p = p - alpha * v\n        if L(p) < tol:\n            return k\n    return None`,
      tests: [
        { call: "(lambda a, b: a is not None and b is not None and b < a)(steps_to_tol(0.0), steps_to_tol(0.9))", expected: "True", label: "momentum reaches the minimum in fewer steps" },
      ],
    },
  ],

  flashcards: [
    { q: "Explain momentum with the ball-in-a-valley picture.", a: "Like a ball with inertia: the velocity accumulates consistent downhill directions and cancels side-to-side flips, so it glides along narrow valleys instead of zigzagging." },
    { q: "Why does plain GD zigzag in narrow valleys?", a: "The gradient is steep across the valley and shallow along it, so steps bounce between the walls and progress forward slowly." },
    { q: "Explain Adam in three sentences.", a: "Moving average of gradients (momentum) and of squared gradients; divide one by the root of the other so each parameter gets its own step size; bias-correct both averages early in training." },
    { q: "AdaGrad vs RMSProp?", a: "AdaGrad sums all past squared gradients (step sizes can shrink too much); RMSProp uses a moving average so the scaling stays current." },
    { q: "Is Adam always better than SGD + momentum?", a: "No — Adam is a strong, forgiving default; tuned SGD with momentum can match or beat it, especially for final generalization in vision." },
  ],

  cheatsheet: `import numpy as np

def momentum(theta, v, g, a=0.1, b=0.9):
    v = b * v + g; return theta - a * v, v

def adam(theta, m, v, g, t, a=1e-3, b1=0.9, b2=0.999, eps=1e-8):
    m = b1 * m + (1 - b1) * g; v = b2 * v + (1 - b2) * g ** 2
    mh, vh = m / (1 - b1 ** t), v / (1 - b2 ** t)
    return theta - a * mh / (np.sqrt(vh) + eps), m, v

print("momentum:", momentum(1.0, 0.0, 2.0))
print("adam:", adam(np.zeros(2), np.zeros(2), np.zeros(2), np.array([100.0, 0.01]), 1)[0])`,

  resources: [
    { group: "Reading", label: "Distill — Why Momentum Really Works", href: "https://distill.pub/2017/momentum/" },
    { group: "Reading", label: "Kingma & Ba — Adam: A Method for Stochastic Optimization", href: "https://arxiv.org/abs/1412.6980" },
    { group: "Reading", label: "Sebastian Ruder — An overview of gradient descent optimizers", href: "https://www.ruder.io/optimizing-gradient-descent/" },
  ],
};

export default lesson;
