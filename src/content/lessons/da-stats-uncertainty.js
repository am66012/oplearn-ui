import { ArrowsInLineHorizontal, ChartLine, DiceFive, Ruler, Shuffle, UsersThree } from "@phosphor-icons/react";

/**
 * Lesson: Uncertainty — samples vs populations, noise, law of large numbers, standard error, confidence intervals, bootstrap
 * Source checklist: AMJ/data-analyst/docs/05-statistics.md → "Uncertainty — P0"
 */
const lesson = {
  id: "stats-uncertainty",
  phaseId: "da-stats",
  title: "Samples, Confidence & Noise",
  subtitle: "Standard error, confidence intervals and why small samples lie",
  minutes: 45,
  source: "AMJ/data-analyst/docs/05-statistics.md",
  why: ["not celebrating a one-day spike", "reading experiment results", "survey and sample-based metrics", "“is this difference real?”"],
  outcomes: [
    "Explain sample vs population and why small samples jump around",
    "Compute a standard error and know it shrinks with √n",
    "Build and interpret a confidence interval for a mean and a proportion",
    "Use the bootstrap when no formula fits",
  ],

  sections: [
    {
      id: "sample",
      title: "Sample vs population",
      kicker: "You almost never see everyone",
      icon: UsersThree,
      blocks: [
        { type: "p", text: "The **population** is everyone you care about (all customers, all future visitors). A **sample** is the part you observed. Any statistic from a sample — a mean, a conversion rate — is an **estimate** that would come out a bit different with another sample." },
        { type: "code", code: `import numpy as np\n\nrng = np.random.default_rng(1)\ntrue_rate = 0.30                                  # the population's real conversion\nfor n in (20, 200, 2000):\n    estimates = [rng.binomial(n, true_rate) / n for _ in range(5)]\n    print(f"n={n:<5}", [f"{e:.0%}" for e in estimates])` },
        { type: "callout", tone: "warn", text: "With n = 20, the same true 30% shows up as anything from ~15% to ~45%. A “record day” on a small segment is usually just noise. Don't celebrate one-day spikes." },
      ],
    },
    {
      id: "lln",
      title: "The law of large numbers",
      kicker: "More data, the average settles",
      icon: ChartLine,
      blocks: [
        { type: "code", code: `import numpy as np\nimport matplotlib.pyplot as plt\n\nrng = np.random.default_rng(3)\nflips = rng.integers(0, 2, 2000)                   # fair coin: 1 = heads\nrunning = flips.cumsum() / np.arange(1, len(flips) + 1)\n\nplt.figure(figsize=(8, 3))\nplt.plot(running, color="#6366f1")\nplt.axhline(0.5, color="#ef4444", ls="--", lw=1)\nplt.ylim(0, 1); plt.xscale("log")\nplt.title("Share of heads as flips accumulate")\nplt.xlabel("number of flips (log scale)")\nplt.tight_layout()` },
        { type: "p", text: "In one sentence: **as the sample grows, the sample average settles toward the true average.** Early on it swings wildly; later each new observation barely moves it." },
      ],
    },
    {
      id: "se",
      title: "Standard error",
      kicker: "How much an estimate wobbles",
      icon: Ruler,
      blocks: [
        { type: "p", text: "The **standard deviation** describes how spread out individual values are. The **standard error** describes how much an *estimate* (like a mean) would vary between samples:" },
        { type: "table", head: ["Estimate", "Standard error"], rows: [["mean", "`s / √n`"], ["proportion p", "`√(p(1 − p) / n)`"], ["difference of two independent estimates", "`√(SE₁² + SE₂²)`"]] },
        { type: "code", code: `import numpy as np\n\np = 0.30\nfor n in (100, 400, 1600, 6400):\n    se = np.sqrt(p * (1 - p) / n)\n    print(f"n={n:<5} SE = {se:.4f}   ±{1.96 * se:.1%}")` },
        {
          type: "predict",
          id: "four-x",
          prompt: "You **quadruple** the sample size. What happens to the standard error (and the width of the confidence interval)?",
          options: ["Quartered", "Halved", "Unchanged", "Doubled"],
          answer: 1,
          explain: "SE ∝ 1/√n, so 4× the data → √4 = 2 → the SE and the interval width are **halved**. Precision gets expensive: to halve the error again you need 4× more data.",
        },
      ],
    },
    {
      id: "ci",
      title: "Confidence intervals",
      kicker: "A range of plausible values",
      icon: ArrowsInLineHorizontal,
      blocks: [
        { type: "p", text: "A 95% confidence interval is roughly `estimate ± 1.96 × SE`. Say it as: **“the range of values consistent with the data at 95% confidence.”** If we repeated the study many times, about 95% of intervals built this way would contain the true value." },
        { type: "code", code: `import numpy as np\n\ndef prop_ci(successes, n, z=1.96):\n    p = successes / n\n    se = np.sqrt(p * (1 - p) / n)\n    return p - z * se, p + z * se\n\nfor buyers, visitors in [(15, 50), (150, 500), (1500, 5000)]:\n    lo, hi = prop_ci(buyers, visitors)\n    print(f"{buyers}/{visitors}: 30% , 95% CI {lo:.1%} – {hi:.1%}")` },
        { type: "code", code: `import pandas as pd, numpy as np\n\norders = pd.read_csv("data/orders.csv")\nx = orders.loc[orders["category"] == "Fashion", "amount"]\nse = x.std() / np.sqrt(len(x))\nprint(f"Fashion AOV ₹{x.mean():.0f}, 95% CI ₹{x.mean() - 1.96 * se:.0f} – ₹{x.mean() + 1.96 * se:.0f} (n={len(x)})")` },
        { type: "callout", tone: "interview", text: "“Why is a 2% lift on 50 users not a decision?” → With n = 50 the standard error of a rate is about ±6–7 points, so a 2-point difference is well inside the noise. The interval for the difference includes zero — and large negative effects." },
      ],
    },
    {
      id: "bootstrap",
      title: "The bootstrap",
      kicker: "When there's no handy formula",
      icon: Shuffle,
      blocks: [
        { type: "p", text: "For a median, a p90, or a ratio, the formulas get hard. The **bootstrap** resamples your data *with replacement* many times, recomputes the statistic each time, and reads the interval from the spread of those results." },
        { type: "code", code: `import numpy as np, pandas as pd\n\norders = pd.read_csv("data/orders.csv")\nx = orders["amount"].to_numpy()\nrng = np.random.default_rng(0)\nboot = np.median(rng.choice(x, size=(2000, len(x)), replace=True), axis=1)\nlo, hi = np.percentile(boot, [2.5, 97.5])\nprint(f"median order ₹{np.median(x):.0f}, bootstrap 95% CI ₹{lo:.0f} – ₹{hi:.0f}")` },
        { type: "callout", tone: "tip", text: "The bootstrap assumes your sample represents the population. It can't fix a biased sample — more on that in the bias lesson." },
      ],
    },
    {
      id: "noise",
      title: "Reading noisy numbers",
      kicker: "Habits",
      icon: DiceFive,
      blocks: [
        { type: "list", items: ["Report an interval, or at least the sample size, next to every rate.", "Compare against normal day-to-day variation before calling a move.", "Be most suspicious of extreme values in **small** segments — they top and bottom every ranking by chance.", "Aggregate over longer windows when daily data is thin."] },
        { type: "callout", tone: "warn", title: "Also watch out for", items: ["Confusing standard deviation (spread of data) with standard error (spread of an estimate).", "“95% probability the truth is in this interval” as a casual claim.", "Ranking small segments by their raw rate.", "Expecting 2× data to halve the error (it takes 4×).", "Bootstrapping a biased sample and trusting the interval."] },
      ],
    },
  ],

  exercises: [
    {
      id: "standard_error",
      title: "standard_error",
      level: "Easy",
      prompt: "Write `standard_error(xs)` returning the standard error of the mean, `s / √n` with the **sample** std (`ddof=1`), rounded to 3 decimals as a float.",
      hint: "`float(np.std(xs, ddof=1) / np.sqrt(len(xs)))`",
      starter: `import numpy as np\n\ndef standard_error(xs):\n    pass`,
      solution: `import numpy as np\n\ndef standard_error(xs):\n    return round(float(np.std(xs, ddof=1) / np.sqrt(len(xs))), 3)`,
      tests: [
        { call: "standard_error([2, 4, 4, 4, 5, 5, 7, 9])", expected: "0.756" },
        { call: "standard_error([3, 3, 3])", expected: "0.0" },
      ],
    },
    {
      id: "prop_ci",
      title: "prop_ci",
      level: "Easy",
      prompt: "Write `prop_ci(successes, n, z=1.96)` returning `(low, high)` of the normal-approximation interval for a proportion, each rounded to 3 decimals.",
      hint: "`p = successes / n`, `se = sqrt(p * (1 - p) / n)`, then `p ∓ z * se`.",
      starter: `import math\n\ndef prop_ci(successes, n, z=1.96):\n    pass`,
      solution: `import math\n\ndef prop_ci(successes, n, z=1.96):\n    p = successes / n\n    se = math.sqrt(p * (1 - p) / n)\n    return round(p - z * se, 3), round(p + z * se, 3)`,
      tests: [
        { call: "prop_ci(50, 100)", expected: "(0.402, 0.598)" },
        { call: "prop_ci(300, 1000)", expected: "(0.272, 0.328)" },
      ],
    },
    {
      id: "mean_ci",
      title: "mean_ci",
      level: "Medium",
      prompt: "Write `mean_ci(xs)` returning `(low, high)` = mean ∓ 1.96 × standard error (sample std), rounded to 2 decimals as floats.",
      hint: "Reuse the SE formula: `se = np.std(xs, ddof=1) / np.sqrt(len(xs))`.",
      starter: `import numpy as np\n\ndef mean_ci(xs):\n    pass`,
      solution: `import numpy as np\n\ndef mean_ci(xs):\n    m = float(np.mean(xs))\n    se = float(np.std(xs, ddof=1) / np.sqrt(len(xs)))\n    return round(m - 1.96 * se, 2), round(m + 1.96 * se, 2)`,
      tests: [
        { call: "mean_ci([2, 4, 4, 4, 5, 5, 7, 9])", expected: "(3.52, 6.48)" },
      ],
    },
    {
      id: "n_for_se",
      title: "n_for_se",
      level: "Medium",
      prompt: "Write `n_for_se(sd, target_se)` returning the smallest whole sample size `n` with `sd / √n ≤ target_se`.",
      hint: "Solve for n: `n = (sd / target_se) ** 2`, rounded **up** with `math.ceil`.",
      starter: `import math\n\ndef n_for_se(sd, target_se):\n    pass`,
      solution: `import math\n\ndef n_for_se(sd, target_se):\n    return math.ceil((sd / target_se) ** 2)`,
      tests: [
        { call: "n_for_se(10, 1)", expected: "100" },
        { call: "n_for_se(10, 0.5)", expected: "400" },
        { call: "n_for_se(3, 0.7)", expected: "19" },
      ],
    },
    {
      id: "bootstrap_ci",
      title: "bootstrap_ci",
      level: "Interview",
      prompt: "Write `bootstrap_ci(xs, n_boot=2000, seed=0)` returning `(low, high)`: the 2.5th and 97.5th percentiles of `n_boot` bootstrap **means**, as floats rounded to 2 decimals.",
      hint: "`rng = np.random.default_rng(seed)`; `samples = rng.choice(xs, size=(n_boot, len(xs)), replace=True)`; `means = samples.mean(axis=1)`; `np.percentile(means, [2.5, 97.5])`.",
      starter: `import numpy as np\n\ndef bootstrap_ci(xs, n_boot=2000, seed=0):\n    pass`,
      solution: `import numpy as np\n\ndef bootstrap_ci(xs, n_boot=2000, seed=0):\n    rng = np.random.default_rng(seed)\n    samples = rng.choice(np.asarray(xs, dtype=float), size=(n_boot, len(xs)), replace=True)\n    lo, hi = np.percentile(samples.mean(axis=1), [2.5, 97.5])\n    return round(float(lo), 2), round(float(hi), 2)`,
      tests: [
        { call: "bootstrap_ci([5, 5, 5, 5])", expected: "(5.0, 5.0)" },
        { call: "(lambda r: r[0] < 3 < r[1])(bootstrap_ci([1, 2, 3, 4, 5]))", expected: "True", label: "interval contains the mean 3" },
        { call: "(lambda a, b: (b[1] - b[0]) < (a[1] - a[0]))(bootstrap_ci([1, 2, 3, 4, 5]), bootstrap_ci([1, 2, 3, 4, 5] * 20))", expected: "True", label: "more data → narrower interval" },
      ],
    },
  ],

  flashcards: [
    { q: "Why is a 2% lift on 50 users not a decision?", a: "The standard error of a rate at n = 50 is several points, so the confidence interval for the difference easily includes zero and large negative effects." },
    { q: "What happens to a confidence interval when you 4× the sample?", a: "It halves in width, because the standard error shrinks with √n." },
    { q: "Standard deviation vs standard error?", a: "SD is the spread of individual values; SE is the spread of an estimate (like a mean) across repeated samples: SD / √n." },
    { q: "How do you describe a 95% confidence interval?", a: "The range of values consistent with the data at 95% confidence; intervals built this way contain the true value about 95% of the time across repeated samples." },
    { q: "Law of large numbers in one sentence?", a: "As the sample grows, the sample average settles toward the true average." },
    { q: "When do you use the bootstrap?", a: "When there's no simple formula for the uncertainty of a statistic (median, percentile, ratio): resample with replacement, recompute, and read the percentiles." },
  ],

  cheatsheet: `import numpy as np, pandas as pd

x = pd.read_csv("data/orders.csv")["amount"].to_numpy()
m, se = x.mean(), x.std(ddof=1) / np.sqrt(len(x))
print(f"mean {m:.0f} ± {1.96 * se:.0f} (95% CI)")

p, n = 0.3, 500                                   # a proportion
print(f"{p:.0%} ± {1.96 * np.sqrt(p * (1 - p) / n):.1%}")

rng = np.random.default_rng(0)                    # bootstrap a median
boot = np.median(rng.choice(x, (2000, len(x))), axis=1)
print("median CI", np.percentile(boot, [2.5, 97.5]).round())`,

  resources: [
    { group: "Reading", label: "Seeing Theory — frequentist inference", href: "https://seeing-theory.brown.edu/frequentist-inference/" },
    { group: "Reading", label: "Khan Academy — confidence intervals", href: "https://www.khanacademy.org/math/statistics-probability/confidence-intervals-one-sample" },
    { group: "Reading", label: "Wikipedia — standard error", href: "https://en.wikipedia.org/wiki/Standard_error" },
  ],
};

export default lesson;
