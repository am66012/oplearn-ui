import { Lightbulb, ChartBar, Crosshair, Ruler, Warning, Waves } from "@phosphor-icons/react";

/**
 * Lesson: Descriptive statistics for ML — central tendency, spread (variance, SD, IQR), five-number summary and box
 * plots, skewness and kurtosis, outliers (IQR fences, z-scores) and what to do about them
 * Source: AMJ/classnotes/stats-descriptive.md · checklist AMJ/docs/02-math-and-statistics.md → "Statistics — P0"
 * (id differs from the Data Analyst path's "stats-descriptive")
 */
const lesson = {
  id: "ml-stats-descriptive",
  phaseId: "math-and-statistics",
  title: "Descriptive Statistics & Outliers",
  subtitle: "Center, spread, shape — and what to do with extreme values",
  minutes: 35,
  source: "AMJ/classnotes/stats-descriptive.md",
  why: ["the first look at every dataset", "choosing scalers and imputers", "spotting data errors before training", "“mean or median?”"],
  outcomes: [
    "Choose between mean, median and mode — and explain why",
    "Measure spread with variance, SD and IQR",
    "Read skewness from a five-number summary or box plot",
    "Flag outliers with IQR fences and z-scores, and decide what to do with them",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Descriptive statistics: summarizing before modelling",
      kicker: "The big picture before the details",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "Before you train anything, you need to know what your data looks like. **Descriptive statistics** compress a column into a few numbers: where it's centred (mean, median), how spread out it is (SD, IQR), what shape it has (skewed? heavy tails?) and whether there are suspicious extreme values. Every EDA starts here, and many modelling decisions — scaling, imputation, transforms, robust losses — follow directly from these numbers." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["1 · EDA", "`df.describe()`, histograms and box plots"], ["4 · Feature engineering", "median imputation, log transforms for skew, clipping outliers"], ["5 · Classical ML", "`StandardScaler` vs `RobustScaler`; MAE vs MSE"], ["10 · Production", "monitoring feature drift by comparing summary stats"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Mean is pulled by outliers; median isn't.", "SD pairs with the mean; IQR pairs with the median.", "Mean > median → right skew (long tail of large values).", "Outlier ≠ error: investigate before deleting."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["`df.describe()` gives the five-number summary plus mean and SD in one line.", "Compare mean and median to detect skew instantly.", "Use `np.std(x, ddof=1)` (or pandas' default) for sample SD.", "Log-transform right-skewed positives (`np.log1p`) before linear models.", "Box plots show IQR fences and outliers at a glance."] },
        { type: "callout", tone: "interview", text: "“Mean or median for house prices?” → Median: prices are right-skewed, and a few mansions pull the mean far above what a typical house costs. The median is robust to those extremes." },
      ],
    },
    {
      id: "center",
      title: "Central tendency",
      kicker: "Mean, median, mode",
      icon: Crosshair,
      blocks: [
        { type: "table", head: ["Measure", "Definition", "Use when"], rows: [["Mean", "sum / count", "roughly symmetric, no extreme outliers"], ["Median", "middle value when sorted", "skewed data or outliers (income, latency)"], ["Mode", "most frequent value", "categorical data"]] },
        { type: "code", code: `import numpy as np\nfrom statistics import mode\n\ndata = np.array([1, 2, 2, 3, 100])\nprint("mean  :", data.mean())\nprint("median:", np.median(data))\nprint("mode  :", mode(data.tolist()))\nprint("without the 100 → mean", data[:-1].mean(), "median", np.median(data[:-1]))` },
        {
          type: "predict",
          id: "salary",
          prompt: "Nine employees earn ₹50k and the CEO earns ₹5,000k. Which number best describes a typical salary?",
          options: ["Mean (₹545k)", "Median (₹50k)", "Max", "Range"],
          answer: 1,
          explain: "The **median** (₹50k) — one extreme value drags the mean far above what anyone except the CEO earns.",
        },
      ],
    },
    {
      id: "spread",
      title: "Spread",
      kicker: "Variance, SD, IQR",
      icon: Ruler,
      blocks: [
        { type: "p", text: "**Variance** = average squared distance from the mean (sample version divides by `n − 1`). **SD** = √variance, in the data's units. **IQR** = Q3 − Q1, the range of the middle 50% — robust to outliers. **Range** = max − min, very sensitive." },
        { type: "code", code: `import numpy as np\n\nx = np.array([2, 4, 4, 4, 5, 5, 7, 9])\nprint("population SD (ddof=0):", np.std(x))\nprint("sample SD (ddof=1)    :", round(np.std(x, ddof=1), 4))\nq1, q3 = np.percentile(x, [25, 75])\nprint("Q1, Q3, IQR           :", q1, q3, q3 - q1)\nx_out = np.append(x, 200)\nprint(f"add one outlier → SD {np.std(x_out):.1f}, IQR {np.subtract(*np.percentile(x_out, [75, 25]))}")` },
      ],
    },
    {
      id: "shape",
      title: "Five-number summary and shape",
      kicker: "Box plots, skewness, kurtosis",
      icon: ChartBar,
      blocks: [
        { type: "p", text: "The **five-number summary** — min, Q1, median, Q3, max — is what a box plot draws. **Skewness**: right (positive) skew has a long tail of large values, mean > median; left skew the opposite. **Kurtosis**: how heavy the tails are — high kurtosis means extreme values are more common than a Normal would suggest." },
        { type: "code", code: `import numpy as np\nimport matplotlib.pyplot as plt\nfrom scipy import stats\n\nrng = np.random.default_rng(0)\nsymmetric = rng.normal(50, 10, 2000)\nright = rng.lognormal(3, 0.6, 2000)\nfig, axes = plt.subplots(1, 3, figsize=(12, 3.2))\nfor ax, (name, d) in zip(axes[:2], [("symmetric", symmetric), ("right-skewed", right)]):\n    ax.hist(d, bins=50, color="#6366f1"); ax.axvline(d.mean(), color="red", label="mean"); ax.axvline(np.median(d), color="black", ls="--", label="median")\n    ax.set_title(f"{name}: skew {stats.skew(d):.2f}"); ax.legend(fontsize=8)\naxes[2].boxplot([symmetric, right], labels=["symmetric", "right-skewed"]); axes[2].set_title("box plots (dots = outliers)")\nfig.tight_layout()` },
      ],
    },
    {
      id: "outliers",
      title: "Outliers",
      kicker: "Detect, then decide",
      icon: Warning,
      blocks: [
        { type: "list", items: ["**IQR fences**: outside `[Q1 − 1.5·IQR, Q3 + 1.5·IQR]` (what box plots use).", "**z-score**: `|z| > 3` for roughly Normal data (the outliers themselves inflate the SD, so this can miss them).", "**Domain rules**: age 250 or negative prices are errors, whatever the statistics say."] },
        { type: "code", code: `import numpy as np\n\nx = np.array([12, 14, 15, 15, 16, 17, 18, 19, 21, 95])\nq1, q3 = np.percentile(x, [25, 75]); iqr = q3 - q1\nlo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr\nprint(f"fences [{lo}, {hi}] → outliers {x[(x < lo) | (x > hi)].tolist()}")\nz = (x - x.mean()) / x.std()\nprint("z-scores:", np.round(z, 2).tolist())` },
        { type: "table", head: ["Situation", "Action"], rows: [["data-entry error", "fix or drop"], ["real but rare (a huge order)", "keep; maybe a robust model or a log transform"], ["skewing a linear model", "clip/winsorize, or use median/MAE/RobustScaler"], ["the thing you're looking for (fraud)", "they're the signal — model them"]] },
        { type: "callout", tone: "warn", text: "Compute fences and clipping thresholds on the **training set only**, then apply them to validation/test — otherwise you leak information." },
      ],
    },
    {
      id: "pitfalls",
      title: "Pitfalls",
      kicker: "What trips people up",
      icon: Waves,
      blocks: [
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Reporting only the mean for skewed data.", "Deleting outliers automatically without asking why they exist.", "Confusing `ddof=0` (numpy default) with `ddof=1` (pandas default).", "Using z-scores on heavily skewed data.", "Summary stats hiding structure — always plot too."] },
      ],
    },
  ],

  exercises: [
    {
      id: "mean_median",
      title: "mean_and_median",
      level: "Easy",
      prompt: "Write `mean_and_median(xs)` returning `(mean, median)` as floats rounded to 2 decimals — without numpy.",
      hint: "Sort; the median is the middle value or the average of the two middle values.",
      starter: `def mean_and_median(xs):\n    pass`,
      solution: `def mean_and_median(xs):\n    s = sorted(xs)\n    n = len(s)\n    mid = s[n // 2] if n % 2 else (s[n // 2 - 1] + s[n // 2]) / 2\n    return round(sum(s) / n, 2), round(float(mid), 2)`,
      tests: [
        { call: "mean_and_median([1, 2, 2, 3, 100])", expected: "(21.6, 2.0)" },
        { call: "mean_and_median([4, 1, 3, 2])", expected: "(2.5, 2.5)", label: "even length" },
      ],
    },
    {
      id: "sample_sd",
      title: "sample_sd",
      level: "Easy",
      prompt: "Write `sample_sd(xs)` returning the **sample** standard deviation (divide by n − 1), rounded to 4 decimals.",
      hint: "`sqrt(sum((x - mean)**2) / (n - 1))`",
      starter: `import math\n\ndef sample_sd(xs):\n    pass`,
      solution: `import math\n\ndef sample_sd(xs):\n    m = sum(xs) / len(xs)\n    return round(math.sqrt(sum((x - m) ** 2 for x in xs) / (len(xs) - 1)), 4)`,
      tests: [
        { call: "sample_sd([2, 4, 4, 4, 5, 5, 7, 9])", expected: "2.1381" },
        { call: "sample_sd([5, 5, 5])", expected: "0.0" },
      ],
    },
    {
      id: "iqr_outliers",
      title: "iqr_outliers",
      level: "Medium",
      prompt: "Write `iqr_outliers(xs)` returning the list of values outside `[Q1 − 1.5·IQR, Q3 + 1.5·IQR]`, using `np.percentile`. Return plain Python numbers.",
      hint: "`q1, q3 = np.percentile(x, [25, 75])`; filter; `.tolist()`.",
      starter: `import numpy as np\n\ndef iqr_outliers(xs):\n    pass`,
      solution: `import numpy as np\n\ndef iqr_outliers(xs):\n    x = np.asarray(xs)\n    q1, q3 = np.percentile(x, [25, 75])\n    iqr = q3 - q1\n    return x[(x < q1 - 1.5 * iqr) | (x > q3 + 1.5 * iqr)].tolist()`,
      tests: [
        { call: "iqr_outliers([1, 2, 2, 3, 100])", expected: "[100]" },
        { call: "iqr_outliers([12, 14, 15, 15, 16, 17, 18, 19, 21, 95])", expected: "[95]" },
        { call: "iqr_outliers([1, 2, 3, 4, 5])", expected: "[]" },
      ],
    },
    {
      id: "five_number",
      title: "five_number_summary",
      level: "Interview",
      prompt: "Write `five_number_summary(xs)` returning `(min, q1, median, q3, max)` as floats (use `np.percentile`).",
      hint: "`np.percentile(x, [0, 25, 50, 75, 100])`, then convert each with `float`.",
      starter: `import numpy as np\n\ndef five_number_summary(xs):\n    pass`,
      solution: `import numpy as np\n\ndef five_number_summary(xs):\n    return tuple(float(v) for v in np.percentile(xs, [0, 25, 50, 75, 100]))`,
      tests: [
        { call: "five_number_summary([1, 2, 3, 4, 5])", expected: "(1.0, 2.0, 3.0, 4.0, 5.0)" },
        { call: "five_number_summary([2, 4, 4, 4, 5, 5, 7, 9])", expected: "(2.0, 4.0, 4.5, 5.5, 9.0)" },
      ],
    },
  ],

  flashcards: [
    { q: "Mean or median for house prices?", a: "Median — prices are right-skewed and the median is robust to a few very expensive houses." },
    { q: "What is the IQR and why use it?", a: "Q3 − Q1, the spread of the middle 50%; unlike SD and range it isn't distorted by outliers." },
    { q: "How do you detect right skew quickly?", a: "Mean > median, a long right tail in the histogram, positive skewness." },
    { q: "What are the IQR fences?", a: "Q1 − 1.5·IQR and Q3 + 1.5·IQR; points outside are flagged as outliers (box-plot whiskers)." },
    { q: "How do you handle outliers?", a: "Investigate first: fix errors, keep real rare values (use robust methods or transforms), clip if they distort a linear model, and treat them as signal in fraud/anomaly tasks." },
  ],

  cheatsheet: `import numpy as np, pandas as pd

s = pd.Series([12, 14, 15, 15, 16, 17, 18, 19, 21, 95])
print(s.describe().round(2).to_dict())
q1, q3 = s.quantile([0.25, 0.75])
iqr = q3 - q1
print("outliers:", s[(s < q1 - 1.5 * iqr) | (s > q3 + 1.5 * iqr)].tolist(), "| skew", round(s.skew(), 2))`,

  resources: [
    { group: "Video", label: "StatQuest — Histograms, means and variance", href: "https://www.youtube.com/watch?v=SzZ6GpcfoQY" },
    { group: "Reading", label: "Seeing Theory — Basic probability & descriptive stats", href: "https://seeing-theory.brown.edu/basic-probability/" },
    { group: "Official docs", label: "pandas — DataFrame.describe", href: "https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.describe.html" },
  ],
};

export default lesson;
