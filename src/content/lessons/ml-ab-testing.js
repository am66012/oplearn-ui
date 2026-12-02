import { Lightbulb, Flask, Calculator, Eye, Robot, Warning } from "@phosphor-icons/react";

/**
 * Lesson: A/B testing for ML — design (unit, primary metric, guardrails), lift, MDE / α / power and sample size,
 * two-proportion z-test, peeking, multiple testing, when to stop, A/B testing an ML model
 * Source: AMJ/classnotes/stats-ab-testing.md · checklist AMJ/docs/02-math-and-statistics.md → "Statistics — P0"
 * (id differs from the Data Analyst path's "ab-testing")
 */
const lesson = {
  id: "ml-ab-testing",
  phaseId: "math-and-statistics",
  title: "A/B Testing & Experiment Design",
  subtitle: "Sample size, significance, peeking — and shipping ML models safely",
  minutes: 40,
  source: "AMJ/classnotes/stats-ab-testing.md",
  why: ["proving a new model helps users, not just offline metrics", "product and ML system-design interviews", "avoiding false wins", "“how would you A/B test a recommender?”"],
  outcomes: [
    "Design an experiment: unit, primary metric, guardrails",
    "Compute lift and run a two-proportion z-test",
    "Size a test from baseline, MDE, α and power",
    "Avoid peeking and multiple-testing traps, and A/B test an ML model",
  ],

  sections: [
    {
      id: "big-picture",
      title: "A/B tests: the gold standard for “did it work?”",
      kicker: "The big picture before the details",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "An **A/B test** randomly splits users into a control group (A, the current experience) and a treatment group (B, the change) and compares a metric. Randomization is the magic: it balances every confounder, known or unknown, so a significant difference can be attributed to the change — **causation**, not just correlation." },
        { type: "p", text: "For ML engineers this is how models really ship. A model with better offline AUC can still hurt revenue, latency or user trust; only an online experiment shows its real impact. A/B testing pulls together everything in this phase: distributions, the CLT, standard errors, hypothesis tests and power." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["5 · Evaluation", "offline metrics decide what's worth testing online"], ["9 · MLOps", "shadow mode, canary releases, online experiments"], ["10 · System design", "“how would you evaluate a new ranking model?”"], ["Product work", "pricing, UI changes, onboarding flows"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Randomize the unit (usually user), pick **one** primary metric, add guardrails.", "Fix α, power and the **MDE** up front → that gives the sample size.", "Don't stop the moment p < 0.05 (peeking).", "Report the lift with a confidence interval."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["Run an A/A test to check your pipeline: it should be “significant” only ~5% of the time.", "Check **sample ratio mismatch**: a 50/50 split that comes out 52/48 means something is broken.", "Run whole weeks to cover weekday/weekend cycles.", "Halving the MDE needs about 4× the sample.", "Watch novelty effects — new things get clicked at first."] },
        { type: "callout", tone: "interview", text: "“How would you A/B test a new recommendation model?” → Randomize by user; primary metric such as clicks or purchases per user; guardrails for latency, errors and diversity; size the test from baseline, MDE and power; run full weeks; check sample-ratio mismatch; decide with a CI on the lift — and, if it's risky, start with shadow mode and a small ramp." },
      ],
    },
    {
      id: "design",
      title: "Designing the experiment",
      kicker: "Decide before you look",
      icon: Flask,
      blocks: [
        { type: "table", head: ["Decision", "Example"], rows: [["Hypothesis", "the new checkout button raises conversion"], ["Randomization unit", "user (not page view — one person would see both)"], ["Primary metric", "conversion rate per user"], ["Guardrail metrics", "latency, error rate, refunds, unsubscribes"], ["α, power, MDE", "0.05, 0.8, +1 percentage point"], ["Duration", "until the planned sample size, in whole weeks"]] },
        { type: "p", text: "**Lift**: absolute = `p_B − p_A` (10% → 12% is +2 points); relative = `(p_B − p_A)/p_A` (+20%). Say which one you mean." },
      ],
    },
    {
      id: "analysis",
      title: "Analysing a conversion test",
      kicker: "Two-proportion z-test",
      icon: Calculator,
      blocks: [
        { type: "p", text: "Pool the rates under H₀: `p̂ = (x_A + x_B)/(n_A + n_B)`, `SE = √(p̂(1−p̂)(1/n_A + 1/n_B))`, `z = (p_B − p_A)/SE`." },
        { type: "code", code: `import numpy as np\nfrom scipy import stats\n\nxa, na = 200, 2000            # control: 10.0%\nxb, nb = 250, 2000            # treatment: 12.5%\npa, pb = xa / na, xb / nb\npool = (xa + xb) / (na + nb)\nse = np.sqrt(pool * (1 - pool) * (1 / na + 1 / nb))\nz = (pb - pa) / se\np = 2 * stats.norm.sf(abs(z))\nse_diff = np.sqrt(pa * (1 - pa) / na + pb * (1 - pb) / nb)\nprint(f"lift: +{pb - pa:.1%} absolute, +{(pb - pa) / pa:.0%} relative")\nprint(f"z = {z:.2f}, p = {p:.4f}")\nprint(f"95% CI for the lift: [{pb - pa - 1.96 * se_diff:+.2%}, {pb - pa + 1.96 * se_diff:+.2%}]")` },
      ],
    },
    {
      id: "sizing",
      title: "Sample size and power",
      kicker: "How many users do you need?",
      icon: Calculator,
      blocks: [
        { type: "p", text: "Per group, for proportions: `n ≈ (z₁₋α/₂ + z₁₋β)² · 2p(1−p) / MDE²`. Smaller MDEs and rarer baselines need much bigger tests." },
        { type: "code", code: `import math\nfrom scipy.stats import norm\n\ndef n_per_group(p, mde, alpha=0.05, power=0.8):\n    z = norm.ppf(1 - alpha / 2) + norm.ppf(power)\n    return math.ceil(z ** 2 * 2 * p * (1 - p) / mde ** 2)\n\nfor mde in (0.02, 0.01, 0.005):\n    print(f"baseline 10%, MDE {mde:.1%} → {n_per_group(0.10, mde):>7,} users per group")` },
        {
          type: "predict",
          id: "mde",
          prompt: "A test needs 3,500 users per group to detect a 2-point lift. Roughly how many to detect a 1-point lift?",
          options: ["1,750", "3,500", "7,000", "14,000"],
          answer: 3,
          explain: "n scales with 1/MDE², so halving the MDE needs about **4×** the users: ~14,000.",
        },
      ],
    },
    {
      id: "peeking",
      title: "Peeking and multiple testing",
      kicker: "How false wins happen",
      icon: Eye,
      blocks: [
        { type: "p", text: "**Peeking** — checking every day and stopping the first time p < 0.05 — inflates the false-positive rate far above 5%. **Multiple testing** — many metrics or variants — does the same. Fix: pre-register the sample size, or use sequential methods; correct for many comparisons (Bonferroni: test each at α/m)." },
        { type: "code", code: `import numpy as np\nfrom scipy import stats\n\n# 1,000 A/A tests (no real difference), each checked 20 times as users arrive\nrng = np.random.default_rng(0)\nchecks = np.arange(500, 10_001, 500)\nca = rng.binomial(1, 0.1, (1000, 10_000)).cumsum(axis=1)[:, checks - 1]   # conversions so far, group A\ncb = rng.binomial(1, 0.1, (1000, 10_000)).cumsum(axis=1)[:, checks - 1]\npool = (ca + cb) / (2 * checks)\nz = (cb - ca) / checks / np.sqrt(pool * (1 - pool) * 2 / checks)\nsignificant = 2 * stats.norm.sf(np.abs(z)) < 0.05\nprint(f"false positives, stop at first p<0.05: {significant.any(axis=1).mean():.1%}")\nprint(f"false positives, one look at the end : {significant[:, -1].mean():.1%}")` },
      ],
    },
    {
      id: "ml",
      title: "A/B testing an ML model",
      kicker: "From offline metric to real impact",
      icon: Robot,
      blocks: [
        { type: "list", ordered: true, items: ["**Offline** evaluation on held-out data (AUC, RMSE…).", "**Shadow mode**: the new model scores live traffic without affecting users — check latency and errors and compare predictions.", "**Canary / ramp**: 1% → 5% → 50% of users, watching guardrails.", "**A/B test** on the business metric, sized in advance.", "Ship, then monitor for drift."] },
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Randomizing by request when users see both variants.", "Many metrics, then reporting whichever one won.", "Stopping early on a lucky streak.", "Ignoring guardrails (latency, revenue) because the primary metric improved.", "Novelty effects in short tests.", "Sample ratio mismatch."] },
      ],
    },
  ],

  exercises: [
    {
      id: "lift",
      title: "lift",
      level: "Easy",
      prompt: "Write `lift(p_control, p_treatment)` returning `(absolute, relative)` lift, each rounded to 4 decimals.",
      hint: "`(pt - pc, (pt - pc) / pc)`",
      starter: `def lift(p_control, p_treatment):\n    pass`,
      solution: `def lift(p_control, p_treatment):\n    d = p_treatment - p_control\n    return round(d, 4), round(d / p_control, 4)`,
      tests: [
        { call: "lift(0.10, 0.12)", expected: "(0.02, 0.2)" },
        { call: "lift(0.05, 0.04)", expected: "(-0.01, -0.2)", label: "a negative lift" },
      ],
    },
    {
      id: "z_test",
      title: "two_proportion_z",
      level: "Medium",
      prompt: "Write `two_proportion_z(xa, na, xb, nb)` returning `(z, p_value)` from the pooled two-proportion z-test (two-sided), rounded to 3 and 4 decimals.",
      hint: "Pooled p̂, `SE = sqrt(p̂(1−p̂)(1/na + 1/nb))`, `z = (pb − pa)/SE`, `p = 2·norm.sf(|z|)`.",
      starter: `import math\nfrom scipy.stats import norm\n\ndef two_proportion_z(xa, na, xb, nb):\n    pass`,
      solution: `import math\nfrom scipy.stats import norm\n\ndef two_proportion_z(xa, na, xb, nb):\n    pa, pb = xa / na, xb / nb\n    pool = (xa + xb) / (na + nb)\n    se = math.sqrt(pool * (1 - pool) * (1 / na + 1 / nb))\n    z = (pb - pa) / se\n    return round(z, 3), round(float(2 * norm.sf(abs(z))), 4)`,
      tests: [
        { call: "two_proportion_z(200, 2000, 250, 2000)", expected: "(2.502, 0.0124)" },
        { call: "two_proportion_z(100, 1000, 100, 1000)", expected: "(0.0, 1.0)", label: "identical groups" },
      ],
    },
    {
      id: "sample_size",
      title: "n_per_group",
      level: "Medium",
      prompt: "Write `n_per_group(p, mde, alpha=0.05, power=0.8)` returning the users needed per group, `ceil((z₁₋α/₂ + z_power)² · 2p(1−p) / mde²)`.",
      hint: "`z = norm.ppf(1 - alpha/2) + norm.ppf(power)`",
      starter: `import math\nfrom scipy.stats import norm\n\ndef n_per_group(p, mde, alpha=0.05, power=0.8):\n    pass`,
      solution: `import math\nfrom scipy.stats import norm\n\ndef n_per_group(p, mde, alpha=0.05, power=0.8):\n    z = norm.ppf(1 - alpha / 2) + norm.ppf(power)\n    return math.ceil(z ** 2 * 2 * p * (1 - p) / mde ** 2)`,
      tests: [
        { call: "n_per_group(0.10, 0.02)", expected: "3532" },
        { call: "n_per_group(0.10, 0.01) / n_per_group(0.10, 0.02) > 3.9", expected: "True", label: "half the MDE → ~4× the users" },
      ],
    },
    {
      id: "decide",
      title: "decide",
      level: "Interview",
      prompt: "Write `decide(p_values, alpha=0.05)` that applies a **Bonferroni** correction across several metrics' p-values and returns the list of indices that remain significant (`p < alpha / m`).",
      hint: "`m = len(p_values)`; keep `i` where `p < alpha / m`.",
      starter: `def decide(p_values, alpha=0.05):\n    pass`,
      solution: `def decide(p_values, alpha=0.05):\n    m = len(p_values)\n    return [i for i, p in enumerate(p_values) if p < alpha / m]`,
      tests: [
        { call: "decide([0.04, 0.001, 0.2, 0.012])", expected: "[1, 3]", label: "0.04 isn't significant once 4 metrics are tested" },
        { call: "decide([0.03])", expected: "[0]" },
      ],
    },
  ],

  flashcards: [
    { q: "How would you A/B test a new ML model?", a: "Randomize by user, choose one primary business metric plus guardrails (latency, errors), size the test from baseline/MDE/power, run full weeks, check sample-ratio mismatch, decide with a CI on the lift — often after shadow mode and a gradual ramp." },
    { q: "What is the MDE?", a: "Minimum detectable effect: the smallest lift the test is designed to detect with the chosen power; it drives the sample size (n ∝ 1/MDE²)." },
    { q: "Why is peeking a problem?", a: "Repeatedly checking and stopping at the first p < 0.05 inflates the false-positive rate well above α." },
    { q: "Absolute vs relative lift?", a: "Absolute: p_B − p_A (10% → 12% = +2 points). Relative: (p_B − p_A)/p_A (+20%)." },
    { q: "What is a guardrail metric?", a: "A metric that must not get worse (latency, errors, revenue, unsubscribes) even if the primary metric improves." },
    { q: "What is sample ratio mismatch?", a: "The observed split differs from the planned split (e.g. 52/48 instead of 50/50) — a sign of a bug in assignment or logging; don't trust the results." },
  ],

  cheatsheet: `import math
from scipy.stats import norm

def z_test(xa, na, xb, nb):
    pool = (xa + xb) / (na + nb)
    z = (xb / nb - xa / na) / math.sqrt(pool * (1 - pool) * (1 / na + 1 / nb))
    return round(z, 3), round(2 * norm.sf(abs(z)), 4)

print("z, p:", z_test(200, 2000, 250, 2000))
z = norm.ppf(0.975) + norm.ppf(0.8)
print("n per group (10% → 12%):", math.ceil(z ** 2 * 2 * 0.1 * 0.9 / 0.02 ** 2))`,

  resources: [
    { group: "Book", label: "Trustworthy Online Controlled Experiments (Kohavi et al.)", href: "https://experimentguide.com/" },
    { group: "Reading", label: "Evan Miller — How not to run an A/B test", href: "https://www.evanmiller.org/how-not-to-run-an-ab-test.html" },
    { group: "Tool", label: "Evan Miller — Sample size calculator", href: "https://www.evanmiller.org/ab-testing/sample-size.html" },
  ],
};

export default lesson;
