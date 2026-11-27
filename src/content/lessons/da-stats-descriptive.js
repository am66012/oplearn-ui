import { ArrowsOutLineHorizontal, ChartBar, Crosshair, GitDiff, Percent, Scales } from "@phosphor-icons/react";

/**
 * Lesson: Descriptive statistics — center, spread, percentiles, distributions, correlation, rates vs counts
 * Source checklist: AMJ/data-analyst/docs/05-statistics.md → "Descriptive statistics — P0"
 * Datasets: data/orders.csv, data/customers.csv
 */
const ORDERS = `import pandas as pd\n\norders = pd.read_csv("data/orders.csv")\n`;
const CUSTOMERS = `import pandas as pd\n\ndf = pd.read_csv("data/customers.csv").drop_duplicates("customer_id")\n`;

const lesson = {
  id: "stats-descriptive",
  phaseId: "da-stats",
  title: "Descriptive Statistics",
  subtitle: "Mean vs median, spread, percentiles and honest summaries",
  minutes: 45,
  source: "AMJ/data-analyst/docs/05-statistics.md",
  why: ["summarizing any metric", "skewed data like revenue and latency", "first questions of an analyst screen", "choosing what goes on a dashboard"],
  outcomes: [
    "Choose **median** over mean when a few huge values pull the average",
    "Measure spread with standard deviation and IQR",
    "Report p50 / p90 / p95 for skewed metrics",
    "Look at the distribution first, and keep correlation apart from causation",
  ],

  sections: [
    {
      id: "center",
      title: "Mean, median, mode",
      kicker: "Which “typical” value?",
      icon: Crosshair,
      blocks: [
        { type: "p", text: "The **mean** adds everything and divides; one huge value moves it a lot. The **median** is the middle value; it ignores how extreme the extremes are. The **mode** is the most common value — useful for categories." },
        { type: "code", code: `import statistics as st\n\nsalaries = [40, 42, 45, 47, 50, 52, 55, 900]   # one founder in the room\nprint("mean  ", st.mean(salaries))\nprint("median", st.median(salaries))\nprint("mode of plans:", st.mode(["basic", "pro", "basic", "enterprise", "basic"]))` },
        { type: "code", code: `${ORDERS}print(orders["amount"].describe().round(0))\nprint()\nprint(orders.groupby("category")["amount"].agg(["mean", "median"]).round(0))` },
        {
          type: "predict",
          id: "mean-median",
          code: `import statistics as st\nxs = [1, 2, 3, 4, 100]\nprint(st.mean(xs), st.median(xs))`,
          options: ["22 3", "3 3", "22 22", "22.0 3.0"],
          answer: 0,
          explain: "Mean = 110 / 5 = **22** (an int, because `statistics.mean` keeps integer results exact), median = the middle value **3**. One outlier drags the mean far from where most values are.",
        },
        { type: "callout", tone: "interview", text: "“When do you report the median instead of the mean?” → When the distribution is **skewed** or has outliers: revenue per customer, order value, session length, house prices, latency. Often report both — the gap itself tells you about the skew." },
      ],
    },
    {
      id: "spread",
      title: "Spread",
      kicker: "Variance, standard deviation, IQR",
      icon: ArrowsOutLineHorizontal,
      blocks: [
        { type: "p", text: "Two metrics can share an average and behave completely differently. **Standard deviation** is the typical distance from the mean (same units as the data). The **IQR** (p75 − p25) is the range of the middle half — robust to outliers, like the median." },
        { type: "code", code: `import numpy as np\n\nsteady = np.array([48, 49, 50, 51, 52])\nwild   = np.array([10, 30, 50, 70, 90])\nfor name, x in [("steady", steady), ("wild", wild)]:\n    q1, q3 = np.percentile(x, [25, 75])\n    print(f"{name:6}  mean={x.mean():.0f}  std={x.std(ddof=1):.1f}  IQR={q3 - q1:.0f}")` },
        { type: "callout", tone: "info", text: "`ddof=1` gives the **sample** standard deviation (divide by n − 1) — the usual choice when your data is a sample. pandas' `.std()` uses `ddof=1` by default; NumPy's `np.std` uses `ddof=0`. Know which one you're calling." },
        { type: "code", code: `${ORDERS}x = orders["amount"]\nq1, q3 = x.quantile([0.25, 0.75])\nprint("std:", round(x.std()), " IQR:", round(q3 - q1))\nprint("orders above p75 + 1.5*IQR (classic outlier rule):", int((x > q3 + 1.5 * (q3 - q1)).sum()))` },
      ],
    },
    {
      id: "percentiles",
      title: "Percentiles",
      kicker: "p50, p90, p95",
      icon: Percent,
      blocks: [
        { type: "p", text: "The **p90** is the value 90% of observations are at or below. For latency, delivery time or time spent, the tail is what users feel — “average load time 1.2 s” hides that one in ten waits 6 seconds." },
        { type: "code", code: `import numpy as np\n\nrng = np.random.default_rng(7)\nload_ms = np.concatenate([rng.normal(900, 150, 950), rng.normal(5000, 800, 50)])   # 5% slow requests\nprint("mean ", round(load_ms.mean()))\nfor p in (50, 90, 95, 99):\n    print(f"p{p:<3}", round(np.percentile(load_ms, p)))` },
        {
          type: "predict",
          id: "p90",
          code: `import numpy as np\nprint(np.percentile(list(range(1, 11)), 90))`,
          options: ["9.0", "9.1", "10.0", "9.5"],
          answer: 1,
          explain: "NumPy interpolates linearly between ranks by default: position 0.9 × (10 − 1) = 8.1 → between the 9th value (9) and the 10th (10) → **9.1**. Different tools use slightly different percentile rules; for large data it rarely matters.",
        },
      ],
    },
    {
      id: "distribution",
      title: "Look at the distribution",
      kicker: "Histogram before average",
      icon: ChartBar,
      blocks: [
        { type: "p", text: "Sketch the distribution before quoting a summary. Revenue is usually **right-skewed**: many small orders, a long tail of big ones. A log scale makes the shape readable." },
        { type: "code", code: `${ORDERS}import numpy as np\nimport matplotlib.pyplot as plt\n\nfig, axes = plt.subplots(1, 2, figsize=(9, 3.2))\naxes[0].hist(orders["amount"], bins=40, color="#6366f1")\naxes[0].set_title("Order amount (₹)")\naxes[1].hist(np.log10(orders["amount"]), bins=40, color="#22c55e")\naxes[1].set_title("log10(order amount)")\nfor ax in axes:\n    ax.spines[["top", "right"]].set_visible(False)\nplt.tight_layout()` },
        { type: "callout", tone: "tip", text: "Two humps in a histogram usually mean **two populations** mixed together (here: cheap categories vs electronics). Split them before summarizing — one average for both describes nobody." },
      ],
    },
    {
      id: "correlation",
      title: "Correlation is not causation",
      kicker: "Association, not mechanism",
      icon: GitDiff,
      blocks: [
        { type: "p", text: "Correlation (−1 to 1) measures how two numbers move together **linearly**. It doesn't say which causes which — or whether a third factor drives both." },
        { type: "code", code: `${CUSTOMERS}cols = ["tenure_months", "support_tickets", "satisfaction", "monthly_fee", "churned"]\nprint(df[cols].corr().round(2)["churned"].drop("churned").sort_values())` },
        { type: "callout", tone: "warn", text: "Customers with more support tickets may churn more — but cutting the support line won't reduce churn. The tickets are a **symptom** of a bad experience. To claim cause, you need an experiment (next lessons) or a careful causal design." },
      ],
    },
    {
      id: "rates",
      title: "Rates vs counts",
      kicker: "Revenue up, conversion down?",
      icon: Scales,
      blocks: [
        { type: "p", text: "Counts grow when the base grows. A rate tells you whether each unit got better. Both can move in opposite directions:" },
        {
          type: "table",
          head: ["", "Visitors", "Buyers", "Conversion", "Revenue (₹1,000 each)"],
          rows: [["Last month", "10,000", "500", "5.0%", "₹5,00,000"], ["This month", "20,000", "800", "4.0%", "₹8,00,000"]],
        },
        { type: "callout", tone: "interview", text: "“Revenue went up and conversion went down — how?” → Traffic grew faster than buyers: a campaign brought more, lower-intent visitors. Or average order value rose while fewer people bought. Always show the count, the base, and the rate together." },
        { type: "callout", tone: "warn", title: "Also watch out for", items: ["Quoting a mean for skewed data without the median.", "Mixing `ddof=0` and `ddof=1` standard deviations.", "Averages over two mixed populations.", "Reading a correlation as a cause.", "A rising count reported as improvement when the base grew."] },
      ],
    },
  ],

  exercises: [
    {
      id: "center",
      title: "center",
      level: "Easy",
      prompt: "Write `center(xs)` returning a tuple `(mean, median)`, both as floats rounded to 2 decimals.",
      hint: "`statistics.mean` / `statistics.median` (or NumPy), then `round(float(x), 2)`.",
      starter: `import statistics as st\n\ndef center(xs):\n    pass`,
      solution: `import statistics as st\n\ndef center(xs):\n    return round(float(st.mean(xs)), 2), round(float(st.median(xs)), 2)`,
      tests: [
        { call: "center([1, 2, 3, 100])", expected: "(26.5, 2.5)" },
        { call: "center([5, 5, 5])", expected: "(5.0, 5.0)" },
      ],
    },
    {
      id: "iqr",
      title: "iqr",
      level: "Easy",
      prompt: "Write `iqr(xs)` returning the interquartile range (p75 − p25) as a float, using NumPy's default percentile method.",
      hint: "`q1, q3 = np.percentile(xs, [25, 75])` then `float(q3 - q1)`.",
      starter: `import numpy as np\n\ndef iqr(xs):\n    pass`,
      solution: `import numpy as np\n\ndef iqr(xs):\n    q1, q3 = np.percentile(xs, [25, 75])\n    return float(q3 - q1)`,
      tests: [
        { call: "iqr([1, 2, 3, 4, 5, 6, 7, 8])", expected: "3.5" },
        { call: "iqr([10, 10, 10, 10])", expected: "0.0" },
      ],
    },
    {
      id: "tail",
      title: "tail",
      level: "Easy",
      prompt: "Write `tail(xs)` returning a dict `{\"p50\": …, \"p90\": …, \"p95\": …}` of floats rounded to 2 decimals.",
      hint: "`np.percentile(xs, [50, 90, 95])`, then build the dict.",
      starter: `import numpy as np\n\ndef tail(xs):\n    pass`,
      solution: `import numpy as np\n\ndef tail(xs):\n    p50, p90, p95 = np.percentile(xs, [50, 90, 95])\n    return {"p50": round(float(p50), 2), "p90": round(float(p90), 2), "p95": round(float(p95), 2)}`,
      tests: [
        { call: "tail(list(range(1, 101)))", expected: "{'p50': 50.5, 'p90': 90.1, 'p95': 95.05}" },
      ],
    },
    {
      id: "zscores",
      title: "zscores",
      level: "Medium",
      prompt: "Write `zscores(xs)` returning a list of z-scores `(x − mean) / std` using the **population** std (`ddof=0`), each rounded to 2 decimals as a float.",
      hint: "`a = np.array(xs, dtype=float)`; `z = (a - a.mean()) / a.std()`; `[round(float(v), 2) for v in z]`.",
      starter: `import numpy as np\n\ndef zscores(xs):\n    pass`,
      solution: `import numpy as np\n\ndef zscores(xs):\n    a = np.array(xs, dtype=float)\n    z = (a - a.mean()) / a.std()\n    return [round(float(v), 2) for v in z]`,
      tests: [
        { call: "zscores([2, 4, 4, 4, 5, 5, 7, 9])", expected: "[-1.5, -0.5, -0.5, -0.5, 0.0, 0.0, 1.0, 2.0]" },
      ],
    },
    {
      id: "report_center",
      title: "report_center",
      level: "Medium",
      prompt: "Write `report_center(xs)` returning `\"median\"` when the mean is more than 20% away from the median (relative to the median), else `\"mean\"`.",
      hint: "`abs(mean - median) / median > 0.2`",
      starter: `import statistics as st\n\ndef report_center(xs):\n    pass`,
      solution: `import statistics as st\n\ndef report_center(xs):\n    mean, median = st.mean(xs), st.median(xs)\n    return "median" if abs(mean - median) / median > 0.2 else "mean"`,
      tests: [
        { call: "report_center([10, 11, 12, 13])", expected: "'mean'" },
        { call: "report_center([10, 11, 12, 500])", expected: "'median'" },
      ],
    },
    {
      id: "corr_rounded",
      title: "corr_rounded",
      level: "Interview",
      prompt: "Write `corr_rounded(df, a, b)` returning the Pearson correlation between columns `a` and `b` as a float rounded to 2 decimals.",
      hint: "`round(float(df[a].corr(df[b])), 2)`",
      starter: `import pandas as pd\n\ndef corr_rounded(df, a, b):\n    pass`,
      solution: `import pandas as pd\n\ndef corr_rounded(df, a, b):\n    return round(float(df[a].corr(df[b])), 2)`,
      tests: [
        { call: "corr_rounded(pd.DataFrame({'x': [1, 2, 3], 'y': [2, 4, 6]}), 'x', 'y')", expected: "1.0" },
        { call: "corr_rounded(pd.DataFrame({'x': [1, 2, 3], 'y': [3, 2, 1]}), 'x', 'y')", expected: "-1.0" },
        { call: "corr_rounded(pd.DataFrame({'x': [1, 2, 3, 4], 'y': [1, 3, 2, 4]}), 'x', 'y')", expected: "0.8" },
      ],
    },
  ],

  flashcards: [
    { q: "When do you report the median instead of the mean?", a: "When data is skewed or has outliers — revenue, order value, latency, time spent. Often show both; the gap shows the skew." },
    { q: "What does the IQR measure?", a: "The spread of the middle 50% (p75 − p25). Unlike the standard deviation it isn't pulled by outliers." },
    { q: "Why report p90/p95 for latency?", a: "Users feel the tail. A good mean can hide that 1 in 10 requests is very slow." },
    { q: "Sample vs population standard deviation?", a: "Sample divides by n − 1 (`ddof=1`, pandas default); population divides by n (`ddof=0`, NumPy default)." },
    { q: "Revenue went up and conversion went down. How?", a: "Traffic grew faster than buyers (lower-intent visitors), or order value rose while fewer bought. Show count, base and rate together." },
    { q: "Correlation vs causation?", a: "Correlation is co-movement; causation needs a mechanism and evidence — ideally a randomized experiment — because confounders can drive both." },
  ],

  cheatsheet: `import numpy as np, pandas as pd

orders = pd.read_csv("data/orders.csv")
x = orders["amount"]
print("mean", round(x.mean()), " median", round(x.median()))
print("std (ddof=1)", round(x.std()), " IQR", round(x.quantile(.75) - x.quantile(.25)))
print("p50/p90/p95", np.percentile(x, [50, 90, 95]).round())
print(orders.groupby("category")["amount"].agg(["count", "mean", "median"]).round())`,

  resources: [
    { group: "Reading", label: "Khan Academy — summarizing quantitative data", href: "https://www.khanacademy.org/math/statistics-probability/summarizing-quantitative-data" },
    { group: "Reading", label: "Seeing Theory — basic probability & stats, visual", href: "https://seeing-theory.brown.edu/" },
    { group: "Official docs", label: "numpy.percentile", href: "https://numpy.org/doc/stable/reference/generated/numpy.percentile.html" },
  ],
};

export default lesson;
