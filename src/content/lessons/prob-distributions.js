import { Lightbulb, Bell, ChartBar, Coins, ListChecks, Timer } from "@phosphor-icons/react";

/**
 * Lesson: Common distributions — Bernoulli, Binomial, Normal (empirical rule, z-scores), Poisson, Uniform, a chooser
 * Source: AMJ/classnotes/prob-distributions.md · checklist AMJ/docs/02-math-and-statistics.md → "Probability — P0"
 */
const lesson = {
  id: "prob-distributions",
  phaseId: "math-and-statistics",
  title: "Common Distributions",
  subtitle: "Bernoulli, Binomial, Normal, Poisson, Uniform — and when to use each",
  minutes: 40,
  source: "AMJ/classnotes/prob-distributions.md",
  why: ["modelling clicks, counts and noise", "weight initialization", "A/B-test math on conversion rates", "“when would you use a Poisson?”"],
  outcomes: [
    "Recognize the story behind each of the five core distributions",
    "Use their mean and variance formulas",
    "Apply the 68–95–99.7 rule and z-scores for the Normal",
    "Pick a distribution from a data story — and spot when Poisson doesn't fit",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Distributions: reusable models of randomness",
      kicker: "The big picture before the details",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "A handful of distributions describe a surprising amount of real data. A click is **Bernoulli**, the number of conversions out of n visitors is **Binomial**, measurement noise and averages are **Normal**, arrivals per hour are **Poisson**, and a random number generator is **Uniform**. Knowing their stories lets you pick a model, sanity-check data and reason about uncertainty quickly." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["2 · Statistics", "confidence intervals and tests assume Normal or Binomial behaviour"], ["5 · Classical ML", "linear regression's Normal noise; logistic regression's Bernoulli labels; Poisson regression for counts"], ["6 · Deep learning", "Normal/Uniform weight initialization; dropout is Bernoulli"], ["10 · System design", "traffic and request arrivals (Poisson); A/B-test conversion rates (Binomial)"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["One yes/no → Bernoulli(p). Count of yeses in n tries → Binomial(n, p).", "Symmetric continuous noise, averages → Normal(μ, σ²).", "Counts of rare events per interval → Poisson(λ), with mean = variance = λ.", "Flat over a range → Uniform(a, b)."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["`scipy.stats` has every distribution: `.pmf/.pdf`, `.cdf`, `.rvs`, `.mean()`, `.var()`.", "Bernoulli variance p(1−p) peaks at 0.5 — rare events have small variance.", "Check Poisson by comparing mean and variance; variance ≫ mean means overdispersion.", "Standardize with `z = (x − μ)/σ` to compare values on different scales.", "Plot a histogram before assuming any distribution."] },
        { type: "callout", tone: "interview", text: "“When would you use a Poisson distribution?” → For counts of independent events in a fixed interval at a roughly constant rate — tickets per day, errors per hour. Check that the variance is close to the mean; if it's much larger, use a negative binomial." },
      ],
    },
    {
      id: "bernoulli-binomial",
      title: "Bernoulli and Binomial",
      kicker: "Yes/no, and how many yeses",
      icon: Coins,
      blocks: [
        { type: "table", head: ["", "Bernoulli(p)", "Binomial(n, p)"], rows: [["Story", "one trial: success with probability p", "number of successes in n independent trials"], ["P(X = k)", "p for 1, 1−p for 0", "`C(n,k) pᵏ (1−p)ⁿ⁻ᵏ`"], ["Mean", "p", "np"], ["Variance", "p(1−p)", "np(1−p)"]] },
        { type: "code", code: `import numpy as np\nimport matplotlib.pyplot as plt\nfrom scipy import stats\n\nn, p = 100, 0.03                                   # 100 visitors, 3% conversion\nk = np.arange(0, 12)\nplt.figure(figsize=(7, 3.2))\nplt.bar(k, stats.binom.pmf(k, n, p), color="#6366f1")\nplt.title(f"Conversions out of {n} visitors at p = {p}: mean {n * p}, SD {np.sqrt(n * p * (1 - p)):.2f}")\nplt.xlabel("number of conversions"); plt.grid(alpha=0.3)\nprint("P(no conversions at all) =", round(stats.binom.pmf(0, n, p), 4))` },
      ],
    },
    {
      id: "normal",
      title: "Normal (Gaussian)",
      kicker: "The bell curve",
      icon: Bell,
      blocks: [
        { type: "p", text: "`N(μ, σ²)`: symmetric, mean = median = mode. About **68%** of the mass lies within 1σ, **95%** within 2σ, **99.7%** within 3σ. Standardize with `z = (x − μ)/σ`. It matters in ML because of linear-regression noise, weight initialization, and the Central Limit Theorem (averages look Normal)." },
        { type: "code", code: `from scipy import stats\n\nfor k in (1, 2, 3):\n    print(f"P(|Z| < {k}) = {stats.norm.cdf(k) - stats.norm.cdf(-k):.4f}")\nmu, sigma = 170, 8                              # heights in cm\nx = 186\nprint(f"height {x} cm → z = {(x - mu) / sigma:.1f} → taller than {stats.norm.cdf((x - mu) / sigma):.1%} of people")` },
        {
          type: "predict",
          id: "empirical",
          prompt: "Exam scores are Normal with mean 70 and SD 10. Roughly what share scored between 50 and 90?",
          options: ["68%", "95%", "99.7%", "50%"],
          answer: 1,
          explain: "50 and 90 are 2 SDs from the mean, so about **95%** (empirical rule).",
        },
      ],
    },
    {
      id: "poisson-uniform",
      title: "Poisson and Uniform",
      kicker: "Counts, and flat randomness",
      icon: Timer,
      blocks: [
        { type: "p", text: "**Poisson(λ)**: `P(X = k) = e^−λ λᵏ / k!`, with **mean = variance = λ** — a fingerprint you can check. **Uniform(a, b)**: every value equally likely, mean `(a+b)/2`, variance `(b−a)²/12`." },
        { type: "code", code: `import numpy as np\nfrom scipy import stats\n\nrng = np.random.default_rng(0)\nposs = rng.poisson(4, 10_000)                     # e.g. support tickets per day\nprint(f"Poisson(4) sample: mean {poss.mean():.2f}, variance {poss.var():.2f}  ← about equal")\nclustered = rng.negative_binomial(2, 2 / 6, 10_000)\nprint(f"clustered counts:  mean {clustered.mean():.2f}, variance {clustered.var():.2f}  ← overdispersed, Poisson is a poor fit")\nu = rng.uniform(0, 1, 100_000)\nprint(f"Uniform(0,1): mean {u.mean():.3f} (0.5), variance {u.var():.4f} (1/12 = {1 / 12:.4f})")` },
      ],
    },
    {
      id: "chooser",
      title: "Quick chooser",
      kicker: "Story → distribution",
      icon: ListChecks,
      blocks: [
        { type: "table", head: ["Story", "Start with"], rows: [["One yes/no outcome", "Bernoulli"], ["k successes out of n independent trials", "Binomial"], ["Symmetric continuous noise; averages", "Normal"], ["Counts of rare, independent events in time/space", "Poisson"], ["Flat over an interval", "Uniform"]] },
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Assuming Normal for skewed data (income, latency).", "Using Poisson when events cluster (variance ≫ mean).", "Binomial with trials that aren't independent or have different p.", "Forgetting a PDF value isn't a probability."] },
      ],
    },
  ],

  exercises: [
    {
      id: "bernoulli",
      title: "bernoulli_stats",
      level: "Easy",
      prompt: "Write `bernoulli_stats(p)` returning `(mean, variance)` of a Bernoulli(p), each rounded to 4 decimals.",
      hint: "`(p, p * (1 - p))`",
      starter: `def bernoulli_stats(p):\n    pass`,
      solution: `def bernoulli_stats(p):\n    return round(p, 4), round(p * (1 - p), 4)`,
      tests: [
        { call: "bernoulli_stats(0.5)", expected: "(0.5, 0.25)" },
        { call: "bernoulli_stats(0.1)", expected: "(0.1, 0.09)" },
      ],
    },
    {
      id: "binomial_pmf",
      title: "binomial_pmf",
      level: "Easy",
      prompt: "Write `binomial_pmf(k, n, p)` using `math.comb`, rounded to 4 decimals.",
      hint: "`comb(n, k) * p**k * (1 - p)**(n - k)`",
      starter: `import math\n\ndef binomial_pmf(k, n, p):\n    pass`,
      solution: `import math\n\ndef binomial_pmf(k, n, p):\n    return round(math.comb(n, k) * p ** k * (1 - p) ** (n - k), 4)`,
      tests: [
        { call: "binomial_pmf(2, 4, 0.5)", expected: "0.375" },
        { call: "binomial_pmf(0, 3, 0.2)", expected: "0.512" },
      ],
    },
    {
      id: "poisson_pmf",
      title: "poisson_pmf",
      level: "Medium",
      prompt: "Write `poisson_pmf(k, lam)` returning `e^−λ λᵏ / k!`, rounded to 4 decimals.",
      hint: "`math.exp(-lam) * lam**k / math.factorial(k)`",
      starter: `import math\n\ndef poisson_pmf(k, lam):\n    pass`,
      solution: `import math\n\ndef poisson_pmf(k, lam):\n    return round(math.exp(-lam) * lam ** k / math.factorial(k), 4)`,
      tests: [
        { call: "poisson_pmf(0, 2)", expected: "0.1353" },
        { call: "poisson_pmf(3, 2)", expected: "0.1804" },
      ],
    },
    {
      id: "within_sigmas",
      title: "within_sigmas",
      level: "Interview",
      prompt: "Write `within_sigmas(k)` returning the probability that a Normal value lies within `k` standard deviations of its mean, rounded to 4 decimals (use `scipy.stats.norm`).",
      hint: "`norm.cdf(k) - norm.cdf(-k)`",
      starter: `from scipy.stats import norm\n\ndef within_sigmas(k):\n    pass`,
      solution: `from scipy.stats import norm\n\ndef within_sigmas(k):\n    return round(float(norm.cdf(k) - norm.cdf(-k)), 4)`,
      tests: [
        { call: "within_sigmas(1)", expected: "0.6827" },
        { call: "within_sigmas(2)", expected: "0.9545" },
        { call: "within_sigmas(3)", expected: "0.9973" },
      ],
    },
  ],

  flashcards: [
    { q: "When would you use a Poisson distribution?", a: "For counts of independent events in a fixed interval at a constant rate (tickets per day, arrivals per hour); check mean ≈ variance." },
    { q: "Bernoulli vs Binomial?", a: "Bernoulli: one yes/no trial (mean p). Binomial: number of successes in n independent trials (mean np, variance np(1−p))." },
    { q: "What's the 68–95–99.7 rule?", a: "For a Normal, about 68% of values lie within 1σ of the mean, 95% within 2σ, 99.7% within 3σ." },
    { q: "Why is the Normal so common in ML?", a: "Averages tend to Normal (CLT), it's the standard noise model in linear regression, and it's used for weight initialization." },
    { q: "Mean and variance of Uniform(a, b)?", a: "Mean (a+b)/2, variance (b−a)²/12." },
  ],

  cheatsheet: `from scipy import stats

print("Binomial(100, .03): P(0) =", round(stats.binom.pmf(0, 100, 0.03), 4), "mean", stats.binom.mean(100, 0.03))
print("Poisson(4): P(X ≤ 2) =", round(stats.poisson.cdf(2, 4), 4))
print("Normal: P(|Z| < 2) =", round(stats.norm.cdf(2) - stats.norm.cdf(-2), 4))
print("Uniform(0, 10) mean/var:", stats.uniform(0, 10).mean(), round(stats.uniform(0, 10).var(), 3))`,

  resources: [
    { group: "Video", label: "StatQuest — The Normal distribution", href: "https://www.youtube.com/watch?v=rzFX5NWojp0" },
    { group: "Reading", label: "Seeing Theory — Probability distributions", href: "https://seeing-theory.brown.edu/probability-distributions/" },
    { group: "Official docs", label: "scipy.stats — distributions", href: "https://docs.scipy.org/doc/scipy/reference/stats.html" },
  ],
};

export default lesson;
