import { Lightbulb, Crosshair, Scales, Table, TestTube, Warning } from "@phosphor-icons/react";

/**
 * Lesson: Statistical inference — population vs sample, hypothesis testing, p-values (and misreadings), α, Type I/II
 * errors, power, confidence intervals, t-tests (one-sample, two-sample, paired, Welch), chi-square tests
 * Source: AMJ/classnotes/stats-inference.md · checklist AMJ/docs/02-math-and-statistics.md → "Statistics — P0"
 */
const lesson = {
  id: "stats-inference",
  phaseId: "math-and-statistics",
  title: "Hypothesis Tests, p-values & Confidence Intervals",
  subtitle: "From a sample to a claim about the population — carefully",
  minutes: 45,
  source: "AMJ/classnotes/stats-inference.md",
  why: ["A/B tests and experiments", "comparing two models fairly", "reporting uncertainty", "“what does a p-value mean?”"],
  outcomes: [
    "Set up H₀ and H₁ and read a p-value correctly",
    "Explain α, Type I and Type II errors and power",
    "Build and interpret a confidence interval",
    "Pick the right test: one-sample, two-sample (Welch), paired t-test or chi-square",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Inference: what can a sample tell us?",
      kicker: "The big picture before the details",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "You almost never see the whole population — you see a sample. **Statistical inference** is how you go from the sample to a careful statement about the population: “the new model is better”, “conversion went up”, “the average is between 4.1 and 4.6”. **Hypothesis tests** ask whether an observed difference could plausibly be noise; **confidence intervals** give a range of plausible values. Both are built on the standard error and the CLT." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["2 · A/B testing", "deciding whether a treatment really moved the metric"], ["5 · Model evaluation", "is model B's accuracy gain real or noise? (paired tests across folds)"], ["9 · Experimentation", "power analysis, multiple-testing corrections"], ["Interviews", "p-value and CI definitions are asked constantly"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["H₀ = “no effect”. The p-value = how surprising the data would be **if H₀ were true**.", "p < α → reject H₀; otherwise “not enough evidence” (not “H₀ is true”).", "Type I = false alarm (α); Type II = missed effect (β); power = 1 − β.", "95% CI ≈ estimate ± 1.96 × SE."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["Default to **Welch's** t-test (`equal_var=False`) for two groups.", "Same subjects measured twice → **paired** test.", "Categorical counts → **chi-square** (Fisher's exact when expected counts < 5).", "Always report the effect size and CI, not just the p-value.", "Statistical significance ≠ practical importance — with huge n, tiny effects are “significant”."] },
        { type: "callout", tone: "interview", text: "“What does a p-value mean?” → The probability of seeing data at least this extreme if the null hypothesis were true. It is **not** the probability that H₀ is true, and it doesn't measure how big or important the effect is." },
      ],
    },
    {
      id: "testing",
      title: "Hypothesis testing and p-values",
      kicker: "Could this be noise?",
      icon: Scales,
      blocks: [
        { type: "list", ordered: true, items: ["State **H₀** (no effect / no difference) and **H₁** (there is one).", "Choose **α** (usually 0.05) before looking.", "Compute a test statistic from the data.", "Get the **p-value**: P(data this extreme | H₀).", "p < α → reject H₀; otherwise fail to reject."] },
        { type: "code", code: `import numpy as np\n\n# Is this coin fair? 60 heads in 100 flips. Simulate the world where H₀ (p = 0.5) is true.\nrng = np.random.default_rng(0)\nheads_if_fair = rng.binomial(100, 0.5, 100_000)\np_value = np.mean(np.abs(heads_if_fair - 50) >= 10)        # two-sided: at least as far from 50 as 60 is\nprint(f"simulated p-value ≈ {p_value:.3f}")\nfrom scipy import stats\nprint(f"exact binomial test p = {stats.binomtest(60, 100, 0.5).pvalue:.3f}")` },
        { type: "callout", tone: "warn", title: "p-value misreadings", items: ["✗ “p = 0.03 means a 3% chance H₀ is true.”", "✗ “p = 0.2 proves there's no effect.”", "✗ “A smaller p means a bigger effect.”", "✓ “If there were no effect, data this extreme would happen 3% of the time.”"] },
      ],
    },
    {
      id: "errors",
      title: "Errors and power",
      kicker: "Two ways to be wrong",
      icon: Warning,
      blocks: [
        { type: "table", head: ["", "H₀ true (no effect)", "H₀ false (real effect)"], rows: [["Reject H₀", "**Type I error** (false positive), rate α", "correct — power = 1 − β"], ["Fail to reject", "correct", "**Type II error** (false negative), rate β"]] },
        { type: "p", text: "**Power** rises with bigger samples, bigger true effects, lower noise and a larger α. Under-powered experiments miss real effects — and the “significant” results they do find tend to exaggerate the effect." },
        {
          type: "predict",
          id: "alpha",
          prompt: "You run 20 independent tests where there is truly no effect, each at α = 0.05. How many “significant” results do you expect?",
          options: ["0", "1", "5", "20"],
          answer: 1,
          explain: "`20 × 0.05 =` **1** false positive on average — why multiple testing needs a correction (e.g. Bonferroni).",
        },
      ],
    },
    {
      id: "ci",
      title: "Confidence intervals",
      kicker: "A range of plausible values",
      icon: Crosshair,
      blocks: [
        { type: "p", text: "A 95% CI for a mean ≈ `x̄ ± 1.96·s/√n` (use a t critical value for small n). **Correct reading**: if you repeated the study many times, about 95% of the intervals built this way would contain the true value. A CI excluding 0 (for a difference) matches p < 0.05." },
        { type: "code", code: `import numpy as np\nimport matplotlib.pyplot as plt\n\nrng = np.random.default_rng(2)\ntrue_mu, n = 50, 40\nfig, ax = plt.subplots(figsize=(7.5, 3.4))\nmisses = 0\nfor i in range(50):\n    s = rng.normal(true_mu, 10, n)\n    half = 1.96 * s.std(ddof=1) / np.sqrt(n)\n    hit = s.mean() - half <= true_mu <= s.mean() + half\n    misses += not hit\n    ax.plot([i, i], [s.mean() - half, s.mean() + half], color="#6366f1" if hit else "red")\nax.axhline(true_mu, color="black", ls="--")\nax.set_title(f"50 studies, 95% CIs: {50 - misses} contain the true mean (red = missed)")` },
      ],
    },
    {
      id: "tests",
      title: "Choosing a test",
      kicker: "t-tests and chi-square",
      icon: TestTube,
      blocks: [
        { type: "table", head: ["Question", "Test", "scipy"], rows: [["Is the mean equal to a value?", "one-sample t", "`ttest_1samp(x, mu)`"], ["Do two independent groups differ?", "two-sample t (Welch)", "`ttest_ind(a, b, equal_var=False)`"], ["Same units, before vs after?", "paired t", "`ttest_rel(before, after)`"], ["Are two categorical variables related?", "chi-square", "`chi2_contingency(table)`"], ["Tiny counts (expected < 5)", "Fisher's exact", "`fisher_exact(table)`"]] },
        { type: "code", code: `import numpy as np\nfrom scipy import stats\n\nrng = np.random.default_rng(0)\nmodel_a = rng.normal(0.80, 0.02, 10)                    # accuracy over 10 CV folds\nmodel_b = model_a + rng.normal(0.01, 0.005, 10)         # same folds → paired\nprint("Welch (ignores pairing): p =", round(stats.ttest_ind(model_a, model_b, equal_var=False).pvalue, 4))\nprint("paired t-test          : p =", round(stats.ttest_rel(model_a, model_b).pvalue, 6))\n\ntable = np.array([[90, 10], [70, 30]])                  # rows: plan A/B; cols: renewed / churned\nchi2, p, dof, expected = stats.chi2_contingency(table)\nprint(f"chi-square p = {p:.4f}; expected counts:\\n{expected}")` },
        { type: "callout", tone: "interview", text: "“Why use a paired test to compare two models?” → Both models are evaluated on the same folds, so fold difficulty affects both. Pairing removes that shared variation and tests the per-fold differences — far more powerful than treating the scores as independent." },
      ],
    },
    {
      id: "pitfalls",
      title: "Pitfalls",
      kicker: "Mistakes that sink analyses",
      icon: Table,
      blocks: [
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Reading p as P(H₀ is true).", "“Not significant” → “no effect”.", "Choosing the test or α after seeing the data.", "Running many tests without correction.", "Using an independent test on paired data.", "Ignoring effect size and practical importance."] },
      ],
    },
  ],

  exercises: [
    {
      id: "ci",
      title: "confidence_interval",
      level: "Easy",
      prompt: "Write `confidence_interval(mean, sd, n, z=1.96)` returning `(low, high)` = `mean ∓ z·sd/√n`, each rounded to 2 decimals.",
      hint: "`half = z * sd / math.sqrt(n)`",
      starter: `import math\n\ndef confidence_interval(mean, sd, n, z=1.96):\n    pass`,
      solution: `import math\n\ndef confidence_interval(mean, sd, n, z=1.96):\n    half = z * sd / math.sqrt(n)\n    return round(mean - half, 2), round(mean + half, 2)`,
      tests: [
        { call: "confidence_interval(100, 15, 25)", expected: "(94.12, 105.88)" },
        { call: "confidence_interval(100, 15, 100)", expected: "(97.06, 102.94)", label: "4× the data → half the width" },
      ],
    },
    {
      id: "p_from_z",
      title: "two_sided_p",
      level: "Easy",
      prompt: "Write `two_sided_p(z)` returning the two-sided p-value for a z statistic, rounded to 4 decimals (use `scipy.stats.norm`).",
      hint: "`2 * (1 - norm.cdf(abs(z)))`",
      starter: `from scipy.stats import norm\n\ndef two_sided_p(z):\n    pass`,
      solution: `from scipy.stats import norm\n\ndef two_sided_p(z):\n    return round(float(2 * norm.sf(abs(z))), 4)`,
      tests: [
        { call: "two_sided_p(1.96)", expected: "0.05" },
        { call: "two_sided_p(-2.0)", expected: "0.0455" },
        { call: "two_sided_p(0)", expected: "1.0" },
      ],
    },
    {
      id: "expected",
      title: "expected_counts",
      level: "Medium",
      prompt: "Write `expected_counts(table)` returning the chi-square expected counts `row_total × col_total / grand_total` for a 2-D list, as a list of lists of floats.",
      hint: "Compute row sums, column sums and the total, then fill each cell.",
      starter: `def expected_counts(table):\n    pass`,
      solution: `def expected_counts(table):\n    rows = [sum(r) for r in table]\n    cols = [sum(c) for c in zip(*table)]\n    total = sum(rows)\n    return [[r * c / total for c in cols] for r in rows]`,
      tests: [
        { call: "expected_counts([[10, 20], [30, 40]])", expected: "[[12.0, 18.0], [28.0, 42.0]]" },
        { call: "expected_counts([[90, 10], [70, 30]])", expected: "[[80.0, 20.0], [80.0, 20.0]]" },
      ],
    },
    {
      id: "compare",
      title: "compare_groups",
      level: "Interview",
      prompt: "Write `compare_groups(a, b, paired=False, alpha=0.05)` that runs a paired t-test (`ttest_rel`) when `paired`, otherwise Welch's t-test, and returns `(p_value rounded to 4, reject_h0)` with `reject_h0` a Python bool.",
      hint: "`stats.ttest_rel(a, b)` or `stats.ttest_ind(a, b, equal_var=False)`; compare `p < alpha`.",
      starter: `from scipy import stats\n\ndef compare_groups(a, b, paired=False, alpha=0.05):\n    pass`,
      solution: `from scipy import stats\n\ndef compare_groups(a, b, paired=False, alpha=0.05):\n    res = stats.ttest_rel(a, b) if paired else stats.ttest_ind(a, b, equal_var=False)\n    p = float(res.pvalue)\n    return round(p, 4), bool(p < alpha)`,
      tests: [
        { call: "compare_groups([0.80, 0.82, 0.78, 0.85, 0.81], [0.81, 0.83, 0.79, 0.86, 0.83], paired=True)[1]", expected: "True", label: "paired: consistent per-fold gains are significant" },
        { call: "compare_groups([0.80, 0.82, 0.78, 0.85, 0.81], [0.81, 0.83, 0.79, 0.86, 0.83])[1]", expected: "False", label: "unpaired: the same numbers look like noise" },
        { call: "compare_groups([1, 2, 3, 4, 5], [1, 2, 3, 4, 5], paired=False)", expected: "(1.0, False)" },
      ],
    },
  ],

  flashcards: [
    { q: "What does a p-value mean?", a: "The probability of observing data at least as extreme as yours if H₀ were true. Not the probability H₀ is true, and not an effect size." },
    { q: "Type I vs Type II error?", a: "Type I: rejecting a true H₀ (false positive, rate α). Type II: failing to reject a false H₀ (false negative, rate β). Power = 1 − β." },
    { q: "How do you interpret a 95% confidence interval?", a: "If you repeated the study many times, ~95% of intervals built this way would contain the true value." },
    { q: "When do you use a paired t-test?", a: "When the same units are measured twice (before/after, two models on the same folds)." },
    { q: "When do you use a chi-square test?", a: "To test association between two categorical variables using counts; use Fisher's exact when expected counts are below ~5." },
    { q: "What increases statistical power?", a: "Larger samples, larger true effects, lower variance, and a larger α." },
  ],

  cheatsheet: `import numpy as np
from scipy import stats

a, b = [12, 14, 15, 13, 16], [15, 17, 16, 18, 19]
print("Welch p:", round(stats.ttest_ind(a, b, equal_var=False).pvalue, 4))
print("paired p:", round(stats.ttest_rel(a, b).pvalue, 4))
print("chi2 p:", round(stats.chi2_contingency([[90, 10], [70, 30]])[1], 4))
m, se = np.mean(a), stats.sem(a)
print("95% CI (t):", np.round(stats.t.interval(0.95, len(a) - 1, m, se), 2))`,

  resources: [
    { group: "Video", label: "StatQuest — p-values, clearly explained", href: "https://www.youtube.com/watch?v=vemZtEM63GY" },
    { group: "Reading", label: "Seeing Theory — Frequentist inference", href: "https://seeing-theory.brown.edu/frequentist-inference/" },
    { group: "Official docs", label: "scipy.stats — statistical tests", href: "https://docs.scipy.org/doc/scipy/reference/stats.html#statistical-tests" },
  ],
};

export default lesson;
