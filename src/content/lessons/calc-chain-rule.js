import { Lightbulb, FlowArrow, GitFork, Link as LinkIcon, Lightning, TreeStructure } from "@phosphor-icons/react";

/**
 * Lesson: The chain rule — one variable, why neural nets need it (dead ReLU), backprop in words,
 * the multivariable chain rule (add the paths)
 * Source: AMJ/classnotes/calc-chain-rule.md · checklist AMJ/docs/02-math-and-statistics.md → "Calculus — P0"
 */
const lesson = {
  id: "calc-chain-rule",
  phaseId: "math-and-statistics",
  title: "The Chain Rule & Backpropagation",
  subtitle: "Local derivatives multiply — the engine behind training neural nets",
  minutes: 35,
  source: "AMJ/classnotes/calc-chain-rule.md",
  why: ["backpropagation", "dead ReLUs and vanishing gradients", "reading autograd", "“why do we need the chain rule?”"],
  outcomes: [
    "Apply `dy/dx = dy/du · du/dx` to nested functions",
    "Compute `∂L/∂w` through a tiny network by hand — and spot a dead ReLU",
    "Explain backprop as forward values + backward products",
    "Add contributions when one parameter affects the loss along several paths",
  ],

  sections: [
    {
      id: "big-picture",
      title: "The chain rule: the engine of deep learning",
      kicker: "How errors flow backward through layers",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "A neural network is a long chain of functions: layer feeds layer feeds loss. The **chain rule** says the derivative of a chain is the **product of each link's local derivative**. That's how the error at the output gets traced back to every weight, however deep." },
        { type: "p", text: "**Backpropagation** is simply the chain rule applied efficiently: one forward pass to compute values, one backward pass to multiply local derivatives — giving every weight's gradient at the cost of about one extra forward pass." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["5 · Classical ML", "deriving the logistic-regression gradient (sigmoid inside a loss)"], ["6 · Deep learning", "backprop, autograd, `.backward()`; vanishing gradients"], ["7 · NLP/CV", "why residual connections and ReLUs help gradients flow"], ["Interviews", "“why do we need the chain rule to train neural nets?”"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["`dy/dx = dy/du · du/dx` — local slopes multiply.", "Forward: compute and store values. Backward: multiply local derivatives from the loss.", "A zero factor (dead ReLU) kills the whole product.", "Several paths to a weight → add their contributions."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["Sigmoid's derivative is at most 0.25 — stacking many layers shrinks gradients (vanishing).", "ReLU's derivative is 0 or 1 — healthier gradient flow, but watch for dead units.", "Residual connections add an identity path so gradients can skip layers.", "Write tiny backprops by hand once (2–3 nodes); it demystifies autograd.", "If gradients are all zero, look for a detached tensor or a saturated activation."] },
        { type: "callout", tone: "interview", text: "“Why do we need the chain rule to train neural nets?” → The loss depends on each weight through many nested layers; the chain rule breaks that into local derivatives that multiply, and backprop computes them for all weights in one backward pass." },
      ],
    },
    {
      id: "one",
      title: "One variable",
      kicker: "Multiply the local slopes",
      icon: LinkIcon,
      blocks: [
        { type: "p", text: "If `y = f(u)` and `u = g(x)`, then `dy/dx = (dy/du)·(du/dx)`. For `y = (3x + 1)²`: `u = 3x + 1`, `dy/du = 2u`, `du/dx = 3` → `dy/dx = 6(3x + 1)`. Each piece only knows its own local derivative." },
        { type: "code", code: `y = lambda x: (3 * x + 1) ** 2\nchain = lambda x: 2 * (3 * x + 1) * 3            # dy/du · du/dx\nnumeric = lambda x, h=1e-5: (y(x + h) - y(x - h)) / (2 * h)\nfor x in [0.0, 1.0, -2.0]:\n    print(f"x={x:+}: chain rule {chain(x):+.2f}   numeric {numeric(x):+.4f}")` },
        {
          type: "predict",
          id: "chain-sin",
          prompt: "What is `d/dx sin(x²)`?",
          options: ["cos(x²)", "2x·cos(x²)", "2x·sin(x²)", "cos(2x)"],
          answer: 1,
          explain: "Outer derivative `cos(u)` evaluated at `u = x²`, times the inner derivative `2x` → **2x·cos(x²)**.",
        },
      ],
    },
    {
      id: "nets",
      title: "Why neural nets need it",
      kicker: "The loss is a function of a function of a function",
      icon: TreeStructure,
      blocks: [
        { type: "p", text: "A tiny net: `z = w·x`, `a = relu(z)`, `L = ½(a − y)²`. Then `∂L/∂w = (∂L/∂a)·(∂a/∂z)·(∂z/∂w) = (a − y) · [z > 0] · x`." },
        { type: "code", code: `def tiny_net_grad(w, x, y):\n    z = w * x                       # forward\n    a = max(z, 0.0)\n    L = 0.5 * (a - y) ** 2\n    dL_da = a - y                   # backward: local derivatives…\n    da_dz = 1.0 if z > 0 else 0.0\n    dz_dw = x\n    return L, dL_da * da_dz * dz_dw + 0.0  # …multiplied (+ 0.0 turns −0.0 into 0.0)\n\nfor w in [2.0, -1.0]:\n    L, g = tiny_net_grad(w, x=3.0, y=4.0)\n    print(f"w={w:+}: loss {L:.1f}, ∂L/∂w = {g:+.1f}" + ("   ← ReLU is off: no gradient (a dead ReLU)" if g == 0 else ""))` },
        { type: "callout", tone: "info", text: "If the ReLU is off (`z ≤ 0`), one factor is 0 and the whole product is 0 — the weight gets no update from that example. A **dead ReLU** explained by the chain rule. The same multiplication explains **vanishing gradients**: many factors below 1 shrink the product toward 0." },
      ],
    },
    {
      id: "backprop",
      title: "Backpropagation in words",
      kicker: "Forward values, backward products",
      icon: FlowArrow,
      blocks: [
        { type: "list", ordered: true, items: ["**Forward pass:** compute every intermediate value left to right and store them.", "**Backward pass:** start from `∂L/∂L = 1`. At each node multiply by its local derivative to push the gradient to its inputs.", "Go backward because the loss is at the end and **every** parameter needs `∂L/∂param` — one sweep computes them all."] },
        { type: "code", code: `import math\n\n# forward: z = w·x + b → a = sigmoid(z) → L = ½(a − y)²\nw, b, x, y = 0.5, 0.0, 2.0, 1.0\nz = w * x + b\na = 1 / (1 + math.exp(-z))\nL = 0.5 * (a - y) ** 2\n# backward: one multiplication per node\ndL = 1.0\nda = dL * (a - y)\ndz = da * a * (1 - a)               # sigmoid'(z) = a(1 − a)\ndw, db = dz * x, dz * 1.0\nprint(f"z={z:.3f} a={a:.3f} L={L:.4f}  →  ∂L/∂w={dw:.4f}, ∂L/∂b={db:.4f}")\n\nh = 1e-5\nf = lambda w_: 0.5 * (1 / (1 + math.exp(-(w_ * x + b))) - y) ** 2\nprint("numeric check ∂L/∂w:", round((f(w + h) - f(w - h)) / (2 * h), 4))` },
        { type: "p", text: "PyTorch and TensorFlow record this graph during the forward pass and run the backward sweep when you call `.backward()`." },
      ],
    },
    {
      id: "paths",
      title: "Multiple paths: add them",
      kicker: "The multivariable chain rule",
      icon: GitFork,
      blocks: [
        { type: "p", text: "If `L` depends on `a` and `b`, and both depend on `w`: `∂L/∂w = (∂L/∂a)(∂a/∂w) + (∂L/∂b)(∂b/∂w)`. A weight that's reused (tied weights, shared layers) gets the **sum** of its contributions — backprop does this automatically where arrows merge." },
        { type: "code", code: `# L = a · b with a = w·x and b = w + c: w reaches L along two paths\nw, x, c = 2.0, 3.0, 1.0\na, b = w * x, w + c\ndL_dw = b * x + a * 1.0                    # path through a + path through b\nL = lambda w_: (w_ * x) * (w_ + c)\nprint("chain rule:", dL_dw, "  numeric:", round((L(w + 1e-5) - L(w - 1e-5)) / 2e-5, 4))` },
      ],
    },
    {
      id: "interview",
      title: "Saying it in an interview",
      kicker: "Why the chain rule specifically",
      icon: Lightning,
      blocks: [
        { type: "callout", tone: "interview", text: "“Why do we need the chain rule to train neural nets?” → The loss depends on each weight through many nested layers, so there's no simple closed-form ∂L/∂w. The chain rule breaks it into local derivatives that multiply; backprop applies it efficiently, reusing intermediate results, to get every weight's gradient in one backward pass." },
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Forgetting to evaluate the outer derivative at the inner value.", "Dropping a path when a variable is reused — paths add.", "Thinking a dead ReLU means a bug in autograd — it's the 0 factor.", "Confusing the forward-pass values with the gradients."] },
      ],
    },
  ],

  exercises: [
    {
      id: "d_square_linear",
      title: "d_square_linear",
      level: "Easy",
      prompt: "For `y = (a·x + b)²`, write `d_square_linear(a, b, x)` returning `dy/dx` using the chain rule.",
      hint: "Outer: `2u` with `u = a·x + b`; inner: `a`.",
      starter: `def d_square_linear(a, b, x):\n    pass`,
      solution: `def d_square_linear(a, b, x):\n    return 2 * (a * x + b) * a`,
      tests: [
        { call: "d_square_linear(3, 1, 1)", expected: "24" },
        { call: "d_square_linear(3, 1, 0)", expected: "6" },
        { call: "d_square_linear(2, -4, 2)", expected: "0" },
      ],
    },
    {
      id: "relu_grad",
      title: "relu_neuron_grad",
      level: "Easy",
      prompt: "For `z = w·x`, `a = relu(z)`, `L = ½(a − y)²`, write `relu_neuron_grad(w, x, y)` returning `∂L/∂w` as a float rounded to 4 decimals.",
      hint: "`(a - y) * (1 if z > 0 else 0) * x`",
      starter: `def relu_neuron_grad(w, x, y):\n    pass`,
      solution: `def relu_neuron_grad(w, x, y):\n    z = w * x\n    a = max(z, 0.0)\n    return round(float((a - y) * (1.0 if z > 0 else 0.0) * x), 4)`,
      tests: [
        { call: "relu_neuron_grad(2, 3, 4)", expected: "6.0" },
        { call: "relu_neuron_grad(-1, 3, 4)", expected: "0.0", label: "dead ReLU → no gradient" },
      ],
    },
    {
      id: "sigmoid_grad",
      title: "sigmoid_neuron_grad",
      level: "Medium",
      prompt: "For `z = w·x`, `a = σ(z) = 1/(1+e^−z)`, `L = ½(a − y)²`, write `sigmoid_neuron_grad(w, x, y)` returning `∂L/∂w` rounded to 4 decimals. Use `σ'(z) = a(1 − a)`.",
      hint: "`(a - y) * a * (1 - a) * x`",
      starter: `import math\n\ndef sigmoid_neuron_grad(w, x, y):\n    pass`,
      solution: `import math\n\ndef sigmoid_neuron_grad(w, x, y):\n    a = 1 / (1 + math.exp(-w * x))\n    return round((a - y) * a * (1 - a) * x, 4)`,
      tests: [
        { call: "sigmoid_neuron_grad(0, 2, 1)", expected: "-0.25" },
        { call: "abs(sigmoid_neuron_grad(10, 2, 1)) < 1e-4", expected: "True", label: "a saturated sigmoid barely passes gradient" },
      ],
    },
    {
      id: "two_paths",
      title: "two_path_grad",
      level: "Interview",
      prompt: "For `L = a · b` where `a = w·x` and `b = w + c`, write `two_path_grad(w, x, c)` returning `∂L/∂w` by **adding both paths** (do not expand the product).",
      hint: "`∂L/∂a · ∂a/∂w + ∂L/∂b · ∂b/∂w = b·x + a·1`.",
      starter: `def two_path_grad(w, x, c):\n    pass`,
      solution: `def two_path_grad(w, x, c):\n    a, b = w * x, w + c\n    return b * x + a * 1`,
      tests: [
        { call: "two_path_grad(2, 3, 1)", expected: "15" },
        { call: "two_path_grad(0, 5, 2)", expected: "10" },
      ],
    },
  ],

  flashcards: [
    { q: "State the chain rule.", a: "If y = f(u) and u = g(x), dy/dx = (dy/du)·(du/dx) — local derivatives multiply." },
    { q: "Why do we need the chain rule for neural nets?", a: "The loss depends on each weight through nested layers; the chain rule turns that into a product of local derivatives, which backprop computes for all weights in one backward pass." },
    { q: "What is backpropagation?", a: "A forward pass storing intermediate values, then a backward pass from ∂L/∂L = 1 multiplying local derivatives to get ∂L/∂param for every parameter." },
    { q: "Explain a dead ReLU with the chain rule.", a: "When z ≤ 0 the ReLU's local derivative is 0, so the product is 0 and the weight gets no gradient from that example." },
    { q: "A weight affects the loss along two paths. What's its gradient?", a: "The sum of the contributions along each path (multivariable chain rule)." },
  ],

  cheatsheet: `import math

w, b, x, y = 0.5, 0.0, 2.0, 1.0
z = w * x + b; a = 1 / (1 + math.exp(-z)); L = 0.5 * (a - y) ** 2   # forward
dz = (a - y) * a * (1 - a)                                          # backward
print("∂L/∂w", round(dz * x, 4), "∂L/∂b", round(dz, 4))
relu_grad = lambda w, x, y: (max(w * x, 0) - y) * (w * x > 0) * x
print("relu ∂L/∂w:", relu_grad(2, 3, 4), "| dead:", relu_grad(-1, 3, 4))`,

  resources: [
    { group: "Video", label: "3Blue1Brown — Backpropagation calculus", href: "https://www.youtube.com/watch?v=tIeHLnjs5U8" },
    { group: "Reading", label: "Karpathy — micrograd (backprop from scratch)", href: "https://github.com/karpathy/micrograd" },
    { group: "Reading", label: "CS231n — Backpropagation, intuitions", href: "https://cs231n.github.io/optimization-2/" },
  ],
};

export default lesson;
