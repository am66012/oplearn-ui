import { Lightbulb, Bell, ChartLine, Question, Ruler } from "@phosphor-icons/react";

/**
 * Lesson: Limit theorems — law of large numbers (and what it isn't), central limit theorem, standard error,
 * LLN vs CLT, how large is "large n"
 * Source: AMJ/classnotes/prob-limit-theorems.md · checklist AMJ/docs/02-math-and-statistics.md → "Probability — P0"
 */
const lesson = {
  id: "prob-limit-theorems",
  phaseId: "math-and-statistics",
  title: "Law of Large Numbers & Central Limit Theorem",
  subtitle: "Why averages settle down — and why they look Normal",
  minutes: 35,
  source: "AMJ/classnotes/prob-limit-theorems.md",
  why: ["confidence intervals and A/B tests", "why minibatch gradients work", "trusting averages from samples", "“what does the CLT tell us?”"],
  outcomes: [
    "State the law of large numbers — and the gambler's fallacy it doesn't support",
    "State the CLT and see it happen on a skewed population",
    "Compute the standard error σ/√n and what 4× more data buys",
    "Judge when n is “large enough”",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Why averages are trustworthy",
      kicker: "The big picture before the details",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "Almost every number you report in data work is an **average** of a sample: conversion rate, average order value, validation loss. Two theorems explain why that works. The **law of large numbers** says the sample average gets close to the true average as you collect more data. The **central limit theorem** says how close — the average follows a bell curve around the truth with spread σ/√n, no matter how skewed the original data is." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["2 · Statistics", "standard errors, confidence intervals, z- and t-tests"], ["2 · A/B testing", "comparing conversion rates between groups"], ["5–6 · Training", "minibatch gradients are averages that estimate the full gradient"], ["10 · System design", "monitoring metrics: how much movement is just noise"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["LLN: more data → the average settles near the truth.", "CLT: the average is ≈ Normal(μ, σ²/n), even for skewed data.", "Standard error = σ/√n; 4× the data halves it.", "Neither fixes a biased sample."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["Report the standard error (or a CI) next to every average.", "Heavily skewed data (revenue, viral counts) needs much larger n before Normal approximations are safe.", "For proportions, want at least ~10 successes and ~10 failures per group.", "Bootstrap the uncertainty when you're unsure the CLT applies.", "Bigger batches give less noisy gradient estimates — the same √n law."] },
        { type: "callout", tone: "interview", text: "“What does the Central Limit Theorem tell us?” → For large enough samples, the sample mean is approximately Normal around the true mean with standard error σ/√n, regardless of the population's shape — which justifies Normal-based confidence intervals and tests for means." },
      ],
    },
    {
      id: "lln",
      title: "Law of large numbers",
      kicker: "Averages converge",
      icon: ChartLine,
      blocks: [
        { type: "code", code: `import numpy as np\nimport matplotlib.pyplot as plt\n\nrng = np.random.default_rng(3)\nfig, ax = plt.subplots(figsize=(7.5, 3.2))\nfor seed in range(4):\n    flips = np.random.default_rng(seed).integers(0, 2, 5000)\n    ax.plot(np.cumsum(flips) / np.arange(1, 5001), lw=1)\nax.axhline(0.5, color="black", ls="--", lw=1); ax.set_xscale("log"); ax.set_ylim(0, 1)\nax.set_title("Share of heads in 4 runs of 5,000 flips: wild early, settled later")` },
        { type: "list", items: ["It does **not** make the next flip “due” to be tails — that's the **gambler's fallacy**.", "It does **not** fix small samples: n = 5 can still be wild.", "It does **not** fix bias: surveying only fans estimates the fan population, however many you ask."] },
      ],
    },
    {
      id: "clt",
      title: "Central limit theorem",
      kicker: "Averages look Normal",
      icon: Bell,
      blocks: [
        { type: "p", text: "Take iid draws with mean μ and finite variance σ². For large n, the sample mean `X̄ ≈ N(μ, σ²/n)` — whatever the population's shape." },
        { type: "code", code: `import numpy as np\nimport matplotlib.pyplot as plt\n\nrng = np.random.default_rng(0)\npopulation = rng.exponential(scale=10, size=200_000)          # very right-skewed (like order values)\nfig, axes = plt.subplots(1, 4, figsize=(13, 3))\naxes[0].hist(population, bins=60, color="#94a3b8"); axes[0].set_title("population (skewed)")\nfor ax, n in zip(axes[1:], (2, 10, 50)):\n    means = rng.choice(population, size=(5000, n)).mean(axis=1)\n    ax.hist(means, bins=50, color="#6366f1")\n    ax.set_title(f"means of n={n}: SD {means.std():.2f} (σ/√n = {population.std() / np.sqrt(n):.2f})", fontsize=9)\nfig.tight_layout()` },
        {
          type: "predict",
          id: "clt-shape",
          prompt: "Individual order values are heavily right-skewed. What does the distribution of the **average of 100 orders** look like?",
          options: ["Equally skewed", "Approximately Normal", "Uniform", "Impossible to say"],
          answer: 1,
          explain: "By the CLT the average of many iid draws is **approximately Normal**, centred on the true mean, with SD σ/√100.",
        },
      ],
    },
    {
      id: "se",
      title: "Standard error",
      kicker: "σ / √n",
      icon: Ruler,
      blocks: [
        { type: "p", text: "The **standard error** of the mean, `SE = σ/√n` (use the sample SD `s` when σ is unknown), measures how much the average would wobble across repeated samples. Quadruple n to halve it." },
        { type: "code", code: `import numpy as np\n\nsigma = 20\nfor n in (25, 100, 400, 1600):\n    print(f"n = {n:>5}: SE = {sigma / np.sqrt(n):5.2f}   95% of sample means within ±{1.96 * sigma / np.sqrt(n):.2f}")` },
        { type: "table", head: ["", "LLN", "CLT"], rows: [["Claim", "averages converge to μ", "averages are ≈ Normal around μ"], ["Shape", "says nothing", "a bell curve"], ["Spread", "implies concentration", "gives the σ/√n scale"]] },
      ],
    },
    {
      id: "large-n",
      title: "How large is “large n”?",
      kicker: "Rules of thumb",
      icon: Question,
      blocks: [
        { type: "list", items: ["Folklore: **n ≥ 30** for mildly skewed data.", "Heavily skewed or heavy-tailed data (income, viral counts) needs far more.", "Proportions: at least ~10 successes and ~10 failures.", "If the population is already Normal, the mean is exactly Normal for any n."] },
        { type: "callout", tone: "interview", text: "“We only have 20 users, but the CLT says we're fine.” → Not necessarily: with 20 users the Normal approximation may be poor (especially for skewed metrics) and the standard error is large. Report a wide interval, consider exact or bootstrap methods, and collect more data before deciding." },
      ],
    },
  ],

  exercises: [
    {
      id: "se",
      title: "standard_error",
      level: "Easy",
      prompt: "Write `standard_error(sd, n)` returning `sd / √n` rounded to 4 decimals.",
      hint: "`sd / math.sqrt(n)`",
      starter: `import math\n\ndef standard_error(sd, n):\n    pass`,
      solution: `import math\n\ndef standard_error(sd, n):\n    return round(sd / math.sqrt(n), 4)`,
      tests: [
        { call: "standard_error(10, 100)", expected: "1.0" },
        { call: "standard_error(10, 400)", expected: "0.5", label: "4× the data → half the SE" },
      ],
    },
    {
      id: "running_mean",
      title: "running_mean",
      level: "Easy",
      prompt: "Write `running_mean(xs)` returning the cumulative average after each value, rounded to 3 decimals.",
      hint: "Keep a running total; divide by the count so far.",
      starter: `def running_mean(xs):\n    pass`,
      solution: `def running_mean(xs):\n    out, total = [], 0\n    for i, x in enumerate(xs, start=1):\n        total += x\n        out.append(round(total / i, 3))\n    return out`,
      tests: [
        { call: "running_mean([1, 0, 1, 1])", expected: "[1.0, 0.5, 0.667, 0.75]" },
      ],
    },
    {
      id: "z_of_mean",
      title: "z_of_mean",
      level: "Medium",
      prompt: "Write `z_of_mean(xbar, mu, sd, n)` returning how many standard errors the sample mean is from `mu`: `(xbar − mu) / (sd/√n)`, rounded to 3 decimals.",
      hint: "Compute the SE first.",
      starter: `import math\n\ndef z_of_mean(xbar, mu, sd, n):\n    pass`,
      solution: `import math\n\ndef z_of_mean(xbar, mu, sd, n):\n    return round((xbar - mu) / (sd / math.sqrt(n)), 3)`,
      tests: [
        { call: "z_of_mean(52, 50, 10, 100)", expected: "2.0" },
        { call: "z_of_mean(52, 50, 10, 4)", expected: "0.4", label: "same gap, small sample: unremarkable" },
      ],
    },
    {
      id: "sample_means",
      title: "simulate_means",
      level: "Interview",
      prompt: "Write `simulate_means(population, n, reps, seed=0)` that draws `reps` samples of size `n` (with replacement, `np.random.default_rng(seed)`) and returns the array of their means.",
      hint: "`rng.choice(population, size=(reps, n)).mean(axis=1)`",
      starter: `import numpy as np\n\ndef simulate_means(population, n, reps, seed=0):\n    pass`,
      solution: `import numpy as np\n\ndef simulate_means(population, n, reps, seed=0):\n    rng = np.random.default_rng(seed)\n    return rng.choice(np.asarray(population, float), size=(reps, n)).mean(axis=1)`,
      tests: [
        { call: "(lambda pop: abs(float(simulate_means(pop, 50, 4000).mean()) - float(pop.mean())) < 0.5)(np.random.default_rng(1).exponential(10, 50_000))", expected: "True", label: "means are centred on the population mean" },
        { call: "(lambda pop: abs(float(simulate_means(pop, 50, 4000).std()) / (float(pop.std()) / 50 ** 0.5) - 1) < 0.1)(np.random.default_rng(1).exponential(10, 50_000))", expected: "True", label: "their spread matches σ/√n" },
      ],
    },
  ],

  flashcards: [
    { q: "What does the Central Limit Theorem say?", a: "For large n, the sample mean of iid draws is approximately Normal around the true mean with SD σ/√n, regardless of the population's shape." },
    { q: "What does the law of large numbers say?", a: "As the sample grows, the sample average converges to the true average." },
    { q: "What is the standard error of the mean?", a: "σ/√n (or s/√n): the typical size of the sample mean's deviation from the true mean across repeated samples." },
    { q: "Does the LLN mean a coin is “due” for tails after many heads?", a: "No — that's the gambler's fallacy. Flips are independent; convergence happens by dilution over many flips, not correction." },
    { q: "Can a large sample fix a biased sample?", a: "No — it gives a precise estimate of the wrong population." },
  ],

  cheatsheet: `import numpy as np

rng = np.random.default_rng(0)
pop = rng.exponential(10, 100_000)
for n in (5, 30, 200):
    means = rng.choice(pop, (3000, n)).mean(axis=1)
    print(f"n={n:>3}: mean of means {means.mean():.2f} (μ {pop.mean():.2f}), SD {means.std():.2f} vs σ/√n {pop.std() / np.sqrt(n):.2f}")`,

  resources: [
    { group: "Video", label: "3Blue1Brown — But what is the Central Limit Theorem?", href: "https://www.youtube.com/watch?v=zeJD6dqJ5lo" },
    { group: "Video", label: "StatQuest — The Central Limit Theorem", href: "https://www.youtube.com/watch?v=YAlJCEDH2uY" },
    { group: "Reading", label: "Seeing Theory — Central limit theorem", href: "https://seeing-theory.brown.edu/probability-distributions/#section3" },
  ],
};

export default lesson;
