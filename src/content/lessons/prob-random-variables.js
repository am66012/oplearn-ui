import { Lightbulb, ChartBar, Sigma, Waves, Ruler } from "@phosphor-icons/react";

/**
 * Lesson: Random variables — discrete vs continuous, PMF, PDF and CDF, expected value (linearity), variance and SD
 * Source: AMJ/classnotes/prob-random-variables.md · checklist AMJ/docs/02-math-and-statistics.md → "Probability — P0"
 */
const lesson = {
  id: "prob-random-variables",
  phaseId: "math-and-statistics",
  title: "Random Variables, Expectation & Variance",
  subtitle: "PMF, PDF, E[X] and Var(X) — the vocabulary of uncertainty",
  minutes: 35,
  source: "AMJ/classnotes/prob-random-variables.md",
  why: ["loss functions are expectations", "variance of predictions and estimates", "reading model outputs as distributions", "MSE = average squared error"],
  outcomes: [
    "Tell discrete from continuous variables and use PMFs vs PDFs",
    "Compute E[X] and use linearity of expectation",
    "Compute variance and standard deviation, and how scaling changes them",
    "Know when variances add — and when they don't",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Random variables: numbers with uncertainty attached",
      kicker: "The big picture before the details",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "A **random variable** is a quantity whose value is uncertain: tomorrow's sales, whether a user clicks (0/1), a model's error on a new example. Its **distribution** says which values are likely. Two numbers summarize most of what you need: the **expected value** (the long-run average) and the **variance** (how spread out it is)." },
        { type: "p", text: "These ideas are everywhere in ML: a loss function is an **expected** error, MSE is an **average squared** deviation, the bias–variance trade-off is literally about variance, and a classifier's output is a probability distribution over classes." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["2 · Statistics", "means, variances, standard errors, confidence intervals"], ["5 · Classical ML", "MSE, bias–variance trade-off, ensembles that reduce variance"], ["6 · Deep learning", "weight initialization scaled by variance; batch normalization"], ["10 · System design", "expected revenue, latency percentiles, risk"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Discrete → PMF (probabilities of exact values). Continuous → PDF (probability = area).", "E[X] = probability-weighted average.", "Var(X) = E[(X − E[X])²]; SD = √Var, back in the original units.", "E is always linear; Var scales by a² and only adds for independent variables."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["Shortcut: `Var(X) = E[X²] − (E[X])²`.", "For a 0/1 variable, E[X] is just the probability of 1.", "Adding a constant shifts the mean but not the spread.", "Correlated features: `Var(X+Y) = Var(X) + Var(Y) + 2Cov(X,Y)` — don't drop the covariance.", "Averaging n independent copies divides the variance by n (why ensembles and bigger samples help)."] },
        { type: "callout", tone: "interview", text: "“Why does MSE look like a variance?” → MSE is the average squared deviation of predictions from targets — the same form as variance (average squared deviation from the mean); for an unbiased predictor, MSE equals the variance of its errors." },
      ],
    },
    {
      id: "pmf-pdf",
      title: "Discrete vs continuous",
      kicker: "PMF, PDF and CDF",
      icon: ChartBar,
      blocks: [
        { type: "table", head: ["Type", "Values", "Tool", "Probability of an exact value"], rows: [["Discrete", "countable: 0/1, counts, class ids", "PMF `p(x) = P(X = x)`", "can be > 0"], ["Continuous", "a continuum: height, latency, loss", "PDF `f(x)` (a density)", "always 0 — use intervals"]] },
        { type: "code", code: `import numpy as np\nimport matplotlib.pyplot as plt\nfrom scipy import stats\n\nfig, axes = plt.subplots(1, 2, figsize=(10, 3.4))\nk = np.arange(1, 7)\naxes[0].bar(k, np.full(6, 1 / 6), color="#6366f1"); axes[0].set_title("PMF: fair die — bars sum to 1")\nx = np.linspace(-4, 4, 300)\naxes[1].plot(x, stats.norm.pdf(x), color="#22c55e")\nmask = (x >= -1) & (x <= 1)\naxes[1].fill_between(x[mask], stats.norm.pdf(x[mask]), alpha=0.3, color="#22c55e")\naxes[1].set_title(f"PDF: P(−1 ≤ X ≤ 1) = area = {stats.norm.cdf(1) - stats.norm.cdf(-1):.3f}")\nfig.tight_layout()` },
        { type: "p", text: "The **CDF** `F(x) = P(X ≤ x)` works for both types; for continuous variables the PDF is its derivative." },
      ],
    },
    {
      id: "expectation",
      title: "Expected value",
      kicker: "The long-run average",
      icon: Sigma,
      blocks: [
        { type: "p", text: "`E[X] = Σ x·p(x)` (discrete) or `∫ x f(x) dx` (continuous). For a fair die, `E[X] = 3.5` — a value the die can never show. **Linearity** always holds, even for dependent variables: `E[aX + bY] = aE[X] + bE[Y]`." },
        { type: "code", code: `import numpy as np\n\nvalues, probs = np.arange(1, 7), np.full(6, 1 / 6)\nprint("E[die]          =", values @ probs)\nrng = np.random.default_rng(0)\nfor n in (10, 1_000, 100_000):\n    print(f"average of {n:>7,} rolls = {rng.integers(1, 7, n).mean():.4f}")\nprint("E[2·die + 1]    =", 2 * (values @ probs) + 1, " (linearity)")` },
        {
          type: "predict",
          id: "ev",
          prompt: "A game pays ₹10 with probability 0.2, otherwise ₹0. What's the expected payout?",
          options: ["₹10", "₹5", "₹2", "₹0.2"],
          answer: 2,
          explain: "`E = 10·0.2 + 0·0.8 =` **₹2**. If the ticket costs more than ₹2, you lose money on average.",
        },
      ],
    },
    {
      id: "variance",
      title: "Variance and standard deviation",
      kicker: "How spread out",
      icon: Ruler,
      blocks: [
        { type: "p", text: "`Var(X) = E[(X − E[X])²] = E[X²] − (E[X])²`, in squared units; `SD = √Var` puts units back. `Var(aX + b) = a²·Var(X)`. For **independent** X and Y, `Var(X + Y) = Var(X) + Var(Y)`." },
        { type: "code", code: `import numpy as np\n\nvalues, probs = np.arange(1, 7), np.full(6, 1 / 6)\nmean = values @ probs\nvar = ((values - mean) ** 2) @ probs\nprint(f"Var(die) = {var:.4f}  (= E[X²] − E[X]² = {(values ** 2) @ probs - mean ** 2:.4f}),  SD = {np.sqrt(var):.4f}")\nprint(f"Var(3·die + 10) = {9 * var:.4f}  ← the +10 doesn't change spread")\n\nrng = np.random.default_rng(1)\nx = rng.normal(size=200_000); y = rng.normal(size=200_000)\nprint("independent: Var(x + y) ≈", round(np.var(x + y), 2), " (1 + 1)")\nprint("fully correlated: Var(x + x) ≈", round(np.var(x + x), 2), " (4, not 2)")` },
      ],
    },
    {
      id: "pitfalls",
      title: "Pitfalls",
      kicker: "Common confusions",
      icon: Waves,
      blocks: [
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Reading a PDF value as a probability (densities can exceed 1).", "Expecting E[X] to be a value X can take.", "Adding variances of correlated variables.", "Forgetting variance is in squared units — compare SDs when explaining.", "Mixing population (`/n`) and sample (`/n−1`) variance."] },
      ],
    },
  ],

  exercises: [
    {
      id: "expected_value",
      title: "expected_value",
      level: "Easy",
      prompt: "Write `expected_value(values, probs)` returning `Σ x·p(x)` rounded to 4 decimals.",
      hint: "`sum(v * p for v, p in zip(values, probs))`",
      starter: `def expected_value(values, probs):\n    pass`,
      solution: `def expected_value(values, probs):\n    return round(sum(v * p for v, p in zip(values, probs)), 4)`,
      tests: [
        { call: "expected_value([1, 2, 3, 4, 5, 6], [1 / 6] * 6)", expected: "3.5" },
        { call: "expected_value([0, 10], [0.8, 0.2])", expected: "2.0" },
      ],
    },
    {
      id: "variance",
      title: "variance_of",
      level: "Easy",
      prompt: "Write `variance_of(values, probs)` returning `Var(X)` for a discrete distribution, rounded to 4 decimals.",
      hint: "Compute the mean, then `Σ (x − mean)²·p(x)`.",
      starter: `def variance_of(values, probs):\n    pass`,
      solution: `def variance_of(values, probs):\n    mean = sum(v * p for v, p in zip(values, probs))\n    return round(sum((v - mean) ** 2 * p for v, p in zip(values, probs)), 4)`,
      tests: [
        { call: "variance_of([1, 2, 3, 4, 5, 6], [1 / 6] * 6)", expected: "2.9167" },
        { call: "variance_of([0, 1], [0.5, 0.5])", expected: "0.25" },
      ],
    },
    {
      id: "valid_pmf",
      title: "is_valid_pmf",
      level: "Medium",
      prompt: "Write `is_valid_pmf(probs)` returning `True` if every probability is ≥ 0 and they sum to 1 (within 1e-9).",
      hint: "`all(p >= 0 for p in probs) and abs(sum(probs) - 1) < 1e-9`",
      starter: `def is_valid_pmf(probs):\n    pass`,
      solution: `def is_valid_pmf(probs):\n    return all(p >= 0 for p in probs) and abs(sum(probs) - 1) < 1e-9`,
      tests: [
        { call: "is_valid_pmf([0.2, 0.3, 0.5])", expected: "True" },
        { call: "is_valid_pmf([0.6, 0.6, -0.2])", expected: "False", label: "negative probability" },
        { call: "is_valid_pmf([0.5, 0.4])", expected: "False", label: "doesn't sum to 1" },
      ],
    },
    {
      id: "linear_transform",
      title: "transformed_stats",
      level: "Interview",
      prompt: "Given `E[X] = mean` and `Var(X) = var`, write `transformed_stats(mean, var, a, b)` returning `(E[aX + b], Var(aX + b))` as floats.",
      hint: "`(a*mean + b, a**2 * var)`",
      starter: `def transformed_stats(mean, var, a, b):\n    pass`,
      solution: `def transformed_stats(mean, var, a, b):\n    return float(a * mean + b), float(a ** 2 * var)`,
      tests: [
        { call: "transformed_stats(3, 2, -3, 5)", expected: "(-4.0, 18.0)" },
        { call: "transformed_stats(10, 4, 1, 100)", expected: "(110.0, 4.0)", label: "shifting doesn't change variance" },
      ],
    },
  ],

  flashcards: [
    { q: "PMF vs PDF?", a: "A PMF gives probabilities of exact values for discrete variables; a PDF is a density for continuous variables — probabilities are areas under it." },
    { q: "What is E[X]?", a: "The probability-weighted average: Σ x p(x) or ∫ x f(x) dx — the long-run average value." },
    { q: "Why is linearity of expectation useful?", a: "E[aX + bY] = aE[X] + bE[Y] always holds, even for dependent variables, which keeps loss and estimator algebra simple." },
    { q: "How does scaling affect variance?", a: "Var(aX + b) = a²Var(X): shifts don't matter, scaling multiplies variance by a² (SD by |a|)." },
    { q: "When does Var(X + Y) = Var(X) + Var(Y)?", a: "When X and Y are independent (uncorrelated); otherwise add 2·Cov(X, Y)." },
  ],

  cheatsheet: `import numpy as np

v, p = np.arange(1, 7), np.full(6, 1 / 6)
mean = v @ p
var = (v ** 2) @ p - mean ** 2
print(f"E={mean}  Var={var:.4f}  SD={np.sqrt(var):.4f}")
print("E[2X+1] =", 2 * mean + 1, " Var(2X+1) =", round(4 * var, 4))`,

  resources: [
    { group: "Video", label: "StatQuest — Expected values", href: "https://www.youtube.com/watch?v=KLs_7b7SKi4" },
    { group: "Reading", label: "Seeing Theory — Probability distributions", href: "https://seeing-theory.brown.edu/probability-distributions/" },
    { group: "Reading", label: "Mathematics for Machine Learning (free book), ch. 6", href: "https://mml-book.github.io/" },
  ],
};

export default lesson;
