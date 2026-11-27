import { ChartBar, ChartLine, ChartScatter, FloppyDisk, GridFour, Palette, SquaresFour, Warning } from "@phosphor-icons/react";

/**
 * Lesson: Matplotlib / Seaborn — line, scatter, hist, bar, subplots, seaborn, heatmaps, savefig
 * Source checklist: AMJ/docs/01-python-for-ml.md → "Matplotlib / Seaborn — P1"
 * Plots render as images in the output panel (matplotlib runs off-screen in the browser).
 */
const LOAD = `import pandas as pd\nimport matplotlib.pyplot as plt\n\ndf = pd.read_csv("data/customers.csv").drop_duplicates()\n`;

const lesson = {
  id: "matplotlib",
  phaseId: "python-for-ml",
  title: "Matplotlib & Seaborn",
  subtitle: "plots for EDA: distributions, comparisons, relationships, correlations",
  minutes: 35,
  source: "AMJ/docs/01-python-for-ml.md",
  why: ["exploratory data analysis", "spotting class imbalance and outliers", "training curves", "reports and interviews"],
  outcomes: [
    "Draw line, scatter, histogram and bar charts with the `fig, ax` API",
    "Lay out several plots with `plt.subplots`",
    "Use seaborn for statistical plots (hist, box, heatmap)",
    "Pick the right chart for the question — and save it",
  ],

  sections: [
    {
      id: "basics",
      title: "fig and ax",
      kicker: "The object-oriented API",
      icon: ChartLine,
      blocks: [
        { type: "p", text: "Create a **figure** (the canvas) and one or more **axes** (the plots), then call methods on `ax`. Plots appear below the code when you run it. (The first run installs matplotlib — a few seconds, once.)" },
        { type: "code", code: `import matplotlib.pyplot as plt\n\nepochs = list(range(1, 11))\ntrain_loss = [1.0 / e + 0.05 for e in epochs]\nval_loss = [1.0 / e + 0.12 + (0.02 * e if e > 6 else 0) for e in epochs]\n\nfig, ax = plt.subplots(figsize=(6, 3.5))\nax.plot(epochs, train_loss, marker="o", label="train")\nax.plot(epochs, val_loss, marker="o", label="validation")\nax.set(title="Training curves", xlabel="epoch", ylabel="loss")\nax.legend()\nplt.show()` },
        { type: "callout", tone: "tip", text: "Validation loss turning up while training loss keeps falling is the classic picture of **overfitting** — you'll draw this a lot in the deep-learning phase." },
      ],
    },
    {
      id: "kinds",
      title: "The core chart types",
      kicker: "scatter, hist, bar",
      icon: ChartScatter,
      blocks: [
        { type: "code", code: `${LOAD}\nfig, ax = plt.subplots(figsize=(6, 3.5))\nax.scatter(df["tenure_months"], df["monthly_fee"], c=df["churned"], cmap="coolwarm", alpha=0.6, s=18)\nax.set(title="Tenure vs fee (red = churned)", xlabel="tenure (months)", ylabel="monthly fee")\nplt.show()` },
        { type: "code", code: `${LOAD}\nfig, ax = plt.subplots(figsize=(6, 3.5))\nax.hist(df["age"].dropna(), bins=20, edgecolor="white")\nax.set(title="Age distribution", xlabel="age", ylabel="customers")\nplt.show()` },
        { type: "code", code: `${LOAD}\nrates = df.groupby("plan")["churned"].mean().sort_values()\nfig, ax = plt.subplots(figsize=(6, 3))\nax.barh(rates.index, rates.values)\nax.set(title="Churn rate by plan", xlabel="churn rate")\nfor y, v in enumerate(rates.values):\n    ax.text(v + 0.005, y, f"{v:.0%}", va="center")\nplt.show()` },
        { type: "table", head: ["Question", "Chart"], rows: [["how is one variable distributed?", "histogram / box plot"], ["how do categories compare?", "bar chart"], ["how do two numbers relate?", "scatter plot"], ["how does something change over time?", "line chart"], ["how do many variables correlate?", "heatmap"]] },
      ],
    },
    {
      id: "subplots",
      title: "Subplots",
      kicker: "Several plots, one figure",
      icon: SquaresFour,
      blocks: [
        { type: "code", code: `${LOAD}\nfig, axes = plt.subplots(1, 3, figsize=(11, 3.2))\naxes[0].hist(df["tenure_months"], bins=15)\naxes[0].set_title("tenure")\naxes[1].hist(df["support_tickets"], bins=range(0, 10))\naxes[1].set_title("support tickets")\ndf["plan"].value_counts().plot.bar(ax=axes[2], rot=0)   # pandas plots onto an ax too\naxes[2].set_title("plan")\nfig.suptitle("Customer overview")\nfig.tight_layout()\nplt.show()` },
      ],
    },
    {
      id: "imbalance",
      title: "Visualizing class imbalance",
      kicker: "A common interview question",
      icon: ChartBar,
      blocks: [
        { type: "p", text: "Before modeling, always look at the target. With 30% churners, a model that predicts “never churns” is already 70% accurate — which is why accuracy alone can mislead:" },
        { type: "code", code: `${LOAD}\ncounts = df["churned"].value_counts().sort_index()\nfig, ax = plt.subplots(figsize=(4.5, 3))\nbars = ax.bar(["stayed (0)", "churned (1)"], counts.values)\nax.bar_label(bars, labels=[f"{n} ({n / counts.sum():.0%})" for n in counts.values])\nax.set(title="Target balance", ylabel="customers")\nplt.show()` },
      ],
    },
    {
      id: "seaborn",
      title: "Seaborn",
      kicker: "Statistical plots in one line",
      icon: Palette,
      blocks: [
        { type: "p", text: "Seaborn builds on matplotlib and works directly with DataFrames. (It installs from PyPI on first use.)" },
        { type: "code", code: `import pandas as pd\nimport seaborn as sns\nimport matplotlib.pyplot as plt\n\ndf = pd.read_csv("data/customers.csv").drop_duplicates()\nfig, axes = plt.subplots(1, 2, figsize=(10, 3.5))\nsns.histplot(data=df, x="tenure_months", hue="churned", bins=18, ax=axes[0])\nsns.boxplot(data=df, x="churned", y="support_tickets", ax=axes[1])\naxes[1].set_title("Churners file more tickets")\nfig.tight_layout()\nplt.show()` },
        { type: "callout", tone: "tip", text: "Box plot vs histogram: a **box plot** compares distributions across groups compactly (median, spread, outliers); a **histogram** shows the full shape of one distribution." },
      ],
    },
    {
      id: "heatmap",
      title: "Correlation heatmaps",
      kicker: "Which features move together?",
      icon: GridFour,
      blocks: [
        { type: "code", code: `import pandas as pd\nimport seaborn as sns\nimport matplotlib.pyplot as plt\n\ndf = pd.read_csv("data/customers.csv").drop_duplicates()\nnum = df[["monthly_fee", "tenure_months", "age", "support_tickets", "satisfaction", "churned"]]\ncorr = num.corr().round(2)\n\nfig, ax = plt.subplots(figsize=(6.5, 5))\nsns.heatmap(corr, annot=True, cmap="RdBu_r", vmin=-1, vmax=1, center=0, square=True, ax=ax)\nax.set_title("Correlation matrix")\nplt.show()` },
        { type: "callout", tone: "warn", text: "Correlation is **linear** and not causation. A near-zero correlation can still hide a strong non-linear relationship — plot it before concluding." },
      ],
    },
    {
      id: "save",
      title: "Saving figures",
      kicker: "For reports and READMEs",
      icon: FloppyDisk,
      blocks: [
        { type: "code", code: `import os\nimport matplotlib.pyplot as plt\n\nfig, ax = plt.subplots(figsize=(4, 3))\nax.plot([1, 2, 3], [2, 4, 3])\nax.set_title("Saved figure")\nfig.savefig("figure.png", dpi=150, bbox_inches="tight")   # bbox_inches trims whitespace\nprint(os.path.getsize("figure.png"), "bytes written")\nplt.show()` },
      ],
    },
    {
      id: "pitfalls",
      title: "Common pitfalls",
      kicker: "Recap",
      icon: Warning,
      blocks: [
        { type: "callout", tone: "warn", title: "Watch out for", items: ["No axis labels or title — every chart should answer “of what, in what units?”.", "Mixing `plt.*` state calls with several axes — use `ax.*` methods once you have subplots.", "Too many bins / too few bins in histograms — try a couple of values.", "Pie charts for many categories — a sorted bar chart is easier to read.", "Truncated y-axes on bar charts exaggerating differences."] },
      ],
    },
  ],

  exercises: [
    {
      id: "loss_plot",
      title: "plot_losses",
      level: "Easy",
      prompt: "Write `plot_losses(train, val)` that draws both lists as lines on one axes with labels `\"train\"` and `\"val\"`, a legend, and the title `\"Loss\"`. Return the `ax`.",
      hint: "`fig, ax = plt.subplots()`, two `ax.plot(..., label=...)`, `ax.legend()`, `ax.set_title(\"Loss\")`.",
      starter: `import matplotlib.pyplot as plt\n\ndef plot_losses(train, val):\n    pass`,
      solution: `import matplotlib.pyplot as plt\n\ndef plot_losses(train, val):\n    fig, ax = plt.subplots()\n    ax.plot(train, label="train")\n    ax.plot(val, label="val")\n    ax.set_title("Loss")\n    ax.legend()\n    return ax`,
      tests: [
        { call: "plot_losses([1, 0.5], [1.1, 0.7]).get_title()", expected: "'Loss'" },
        { call: "len(plot_losses([1, 0.5], [1.1, 0.7]).get_lines())", expected: "2" },
        { call: "[t.get_text() for t in plot_losses([1], [2]).get_legend().get_texts()]", expected: "['train', 'val']" },
      ],
    },
    {
      id: "churn_bars",
      title: "plot_churn_by_plan",
      level: "Medium",
      prompt: "Write `plot_churn_by_plan(df)` drawing a bar chart of churn rate per plan (one bar per plan), titled `\"Churn by plan\"`, with y-axis label `\"churn rate\"`. Return the `ax`.",
      hint: "`rates = df.groupby(\"plan\")[\"churned\"].mean()` then `ax.bar(rates.index, rates.values)`.",
      starter: `import matplotlib.pyplot as plt\nimport pandas as pd\n\ndef plot_churn_by_plan(df):\n    pass`,
      solution: `import matplotlib.pyplot as plt\nimport pandas as pd\n\ndef plot_churn_by_plan(df):\n    rates = df.groupby("plan")["churned"].mean()\n    fig, ax = plt.subplots()\n    ax.bar(rates.index, rates.values)\n    ax.set_title("Churn by plan")\n    ax.set_ylabel("churn rate")\n    return ax`,
      tests: [
        { call: "len(plot_churn_by_plan(pd.DataFrame({'plan': ['a', 'b', 'b', 'c'], 'churned': [1, 0, 1, 0]})).patches)", expected: "3", label: "one bar per plan" },
        { call: "sorted(round(p.get_height(), 2) for p in plot_churn_by_plan(pd.DataFrame({'plan': ['a', 'b', 'b'], 'churned': [1, 0, 1]})).patches)", expected: "[0.5, 1.0]", label: "bar heights are churn rates" },
        { call: "(lambda ax: (ax.get_title(), ax.get_ylabel()))(plot_churn_by_plan(pd.DataFrame({'plan': ['a'], 'churned': [0]})))", expected: "('Churn by plan', 'churn rate')" },
      ],
    },
    {
      id: "overview_grid",
      title: "overview_grid",
      level: "Interview",
      prompt: "Write `overview_grid(df, columns)` that creates one histogram per column in a single row of subplots, each titled with its column name. Return the `fig`.",
      hint: "`fig, axes = plt.subplots(1, len(columns))` — with one column `axes` isn't a list, so wrap it: `np.atleast_1d(axes)`.",
      starter: `import matplotlib.pyplot as plt\nimport numpy as np\nimport pandas as pd\n\ndef overview_grid(df, columns):\n    pass`,
      solution: `import matplotlib.pyplot as plt\nimport numpy as np\nimport pandas as pd\n\ndef overview_grid(df, columns):\n    fig, axes = plt.subplots(1, len(columns), figsize=(4 * len(columns), 3))\n    for ax, col in zip(np.atleast_1d(axes), columns):\n        ax.hist(df[col].dropna(), bins=15)\n        ax.set_title(col)\n    fig.tight_layout()\n    return fig`,
      tests: [
        { call: "[a.get_title() for a in overview_grid(pd.DataFrame({'x': [1, 2, 3], 'y': [3, 4, 5]}), ['x', 'y']).axes]", expected: "['x', 'y']" },
        { call: "len(overview_grid(pd.DataFrame({'x': [1, 2, None]}), ['x']).axes)", expected: "1", label: "works with a single column (and NaNs)" },
      ],
    },
  ],

  flashcards: [
    { q: "How would you visualize class imbalance?", a: "A bar chart of target counts (with percentages) — and then mention why it matters: accuracy can look good while ignoring the minority class." },
    { q: "Box plot vs histogram?", a: "A histogram shows the full shape of one distribution; a box plot summarizes median, spread and outliers and is great for comparing groups side by side." },
    { q: "`fig, ax = plt.subplots()` — what are fig and ax?", a: "`fig` is the whole canvas; `ax` is one plotting area with its own axes, title and labels. Call methods on `ax`." },
    { q: "What does a correlation heatmap show — and not show?", a: "Pairwise linear correlation between numeric features. It doesn't show non-linear relationships or causation." },
    { q: "How do you save a figure for a report?", a: "`fig.savefig(\"name.png\", dpi=150, bbox_inches=\"tight\")`." },
  ],

  cheatsheet: `import matplotlib.pyplot as plt
import pandas as pd

df = pd.read_csv("data/customers.csv")
fig, axes = plt.subplots(1, 2, figsize=(9, 3))
axes[0].hist(df["tenure_months"], bins=15)
axes[0].set(title="tenure", xlabel="months")
df.groupby("plan")["churned"].mean().plot.bar(ax=axes[1], rot=0)
axes[1].set(title="churn rate by plan")
fig.tight_layout()
plt.show()`,

  resources: [
    { group: "Official docs", label: "Matplotlib quick start", href: "https://matplotlib.org/stable/users/explain/quick_start.html" },
    { group: "Official docs", label: "Seaborn tutorial", href: "https://seaborn.pydata.org/tutorial.html" },
    { group: "Reference", label: "From Data to Viz — choosing a chart", href: "https://www.data-to-viz.com/" },
  ],
};

export default lesson;
