import { Lightbulb, ChartBar, ChartLine, ChartScatter, FrameCorners, Scales, Warning } from "@phosphor-icons/react";

/**
 * Lesson: Matplotlib — fig/ax, line, scatter, histogram, bar, class imbalance
 * Source: AMJ/classnotes/matplotlib-plots.md · checklist AMJ/docs/01-python-for-ml.md → "Matplotlib / Seaborn — P1"
 * Dataset: data/customers.csv (tenure_months, monthly_fee, age, churned, plan, …)
 */
const LOAD = `import matplotlib.pyplot as plt\nimport numpy as np\nimport pandas as pd\n\ndf = pd.read_csv("data/customers.csv").drop_duplicates("customer_id")\n`;
const LOSSES = `epochs = np.arange(1, 11)\ntrain_loss = np.array([0.9, 0.7, 0.55, 0.48, 0.42, 0.40, 0.38, 0.37, 0.36, 0.36])\nval_loss = np.array([0.92, 0.74, 0.60, 0.55, 0.53, 0.54, 0.56, 0.58, 0.60, 0.62])\n`;

const lesson = {
  id: "mpl-plots",
  phaseId: "python-for-ml",
  title: "Matplotlib: Line, Scatter, Histogram, Bar",
  subtitle: "The four plots that answer most first questions",
  minutes: 40,
  source: "AMJ/classnotes/matplotlib-plots.md",
  why: ["class balance at the start of every project", "loss curves while training", "feature vs target checks", "EDA notebooks you'll reread"],
  outcomes: [
    "Create a figure and axes explicitly and know which is which",
    "Pick the chart from the question: trend, relationship, distribution or comparison",
    "Overlay groups fairly with `alpha` and `density=True`",
    "Show class imbalance with counts **and** rates",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Why plotting matters in ML",
      kicker: "See it before you model it",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "**Matplotlib** is Python's foundational plotting library; seaborn and pandas' `.plot()` draw through it. In ML you plot for three jobs: **understanding data** before modelling (EDA), **monitoring training** (loss and metric curves), and **explaining results** (feature importance, confusion matrices, error analysis)." },
        { type: "p", text: "Each chart answers one question. Picking the right chart for the question is the real skill — the code itself is short." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["1 · EDA project", "distributions, class balance, feature vs target"], ["5 · Classical ML", "learning curves, residual plots, ROC/PR curves, feature importance"], ["6 · Deep learning", "training vs validation loss per epoch; images and predictions"], ["9 · MLOps", "monitoring drift and model quality over time"], ["Portfolio", "clear figures in project READMEs"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Question → chart: **trend** = line, **relationship** = scatter, **distribution** = histogram, **comparison** = bar.", "Always create `fig, ax = plt.subplots()` and call methods on `ax`.", "Every chart: a title that states the finding, labelled axes with units.", "`alpha` for overlap; `density=True` to compare groups of different sizes."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["Log scale (`ax.set_yscale(\"log\")`) for skewed values and loss curves that span orders of magnitude.", "`df[\"col\"].hist()` / `df.plot(...)` for a quick look; switch to explicit `ax` for anything you keep.", "Plot validation loss next to training loss — the gap is overfitting.", "Annotate the key number on the chart (`ax.text`, `ax.axhline`) so readers don't hunt for it.", "Use one colour per class consistently across all your charts."] },
        { type: "callout", tone: "interview", text: "“How do you spot overfitting from a plot?” → Training loss keeps falling while validation loss flattens or rises; the widening gap is overfitting — stop early or regularize near the validation minimum." },
      ],
    },
    {
      id: "fig-ax",
      title: "One figure, one axes",
      kicker: "fig is the canvas, ax is the plot",
      icon: FrameCorners,
      blocks: [
        { type: "p", text: "`plt.plot` draws on whatever axes is current — fine for a quick look. For anything you'll keep, create the figure yourself so you always know which axes you're editing." },
        { type: "code", code: `import matplotlib.pyplot as plt\nimport numpy as np\n\nx = np.linspace(-5, 5, 200)\nfig, ax = plt.subplots(figsize=(8, 4))   # (width, height) in inches\nax.plot(x, x ** 2)\nax.set_title("x squared grows fastest far from 0")\nax.set_xlabel("x")\nax.set_ylabel("x squared")\nfig.tight_layout()` },
        { type: "table", head: ["Object", "Is", "You call"], rows: [["`fig`", "the whole canvas", "`fig.tight_layout()`, `fig.savefig(…)`, `fig.suptitle(…)`"], ["`ax`", "one plotting area on it", "`ax.plot`, `ax.set_title`, `ax.set_xlabel`, `ax.legend`"]] },
      ],
    },
    {
      id: "line",
      title: "Line plot",
      kicker: "When x has an order",
      icon: ChartLine,
      blocks: [
        { type: "p", text: "Use a line when the x-axis is ordered: time, epoch, threshold. Give each series a `label` and write the **finding** in the title — “Loss curve” makes the reader discover it themselves." },
        { type: "code", code: `import matplotlib.pyplot as plt\nimport numpy as np\n\n${LOSSES}\nfig, ax = plt.subplots(figsize=(8, 4))\nax.plot(epochs, train_loss, marker="o", label="train")\nax.plot(epochs, val_loss, marker="o", label="validation")\nax.set_xlabel("Epoch")\nax.set_ylabel("Loss")\nax.set_title("Validation loss rises after epoch 5")\nax.legend()\nfig.tight_layout()` },
        { type: "callout", tone: "warn", text: "Don't connect **unordered categories** with a line. A line implies the values between points exist — “halfway between Delhi and Mumbai” isn't a thing." },
      ],
    },
    {
      id: "scatter",
      title: "Scatter plot",
      kicker: "Two numbers, one point per row",
      icon: ChartScatter,
      blocks: [
        { type: "p", text: "A scatter shows the relationship between two numeric columns, and outliers. `alpha` below 1 reveals overlap; `s` sets marker size. Colour by class when the question is “do the classes separate?”." },
        { type: "code", code: `${LOAD}\nfig, ax = plt.subplots(figsize=(7, 4))\nfor label, group in df.groupby("churned"):\n    ax.scatter(group["tenure_months"], group["monthly_fee"], alpha=0.5, s=18,\n               label="churned" if label else "stayed")\nax.set_xlabel("Tenure (months)")\nax.set_ylabel("Monthly fee (₹)")\nax.set_title("Churners cluster at short tenure")\nax.legend()\nfig.tight_layout()` },
        { type: "callout", tone: "tip", text: "A scatter of two features is not a model — it's a check that a simple boundary is even plausible." },
      ],
    },
    {
      id: "hist",
      title: "Histogram",
      kicker: "The distribution of one column",
      icon: ChartBar,
      blocks: [
        { type: "p", text: "A histogram shows where the mass sits, whether it's skewed, and spikes at sentinel values like 0 or -1. `bins` changes the story: too few hide a second peak, too many look like noise. Start around 20." },
        { type: "code", code: `${LOAD}\nfig, axes = plt.subplots(1, 2, figsize=(10, 3.5))\nfor ax, density in [(axes[0], False), (axes[1], True)]:\n    ax.hist(df.loc[df["churned"] == 0, "tenure_months"], bins=20, alpha=0.5, density=density, label="stayed")\n    ax.hist(df.loc[df["churned"] == 1, "tenure_months"], bins=20, alpha=0.5, density=density, label="churned")\n    ax.set_xlabel("Tenure (months)")\n    ax.set_ylabel("density" if density else "count")\n    ax.legend()\naxes[0].set_title("Counts: the bigger class looks wider")\naxes[1].set_title("density=True: compare shapes fairly")\nfig.tight_layout()` },
        {
          type: "predict",
          id: "density",
          prompt: "You overlay histograms of two classes: 9,000 rows vs 1,000 rows. Why pass `density=True`?",
          options: ["It makes bins narrower", "Each histogram's area becomes 1, so class size stops dominating", "It removes outliers", "It sorts the bars"],
          answer: 1,
          explain: "With raw counts the 9,000-row class towers over the other just because it has more rows. `density=True` scales each histogram to area 1, so you compare **shapes**.",
        },
      ],
    },
    {
      id: "bar",
      title: "Bar chart and class imbalance",
      kicker: "Compare categories; say the rate",
      icon: Scales,
      blocks: [
        { type: "p", text: "Bars compare categories. Sort them by value unless the order means something (a funnel, a survey scale). Use `ax.barh` when labels are long. For class imbalance, write the **rate** on the bars — “120 positives” means different things in 400 rows and in 200,000." },
        { type: "code", code: `${LOAD}\ncounts = df["churned"].value_counts().sort_index()\nrates = df["churned"].value_counts(normalize=True).sort_index()\n\nfig, ax = plt.subplots(figsize=(5, 4))\nax.bar(["stayed", "churned"], counts.values, color=["#94a3b8", "#6366f1"])\nfor i, (n, p) in enumerate(zip(counts.values, rates.values)):\n    ax.text(i, n, f"{p:.0%}", ha="center", va="bottom")\nax.set_ylabel("Customers")\nax.set_title(f"Churn is {rates[1]:.0%} of customers")\nfig.tight_layout()` },
        { type: "callout", tone: "interview", text: "“How would you visualize class imbalance?” → A bar of class counts with the **percentage written on each bar**, then say why it matters: accuracy can look great while the model ignores the minority class." },
        { type: "callout", tone: "info", text: "A bar of **averages** hides the spread. If the question is “how is this feature distributed?”, a histogram or box plot answers it; a bar of means doesn't." },
      ],
    },
    {
      id: "pitfalls",
      title: "Picking the chart",
      kicker: "Question first, chart second",
      icon: Warning,
      blocks: [
        { type: "table", head: ["Question", "Chart"], rows: [["How does it change over an ordered x?", "line"], ["How do two numbers relate?", "scatter"], ["How is one number distributed?", "histogram"], ["How do categories compare?", "bar (sorted)"]] },
        { type: "callout", tone: "warn", title: "Also watch out for", items: ["A line through categorical x.", "Bin counts that create or hide a second peak.", "Overlaying groups of very different size with raw counts.", "Plotting several series without `label`, then trusting the legend.", "Skipping `fig.tight_layout()` and clipping axis titles."] },
      ],
    },
  ],

  exercises: [
    {
      id: "plot_squares",
      title: "plot_squares",
      level: "Easy",
      prompt: "Write `plot_squares()` that plots `y = x ** 2` for `x = np.linspace(-5, 5, 50)` as a line, with x label `\"x\"` and y label `\"x squared\"`. Return the `ax`.",
      hint: "`fig, ax = plt.subplots()`, `ax.plot(x, x ** 2)`, then `ax.set_xlabel` / `ax.set_ylabel`.",
      starter: `import matplotlib.pyplot as plt\nimport numpy as np\n\ndef plot_squares():\n    pass`,
      solution: `import matplotlib.pyplot as plt\nimport numpy as np\n\ndef plot_squares():\n    x = np.linspace(-5, 5, 50)\n    fig, ax = plt.subplots()\n    ax.plot(x, x ** 2)\n    ax.set_xlabel("x")\n    ax.set_ylabel("x squared")\n    return ax`,
      tests: [
        { call: "(lambda ax: (ax.get_xlabel(), ax.get_ylabel()))(plot_squares())", expected: "('x', 'x squared')" },
        { call: "len(plot_squares().get_lines()[0].get_xdata())", expected: "50" },
        { call: "float(max(plot_squares().get_lines()[0].get_ydata()))", expected: "25.0", label: "the line reaches 25 at x = ±5" },
      ],
    },
    {
      id: "plot_counts",
      title: "plot_counts",
      level: "Easy",
      prompt: "Write `plot_counts(df, col)` drawing a bar chart of `df[col].value_counts()` (one bar per value, most frequent first), titled with the column name. Return the `ax`.",
      hint: "`counts = df[col].value_counts()`; `ax.bar(counts.index.astype(str), counts.values)`.",
      starter: `import matplotlib.pyplot as plt\nimport pandas as pd\n\ndef plot_counts(df, col):\n    pass`,
      solution: `import matplotlib.pyplot as plt\nimport pandas as pd\n\ndef plot_counts(df, col):\n    counts = df[col].value_counts()\n    fig, ax = plt.subplots()\n    ax.bar(counts.index.astype(str), counts.values)\n    ax.set_title(col)\n    return ax`,
      tests: [
        { call: "[int(p.get_height()) for p in plot_counts(pd.DataFrame({'plan': ['pro', 'basic', 'basic', 'basic', 'pro', 'ent']}), 'plan').patches]", expected: "[3, 2, 1]", label: "bars sorted by count" },
        { call: "plot_counts(pd.DataFrame({'plan': ['a']}), 'plan').get_title()", expected: "'plan'" },
      ],
    },
    {
      id: "plot_losses",
      title: "plot_losses",
      level: "Medium",
      prompt: "Write `plot_losses(train, val)` drawing both lists as lines labelled `\"train\"` and `\"validation\"`, with a legend. The title must be `\"Validation is worse at the end\"` if the last validation loss is higher than the last train loss, otherwise `\"Validation is not worse at the end\"`. Return the `ax`.",
      hint: "Compare `val[-1] > train[-1]` to choose the title.",
      starter: `import matplotlib.pyplot as plt\n\ndef plot_losses(train, val):\n    pass`,
      solution: `import matplotlib.pyplot as plt\n\ndef plot_losses(train, val):\n    fig, ax = plt.subplots()\n    ax.plot(train, label="train")\n    ax.plot(val, label="validation")\n    worse = val[-1] > train[-1]\n    ax.set_title("Validation is worse at the end" if worse else "Validation is not worse at the end")\n    ax.legend()\n    return ax`,
      tests: [
        { call: "plot_losses([0.9, 0.4], [0.95, 0.6]).get_title()", expected: "'Validation is worse at the end'" },
        { call: "plot_losses([0.9, 0.4], [0.95, 0.3]).get_title()", expected: "'Validation is not worse at the end'" },
        { call: "[t.get_text() for t in plot_losses([1], [2]).get_legend().get_texts()]", expected: "['train', 'validation']" },
      ],
    },
    {
      id: "overlay_hist",
      title: "overlay_hist",
      level: "Medium",
      prompt: "Write `overlay_hist(df, col, target)` overlaying one histogram of `col` per value of `target` (in sorted order), using `bins=10`, `alpha=0.5`, `density=True`, and `label=str(value)`, plus a legend. Return the `ax`.",
      hint: "`for value, group in df.groupby(target): ax.hist(group[col], bins=10, alpha=0.5, density=True, label=str(value))`",
      starter: `import matplotlib.pyplot as plt\nimport pandas as pd\n\ndef overlay_hist(df, col, target):\n    pass`,
      solution: `import matplotlib.pyplot as plt\nimport pandas as pd\n\ndef overlay_hist(df, col, target):\n    fig, ax = plt.subplots()\n    for value, group in df.groupby(target):\n        ax.hist(group[col], bins=10, alpha=0.5, density=True, label=str(value))\n    ax.legend()\n    return ax`,
      tests: [
        { call: "[t.get_text() for t in overlay_hist(pd.DataFrame({'x': [1, 2, 3, 4, 5, 6], 'y': [0, 0, 0, 0, 1, 1]}), 'x', 'y').get_legend().get_texts()]", expected: "['0', '1']" },
        { call: "len(overlay_hist(pd.DataFrame({'x': [1, 2, 3, 4, 5, 6], 'y': [0, 0, 0, 0, 1, 1]}), 'x', 'y').patches)", expected: "20", label: "10 bins per class" },
        { call: "(lambda ax: round(float(sum(p.get_height() * p.get_width() for p in ax.patches[:10])), 6))(overlay_hist(pd.DataFrame({'x': [1, 2, 3, 4, 5, 6], 'y': [0, 0, 0, 0, 1, 1]}), 'x', 'y'))", expected: "1.0", label: "density=True → area 1" },
      ],
    },
    {
      id: "imbalance_bar",
      title: "imbalance_bar",
      level: "Interview",
      prompt: "Write `imbalance_bar(y)` for a list/Series of class labels: a bar per class (sorted by label) with the class's **share** written above each bar as a whole percentage like `\"25%\"`. Return the `ax`.",
      hint: "`counts = pd.Series(y).value_counts().sort_index()`; `rates = counts / counts.sum()`; `ax.text(i, n, f\"{p:.0%}\", ha=\"center\", va=\"bottom\")`.",
      starter: `import matplotlib.pyplot as plt\nimport pandas as pd\n\ndef imbalance_bar(y):\n    pass`,
      solution: `import matplotlib.pyplot as plt\nimport pandas as pd\n\ndef imbalance_bar(y):\n    counts = pd.Series(y).value_counts().sort_index()\n    rates = counts / counts.sum()\n    fig, ax = plt.subplots()\n    ax.bar(counts.index.astype(str), counts.values)\n    for i, (n, p) in enumerate(zip(counts.values, rates.values)):\n        ax.text(i, n, f"{p:.0%}", ha="center", va="bottom")\n    return ax`,
      tests: [
        { call: "[t.get_text() for t in imbalance_bar([0, 0, 0, 1]).texts]", expected: "['75%', '25%']" },
        { call: "[int(p.get_height()) for p in imbalance_bar([1, 0, 0, 0, 0]).patches]", expected: "[4, 1]" },
      ],
    },
  ],

  flashcards: [
    { q: "When is a line chart the wrong choice?", a: "When x is unordered categories — a line implies values exist between neighbours. Use a sorted bar chart." },
    { q: "Why pass `density=True` when overlaying two classes?", a: "So each histogram has area 1; otherwise the larger class dominates just by having more rows." },
    { q: "What does a histogram tell you that the mean doesn't?", a: "The shape: skew, multiple peaks, sentinel spikes (0, -1), and outliers." },
    { q: "How do you show class imbalance?", a: "A bar of class counts with the rate written on each bar." },
    { q: "Why use `alpha` on a scatter of real data?", a: "Thousands of overlapping points become one blob; transparency shows where points pile up." },
    { q: "fig vs ax?", a: "`fig` is the whole canvas (save, layout, suptitle); `ax` is one plot area (plot, labels, title, legend)." },
  ],

  cheatsheet: `import matplotlib.pyplot as plt, numpy as np, pandas as pd

df = pd.read_csv("data/customers.csv").drop_duplicates("customer_id")
fig, axes = plt.subplots(1, 3, figsize=(12, 3.5))
axes[0].scatter(df["tenure_months"], df["monthly_fee"], alpha=0.4, s=14)
axes[0].set(title="fee vs tenure", xlabel="tenure", ylabel="fee")
for v, g in df.groupby("churned"):
    axes[1].hist(g["tenure_months"], bins=20, alpha=0.5, density=True, label=str(v))
axes[1].set(title="tenure by churn", xlabel="tenure"); axes[1].legend()
counts = df["plan"].value_counts()
axes[2].bar(counts.index, counts.values); axes[2].set(title="customers per plan")
fig.tight_layout()`,

  resources: [
    { group: "Official docs", label: "Matplotlib quick start", href: "https://matplotlib.org/stable/users/explain/quick_start.html" },
    { group: "Official docs", label: "Matplotlib plot types gallery", href: "https://matplotlib.org/stable/plot_types/index.html" },
    { group: "Official docs", label: "Seaborn tutorial", href: "https://seaborn.pydata.org/tutorial.html" },
  ],
};

export default lesson;
