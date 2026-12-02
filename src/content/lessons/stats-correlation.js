import { Lightbulb, ChartScatter, GitFork, ListNumbers, Warning, Stack } from "@phosphor-icons/react";

/**
 * Lesson: Correlation — Pearson (linear, outlier-sensitive), Spearman (rank, monotonic), correlation ≠ causation
 * (confounders, spurious correlation, leakage), multicollinearity in ML
 * Source: AMJ/classnotes/stats-correlation.md · checklist AMJ/docs/02-math-and-statistics.md → "Statistics — P0"
 */
const lesson = {
  id: "stats-correlation",
  phaseId: "math-and-statistics",
  title: "Correlation & Causation",
  subtitle: "Pearson, Spearman, confounders and multicollinearity",
  minutes: 35,
  source: "AMJ/classnotes/stats-correlation.md",
  why: ["feature selection and EDA heatmaps", "spotting leakage", "multicollinearity in linear models", "“correlation vs causation?”"],
  outcomes: [
    "Compute and interpret Pearson's r — and know what it misses",
    "Use Spearman for monotonic or outlier-prone relationships",
    "Explain why correlation isn't causation (confounders, spurious links, leakage)",
    "Detect multicollinearity and know when it matters",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Correlation: do two things move together?",
      kicker: "The big picture before the details",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "**Correlation** measures how strongly two variables move together, on a scale from −1 to +1. It's one of the first things you look at in EDA: which features relate to the target, and which features are near-duplicates of each other. But it's also one of the most misused numbers in data work — it only sees certain kinds of relationships, it's fooled by outliers, and it never by itself proves that one thing *causes* another." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["1 · EDA", "correlation heatmaps (`df.corr()`)"], ["4 · Feature engineering", "dropping redundant features; spotting suspiciously perfect predictors (leakage)"], ["5 · Classical ML", "multicollinearity in linear/logistic regression; interpreting coefficients"], ["9 · Experimentation", "why you need A/B tests to claim causation"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Pearson = strength of a **straight-line** relationship.", "Spearman = Pearson on ranks → any **monotonic** relationship, robust to outliers.", "r ≈ 0 does not mean “no relationship” — it might be curved.", "To claim causation, run an experiment or control for confounders."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["Always plot a scatter before trusting r (Anscombe's quartet).", "`df.corr(method=\"spearman\")` is one argument away.", "A feature with |r| ≈ 1 to the target is a leakage red flag.", "Correlation between features matters for interpretation more than for prediction.", "Use VIF (variance inflation factor) to quantify multicollinearity."] },
        { type: "callout", tone: "interview", text: "“Correlation vs causation?” → Correlation means two variables move together; causation means changing one changes the other. A correlation can come from a confounder (hot weather → ice cream and drownings), reverse causation or chance. Establish causation with randomized experiments (A/B tests) or careful causal methods." },
      ],
    },
    {
      id: "pearson",
      title: "Pearson correlation",
      kicker: "Linear relationships",
      icon: ChartScatter,
      blocks: [
        { type: "p", text: "`r = cov(X, Y) / (σ_X σ_Y)` — the covariance rescaled to [−1, 1]. It captures **linear** relationships only and is sensitive to outliers." },
        { type: "code", code: `import numpy as np\nimport matplotlib.pyplot as plt\n\nrng = np.random.default_rng(0)\nx = rng.uniform(-3, 3, 200)\ncases = {\n    "linear": 2 * x + rng.normal(0, 1, 200),\n    "noisy": x + rng.normal(0, 3, 200),\n    "y = x²": x ** 2 + rng.normal(0, 0.3, 200),\n    "no relation": rng.normal(0, 1, 200),\n}\nfig, axes = plt.subplots(1, 4, figsize=(13, 3))\nfor ax, (name, y) in zip(axes, cases.items()):\n    ax.scatter(x, y, s=6, color="#6366f1")\n    ax.set_title(f"{name}: r = {np.corrcoef(x, y)[0, 1]:.2f}")\nfig.tight_layout()` },
        {
          type: "predict",
          id: "quadratic",
          prompt: "x goes symmetrically from −3 to 3 and y = x². What is Pearson's r?",
          options: ["About +1", "About −1", "About 0", "Undefined"],
          answer: 2,
          explain: "**About 0** — y depends perfectly on x, but not linearly; the rising and falling halves cancel. Pearson only measures straight-line relationships.",
        },
      ],
    },
    {
      id: "spearman",
      title: "Spearman rank correlation",
      kicker: "Monotonic relationships",
      icon: ListNumbers,
      blocks: [
        { type: "p", text: "Replace values with their **ranks**, then compute Pearson. It captures any monotonic relationship (always up or always down, not necessarily straight) and is robust to outliers." },
        { type: "code", code: `import numpy as np\nfrom scipy import stats\n\nx = np.arange(1, 11)\ny = np.exp(x)                                   # monotonic but very curved\nprint(f"exp curve: Pearson {stats.pearsonr(x, y)[0]:.2f}, Spearman {stats.spearmanr(x, y)[0]:.2f}")\n\ny2 = x.astype(float).copy(); y2[-1] = 500       # one wild outlier\nprint(f"outlier:   Pearson {stats.pearsonr(x, y2)[0]:.2f}, Spearman {stats.spearmanr(x, y2)[0]:.2f}")` },
        { type: "table", head: ["", "Pearson", "Spearman"], rows: [["Measures", "linear relationship", "monotonic relationship"], ["Uses", "raw values", "ranks"], ["Outliers", "sensitive", "robust"], ["Good for", "roughly linear, Normal-ish data", "ordinal data, skewed data, curves"]] },
      ],
    },
    {
      id: "causation",
      title: "Correlation ≠ causation",
      kicker: "Three ways to be fooled",
      icon: GitFork,
      blocks: [
        { type: "list", items: ["**Confounder**: a third variable drives both (temperature → ice-cream sales and drownings).", "**Spurious correlation**: coincidence, especially when you test many pairs.", "**Leakage**: a feature correlates with the target because it's recorded *after* the outcome (e.g. “refund issued” predicting churn)."] },
        { type: "code", code: `import numpy as np\n\nrng = np.random.default_rng(1)\ntemperature = rng.uniform(10, 40, 365)\nice_cream = 5 * temperature + rng.normal(0, 20, 365)\ndrownings = 0.3 * temperature + rng.normal(0, 2, 365)\nprint("corr(ice cream, drownings):", round(np.corrcoef(ice_cream, drownings)[0, 1], 2))\n\n# control for the confounder: correlate what's left after removing temperature's effect\nres = lambda y: y - np.polyval(np.polyfit(temperature, y, 1), temperature)\nprint("after controlling for temperature:", round(np.corrcoef(res(ice_cream), res(drownings))[0, 1], 2))` },
      ],
    },
    {
      id: "multicollinearity",
      title: "Multicollinearity",
      kicker: "When features are near-copies",
      icon: Stack,
      blocks: [
        { type: "p", text: "When features are highly correlated with each other, linear-model **coefficients become unstable** (they can swap size and sign between samples) and hard to interpret, though predictions may still be fine. Fixes: drop one of a pair, combine them (e.g. PCA), or use **ridge (L2)** regularization." },
        { type: "code", code: `import numpy as np\nimport pandas as pd\n\nrng = np.random.default_rng(0)\nsqft = rng.uniform(500, 3000, 300)\ndf = pd.DataFrame({"sqft": sqft, "sqm": sqft * 0.0929 + rng.normal(0, 3, 300), "age": rng.uniform(0, 50, 300)})\ncorr = df.corr().abs()\npairs = [(a, b, round(corr.loc[a, b], 3)) for i, a in enumerate(corr) for b in corr.columns[i + 1:] if corr.loc[a, b] > 0.9]\nprint("highly correlated feature pairs:", pairs)` },
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Trusting r without a scatter plot.", "Reading r = 0 as independence.", "Claiming causation from observational data.", "Interpreting coefficients of collinear features.", "Feature selection on the full dataset (do it on training data only)."] },
      ],
    },
  ],

  exercises: [
    {
      id: "pearson",
      title: "pearson_r",
      level: "Easy",
      prompt: "Write `pearson_r(x, y)` from scratch (no numpy) — covariance divided by the product of the standard deviations — rounded to 3 decimals.",
      hint: "Use deviations from the means: `Σdxdy / sqrt(Σdx² · Σdy²)` (the n's cancel).",
      starter: `import math\n\ndef pearson_r(x, y):\n    pass`,
      solution: `import math\n\ndef pearson_r(x, y):\n    mx, my = sum(x) / len(x), sum(y) / len(y)\n    dx = [a - mx for a in x]\n    dy = [b - my for b in y]\n    num = sum(a * b for a, b in zip(dx, dy))\n    return round(num / math.sqrt(sum(a * a for a in dx) * sum(b * b for b in dy)), 3)`,
      tests: [
        { call: "pearson_r([1, 2, 3, 4, 5], [2, 4, 5, 4, 6])", expected: "0.853" },
        { call: "pearson_r([1, 2, 3], [6, 4, 2])", expected: "-1.0" },
        { call: "pearson_r([-2, -1, 0, 1, 2], [4, 1, 0, 1, 4])", expected: "0.0", label: "y = x² on symmetric x" },
      ],
    },
    {
      id: "ranks",
      title: "rank",
      level: "Medium",
      prompt: "Write `rank(xs)` returning the ranks of the values (1 = smallest), giving **tied values the average of their ranks**, as floats.",
      hint: "Sort indices by value; walk through groups of equal values and assign the mean of their positions.",
      starter: `def rank(xs):\n    pass`,
      solution: `def rank(xs):\n    order = sorted(range(len(xs)), key=lambda i: xs[i])\n    ranks = [0.0] * len(xs)\n    i = 0\n    while i < len(order):\n        j = i\n        while j + 1 < len(order) and xs[order[j + 1]] == xs[order[i]]:\n            j += 1\n        avg = (i + j) / 2 + 1\n        for k in range(i, j + 1):\n            ranks[order[k]] = avg\n        i = j + 1\n    return ranks`,
      tests: [
        { call: "rank([30, 10, 20])", expected: "[3.0, 1.0, 2.0]" },
        { call: "rank([2, 4, 5, 4, 6])", expected: "[1.0, 2.5, 4.0, 2.5, 5.0]", label: "ties share the average rank" },
      ],
    },
    {
      id: "spearman",
      title: "spearman_rho",
      level: "Medium",
      prompt: "Write `spearman_rho(x, y)` using `scipy.stats.spearmanr`, returning the coefficient as a float rounded to 3 decimals.",
      hint: "`float(spearmanr(x, y)[0])`",
      starter: `from scipy.stats import spearmanr\n\ndef spearman_rho(x, y):\n    pass`,
      solution: `from scipy.stats import spearmanr\n\ndef spearman_rho(x, y):\n    return round(float(spearmanr(x, y)[0]), 3)`,
      tests: [
        { call: "spearman_rho([1, 2, 3, 4, 5], [2, 4, 5, 4, 6])", expected: "0.821" },
        { call: "spearman_rho([1, 2, 3, 4, 5], [1, 8, 27, 64, 500])", expected: "1.0", label: "monotonic → 1 even though curved" },
      ],
    },
    {
      id: "collinear",
      title: "correlated_pairs",
      level: "Interview",
      prompt: "Write `correlated_pairs(df, threshold=0.9)` returning a list of `(col_a, col_b)` tuples (in column order, a before b) whose **absolute** Pearson correlation exceeds `threshold`.",
      hint: "`corr = df.corr().abs()`; loop over the upper triangle.",
      starter: `import pandas as pd\n\ndef correlated_pairs(df, threshold=0.9):\n    pass`,
      solution: `import pandas as pd\n\ndef correlated_pairs(df, threshold=0.9):\n    corr = df.corr().abs()\n    cols = list(corr.columns)\n    return [(a, b) for i, a in enumerate(cols) for b in cols[i + 1:] if corr.loc[a, b] > threshold]`,
      tests: [
        { call: "correlated_pairs(pd.DataFrame({'a': [1, 2, 3, 4, 5], 'b': [2, 4, 6, 8, 11], 'c': [5, 1, 4, 2, 3]}))", expected: "[('a', 'b')]" },
        { call: "correlated_pairs(pd.DataFrame({'a': [1, 2, 3, 4], 'neg': [8, 6, 4, 2]}))", expected: "[('a', 'neg')]", label: "negative correlation counts too" },
      ],
    },
  ],

  flashcards: [
    { q: "Correlation vs causation?", a: "Correlation: variables move together. Causation: changing one changes the other. Confounders, reverse causation and chance create correlation without causation; randomized experiments establish causation." },
    { q: "Pearson vs Spearman?", a: "Pearson measures linear relationships on raw values and is outlier-sensitive; Spearman is Pearson on ranks, capturing monotonic relationships and robust to outliers." },
    { q: "Does r = 0 mean no relationship?", a: "No — only no linear relationship. y = x² on symmetric x has r ≈ 0." },
    { q: "What is multicollinearity and why does it matter?", a: "Highly correlated features; linear-model coefficients become unstable and uninterpretable (predictions may still be fine). Drop/combine features or use ridge." },
    { q: "Why is a near-perfect feature–target correlation suspicious?", a: "It often signals leakage — the feature is recorded after or derived from the outcome." },
  ],

  cheatsheet: `import numpy as np, pandas as pd
from scipy import stats

x, y = [1, 2, 3, 4, 5], [2, 4, 5, 4, 6]
print("pearson", round(stats.pearsonr(x, y)[0], 3), "| spearman", round(stats.spearmanr(x, y)[0], 3))
df = pd.DataFrame({"x": x, "y": y, "noise": [3, 1, 4, 1, 5]})
print(df.corr().round(2))`,

  resources: [
    { group: "Video", label: "StatQuest — Pearson's correlation, clearly explained", href: "https://www.youtube.com/watch?v=xZ_z8KWkhXE" },
    { group: "Reading", label: "Spurious correlations (Tyler Vigen)", href: "https://www.tylervigen.com/spurious-correlations" },
    { group: "Official docs", label: "scipy.stats.spearmanr", href: "https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.spearmanr.html" },
  ],
};

export default lesson;
