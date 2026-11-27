import { Clipboard, Eye, Flask, Scales, ShieldCheck, Target, WarningOctagon } from "@phosphor-icons/react";

/**
 * Lesson: A/B testing — the brief, randomization unit, SRM, two-proportion z-test, p-values, significance vs impact,
 * sample size, peeking, guardrails and post-hoc segments
 * Source checklist: AMJ/data-analyst/docs/05-statistics.md → "Experiments — P0"
 */
const ZTEST = `import math\nfrom scipy.stats import norm\n\ndef ztest(conv_a, n_a, conv_b, n_b):\n    p_a, p_b = conv_a / n_a, conv_b / n_b\n    pooled = (conv_a + conv_b) / (n_a + n_b)\n    se = math.sqrt(pooled * (1 - pooled) * (1 / n_a + 1 / n_b))\n    z = (p_b - p_a) / se\n    return z, 2 * (1 - norm.cdf(abs(z)))\n`;

const lesson = {
  id: "ab-testing",
  phaseId: "da-stats",
  title: "A/B Tests: Significance vs Impact",
  subtitle: "Design, read and critique an experiment",
  minutes: 55,
  source: "AMJ/data-analyst/docs/05-statistics.md",
  why: ["experiment readouts", "“walk me through an A/B test” questions", "product analyst roles", "stopping bad ship decisions"],
  outcomes: [
    "Write an experiment brief before launch: metric, unit, guardrails, decision rule",
    "Check sample ratio mismatch, then compute lift, a z-test and a CI",
    "Explain a p-value correctly and separate statistical from practical significance",
    "Size a test, and explain why peeking and post-hoc segments mislead",
  ],

  sections: [
    {
      id: "brief",
      title: "The experiment brief",
      kicker: "Decide before you look",
      icon: Clipboard,
      blocks: [
        { type: "p", text: "Write the brief **before** launch. If you decide what “better” means after seeing the data, you will find something that looks better." },
        {
          type: "table",
          head: ["Field", "Checkout-button example"],
          rows: [
            ["Hypothesis", "A bigger “Pay now” button increases checkout completion"],
            ["Primary metric", "checkout conversion: users who paid ÷ users who reached checkout"],
            ["Unit of randomization", "user (logged-in id), 50/50"],
            ["Guardrails", "revenue per user, payment errors, refund rate, page load time"],
            ["Minimum effect worth shipping", "+1 percentage point (from 30% to 31%)"],
            ["Sample size / duration", "computed from baseline and MDE — whole weeks, to cover weekday cycles"],
            ["Decision rule", "ship if significant at 5%, lift ≥ MDE, and no guardrail harmed"],
          ],
        },
        { type: "callout", tone: "info", text: "**Randomize by user**, not page view: a user who sees both versions contaminates both, and page views from the same person aren't independent, so the stats underestimate noise." },
      ],
    },
    {
      id: "srm",
      title: "Sample ratio mismatch",
      kicker: "Check the split before the lift",
      icon: Scales,
      blocks: [
        { type: "p", text: "If you planned 50/50 and got 50,000 vs 51,200, something in assignment or logging is broken (a redirect losing users, a bot filter hitting one arm). Read **no** results until it's explained." },
        { type: "code", code: `from scipy.stats import chisquare\n\nfor a, b in [(10_000, 10_090), (50_000, 51_200)]:\n    p = chisquare([a, b]).pvalue          # expected: equal split\n    flag = "SRM — stop and debug" if p < 0.001 else "ok"\n    print(f"{a:,} vs {b:,}: p = {p:.5f}  → {flag}")` },
        { type: "callout", tone: "tip", text: "A very strict threshold (p < 0.001) is common for SRM: you run this check on every experiment and only want to flag real breakage." },
      ],
    },
    {
      id: "ztest",
      title: "Reading the result",
      kicker: "Lift, z-test, confidence interval",
      icon: Target,
      blocks: [
        { type: "p", text: "For a conversion metric, compare two proportions. The **z-test** asks how many standard errors apart the two rates are; the **confidence interval** for the difference shows the plausible size of the effect." },
        { type: "code", code: `${ZTEST}\nconv_a, n_a = 3_000, 10_000     # control: 30.0%\nconv_b, n_b = 3_150, 10_000     # treatment: 31.5%\n\nz, p = ztest(conv_a, n_a, conv_b, n_b)\ndiff = conv_b / n_b - conv_a / n_a\nse_diff = math.sqrt((conv_a / n_a) * (1 - conv_a / n_a) / n_a + (conv_b / n_b) * (1 - conv_b / n_b) / n_b)\nprint(f"absolute lift {diff:+.1%}, relative lift {diff / (conv_a / n_a):+.1%}")\nprint(f"z = {z:.2f}, p = {p:.4f}")\nprint(f"95% CI for the difference: {diff - 1.96 * se_diff:+.2%} to {diff + 1.96 * se_diff:+.2%}")` },
        {
          type: "predict",
          id: "pvalue",
          prompt: "A test reports **p = 0.03**. Which statement is correct?",
          options: ["There's a 97% chance the treatment works", "If there were truly no difference, data this extreme would show up about 3% of the time", "The effect is 3%", "There's a 3% chance the result is wrong"],
          answer: 1,
          explain: "A p-value is how **surprising the data is assuming no real difference**. It is not the probability the treatment works, and it says nothing about how big the effect is — that's what the interval is for.",
        },
      ],
    },
    {
      id: "practical",
      title: "Significant vs worth shipping",
      kicker: "Statistical vs practical significance",
      icon: Scales,
      blocks: [
        { type: "p", text: "With enough users, a tiny effect becomes “significant”. Whether it's **worth shipping** depends on its size relative to cost, risk and the minimum effect you set in the brief." },
        { type: "code", code: `${ZTEST}\nfor n in (10_000, 1_000_000):\n    a, b = int(0.300 * n), int(0.302 * n)        # +0.2 points\n    z, p = ztest(a, n, b, n)\n    print(f"n per arm {n:>9,}: lift +0.2 pts, p = {p:.4f}  {'significant' if p < 0.05 else 'not significant'}")` },
        { type: "callout", tone: "interview", text: "“Walk through an A/B test of a checkout button.” → Hypothesis and primary metric; randomize by user; guardrails; size the test from baseline and MDE; run whole weeks without peeking; check SRM; read lift **with a CI**; check guardrails; ship only if significant *and* above the MDE." },
      ],
    },
    {
      id: "power",
      title: "Sample size and errors",
      kicker: "Type I, Type II, power",
      icon: Flask,
      blocks: [
        { type: "table", head: ["", "Means", "Controlled by"], rows: [["Type I error (α)", "false win — ship something that does nothing", "significance level, usually 5%"], ["Type II error (β)", "missed win — a real effect you didn't detect", "sample size; power = 1 − β, usually 80%"]] },
        { type: "p", text: "Per-arm sample size for two proportions: `n = (z₁₋α/₂ + z₁₋β)² × (p₁(1−p₁) + p₂(1−p₂)) / (p₂ − p₁)²`. Small baselines and small effects need a lot of users." },
        { type: "code", code: `import math\nfrom scipy.stats import norm\n\ndef sample_size(p_base, mde_abs, alpha=0.05, power=0.8):\n    p2 = p_base + mde_abs\n    z = norm.ppf(1 - alpha / 2) + norm.ppf(power)\n    return math.ceil(z**2 * (p_base * (1 - p_base) + p2 * (1 - p2)) / mde_abs**2)\n\nfor base, mde in [(0.30, 0.01), (0.30, 0.03), (0.05, 0.005), (0.05, 0.01)]:\n    print(f"baseline {base:.0%}, detect +{mde:.1%}: {sample_size(base, mde):,} users per arm")` },
      ],
    },
    {
      id: "peeking",
      title: "Why you don't peek",
      kicker: "Stopping early inflates false wins",
      icon: Eye,
      blocks: [
        { type: "p", text: "Checking every day and stopping the first time p < 0.05 gives the noise many chances to cross the line. Simulate 2,000 **A/A tests** (no real difference) checked daily for 20 days:" },
        { type: "code", code: `import numpy as np\nfrom scipy.stats import norm\n\nrng = np.random.default_rng(0)\nsims, days, per_day, p = 2000, 20, 200, 0.3\na = rng.binomial(per_day, p, (sims, days)).cumsum(axis=1)\nb = rng.binomial(per_day, p, (sims, days)).cumsum(axis=1)\nn = per_day * np.arange(1, days + 1)\npooled = (a + b) / (2 * n)\nz = (b / n - a / n) / np.sqrt(pooled * (1 - pooled) * 2 / n)\nsig = 2 * (1 - norm.cdf(np.abs(z))) < 0.05\n\nprint(f"false wins checking once at the end: {sig[:, -1].mean():.1%}")\nprint(f"false wins stopping at first p<0.05:  {sig.any(axis=1).mean():.1%}")` },
        { type: "callout", tone: "interview", text: "“Why not stop the test the first day it looks good?” → Early results are noisy and repeated looks multiply the chance of a false win (here from ~5% to several times that). Fix the sample size in advance, or use a method designed for continuous monitoring (sequential tests)." },
      ],
    },
    {
      id: "pitfalls",
      title: "Guardrails and segments",
      kicker: "Reading beyond the primary metric",
      icon: ShieldCheck,
      blocks: [
        { type: "list", items: ["**Guardrails**: a conversion win that hurts revenue per user, latency or refunds is not a win.", "**Conversion up, AOV down?** Check revenue per user (the combined effect), which products shifted, and whether discounts drove it.", "**Post-hoc segments** (“it worked in Pune on Android”) — slice enough ways and something wins by chance. Treat it as a hypothesis for a new test unless it was declared up front.", "**Novelty effects**: early lifts can fade; look at the trend over the test."] },
        { type: "callout", tone: "warn", title: "Also watch out for", items: ["Reading the lift before checking the split (SRM).", "Calling p = 0.03 “97% sure it works”.", "Shipping a significant but tiny effect below the MDE.", "Peeking daily and stopping on the first win.", "Shipping on a winning slice found after the fact."] },
      ],
    },
  ],

  exercises: [
    {
      id: "relative_lift",
      title: "relative_lift",
      level: "Easy",
      prompt: "Write `relative_lift(conv_a, n_a, conv_b, n_b)` returning B's lift over A in **percent of A's rate**, rounded to 1 decimal.",
      hint: "`(p_b - p_a) / p_a * 100`",
      starter: `def relative_lift(conv_a, n_a, conv_b, n_b):\n    pass`,
      solution: `def relative_lift(conv_a, n_a, conv_b, n_b):\n    p_a, p_b = conv_a / n_a, conv_b / n_b\n    return round((p_b - p_a) / p_a * 100, 1)`,
      tests: [
        { call: "relative_lift(100, 1000, 120, 1000)", expected: "20.0" },
        { call: "relative_lift(300, 1000, 285, 1000)", expected: "-5.0" },
      ],
    },
    {
      id: "is_srm",
      title: "is_srm",
      level: "Easy",
      prompt: "Write `is_srm(n_a, n_b, alpha=0.001)` returning `True` when a chi-square test against a 50/50 split gives p < `alpha`.",
      hint: "`from scipy.stats import chisquare`; `chisquare([n_a, n_b]).pvalue < alpha` — wrap in `bool()`.",
      starter: `from scipy.stats import chisquare\n\ndef is_srm(n_a, n_b, alpha=0.001):\n    pass`,
      solution: `from scipy.stats import chisquare\n\ndef is_srm(n_a, n_b, alpha=0.001):\n    return bool(chisquare([n_a, n_b]).pvalue < alpha)`,
      tests: [
        { call: "is_srm(5000, 5000)", expected: "False" },
        { call: "is_srm(5000, 5300)", expected: "False" },
        { call: "is_srm(5000, 5500)", expected: "True" },
      ],
    },
    {
      id: "two_prop_z",
      title: "two_prop_z",
      level: "Medium",
      prompt: "Write `two_prop_z(conv_a, n_a, conv_b, n_b)` returning `(z, p)` from a pooled two-proportion z-test (two-sided), each rounded to 3 decimals.",
      hint: "Pooled rate `(conv_a + conv_b) / (n_a + n_b)`; `se = sqrt(pooled * (1 - pooled) * (1/n_a + 1/n_b))`; `p = 2 * (1 - norm.cdf(abs(z)))`.",
      starter: `import math\nfrom scipy.stats import norm\n\ndef two_prop_z(conv_a, n_a, conv_b, n_b):\n    pass`,
      solution: `import math\nfrom scipy.stats import norm\n\ndef two_prop_z(conv_a, n_a, conv_b, n_b):\n    p_a, p_b = conv_a / n_a, conv_b / n_b\n    pooled = (conv_a + conv_b) / (n_a + n_b)\n    se = math.sqrt(pooled * (1 - pooled) * (1 / n_a + 1 / n_b))\n    z = (p_b - p_a) / se\n    return round(z, 3), round(float(2 * (1 - norm.cdf(abs(z)))), 3)`,
      tests: [
        { call: "two_prop_z(100, 1000, 120, 1000)", expected: "(1.429, 0.153)" },
        { call: "two_prop_z(3000, 10000, 3150, 10000)[1] < 0.05", expected: "True", label: "30.0% vs 31.5% on 10k each is significant" },
      ],
    },
    {
      id: "sample_size",
      title: "sample_size",
      level: "Medium",
      prompt: "Write `sample_size(p_base, mde_abs, alpha=0.05, power=0.8)` returning the per-arm sample size from the formula in the lesson, rounded **up**.",
      hint: "`z = norm.ppf(1 - alpha / 2) + norm.ppf(power)`; `n = z**2 * (p1*(1-p1) + p2*(1-p2)) / mde**2`; `math.ceil`.",
      starter: `import math\nfrom scipy.stats import norm\n\ndef sample_size(p_base, mde_abs, alpha=0.05, power=0.8):\n    pass`,
      solution: `import math\nfrom scipy.stats import norm\n\ndef sample_size(p_base, mde_abs, alpha=0.05, power=0.8):\n    p2 = p_base + mde_abs\n    z = norm.ppf(1 - alpha / 2) + norm.ppf(power)\n    return math.ceil(z ** 2 * (p_base * (1 - p_base) + p2 * (1 - p2)) / mde_abs ** 2)`,
      tests: [
        { call: "sample_size(0.10, 0.02)", expected: "3839" },
        { call: "sample_size(0.10, 0.01) > 3 * sample_size(0.10, 0.02)", expected: "True", label: "halving the MDE needs ~4× the users" },
      ],
    },
    {
      id: "decision",
      title: "decision",
      level: "Interview",
      prompt: "Write `decision(p_value, lift, mde, guardrail_ok=True)` returning: `\"no evidence\"` if `p_value >= 0.05`; else `\"blocked by guardrail\"` if not `guardrail_ok`; else `\"too small to ship\"` if `lift < mde`; else `\"ship\"`.",
      hint: "Check the conditions in exactly that order.",
      starter: `def decision(p_value, lift, mde, guardrail_ok=True):\n    pass`,
      solution: `def decision(p_value, lift, mde, guardrail_ok=True):\n    if p_value >= 0.05:\n        return "no evidence"\n    if not guardrail_ok:\n        return "blocked by guardrail"\n    if lift < mde:\n        return "too small to ship"\n    return "ship"`,
      tests: [
        { call: "decision(0.20, 0.03, 0.01)", expected: "'no evidence'" },
        { call: "decision(0.01, 0.002, 0.01)", expected: "'too small to ship'" },
        { call: "decision(0.01, 0.02, 0.01, guardrail_ok=False)", expected: "'blocked by guardrail'" },
        { call: "decision(0.01, 0.02, 0.01)", expected: "'ship'" },
      ],
    },
  ],

  flashcards: [
    { q: "What is a p-value?", a: "How surprising the observed data would be if there were truly no difference. Not the probability the treatment works, and not the effect size." },
    { q: "Type I vs Type II error?", a: "Type I: a false win (shipping a change that does nothing), controlled by α. Type II: missing a real win, reduced by more data (power)." },
    { q: "Why not stop the test the first day it looks good?", a: "Repeated looks give noise many chances to cross p < 0.05, inflating false wins. Fix the sample size or use a sequential method." },
    { q: "What is sample ratio mismatch?", a: "The observed split differs from the planned one beyond chance (e.g. 50,000 vs 51,200). It signals broken assignment or logging — don't read results until it's fixed." },
    { q: "Conversion is up and AOV is down. What do you check?", a: "Revenue per user (the net effect), which products/categories shifted, discount usage, and guardrails such as refunds." },
    { q: "Statistical vs practical significance?", a: "Statistical: unlikely under no effect. Practical: big enough to matter versus cost and the minimum effect set before launch. Large samples make tiny effects significant." },
  ],

  cheatsheet: `import math
from scipy.stats import chisquare, norm

conv_a, n_a, conv_b, n_b = 3000, 10000, 3150, 10000
print("SRM p:", round(chisquare([n_a, n_b]).pvalue, 4))          # check the split first
p_a, p_b = conv_a / n_a, conv_b / n_b
pooled = (conv_a + conv_b) / (n_a + n_b)
z = (p_b - p_a) / math.sqrt(pooled * (1 - pooled) * (1 / n_a + 1 / n_b))
p = 2 * (1 - norm.cdf(abs(z)))
se = math.sqrt(p_a * (1 - p_a) / n_a + p_b * (1 - p_b) / n_b)
print(f"lift {p_b - p_a:+.2%}  z={z:.2f}  p={p:.4f}  CI {p_b - p_a - 1.96 * se:+.2%}..{p_b - p_a + 1.96 * se:+.2%}")`,

  resources: [
    { group: "Reading", label: "Trustworthy Online Controlled Experiments (Kohavi)", href: "https://experimentguide.com/" },
    { group: "Tools", label: "Evan Miller — sample size calculator", href: "https://www.evanmiller.org/ab-testing/sample-size.html" },
    { group: "Reading", label: "Evan Miller — how not to run an A/B test", href: "https://www.evanmiller.org/how-not-to-run-an-ab-test.html" },
  ],
};

export default lesson;
