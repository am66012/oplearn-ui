import { Lightbulb, ChartBar, GridNine, ListNumbers, Rows, SquaresFour, Warning } from "@phosphor-icons/react";

/**
 * Lesson: Seaborn — histplot, boxplot, correlation heatmap, pairplot, a feature-analysis sequence
 * Source: AMJ/classnotes/seaborn-plots.md · checklist AMJ/docs/01-python-for-ml.md → "Matplotlib / Seaborn — P1"
 */
const LOAD = `import matplotlib.pyplot as plt\nimport pandas as pd\nimport seaborn as sns\n\ndf = pd.read_csv("data/customers.csv").drop_duplicates("customer_id")\n`;

const lesson = {
  id: "seaborn-plots",
  phaseId: "python-for-ml",
  title: "Seaborn: histplot, boxplot, heatmap, pairplot",
  subtitle: "Statistical charts for feature analysis",
  minutes: 40,
  source: "AMJ/classnotes/seaborn-plots.md",
  why: ["comparing a feature across classes", "spotting redundant features", "fast EDA scans", "“box plot or histogram?” interview questions"],
  outcomes: [
    "Compare class distributions with `histplot(hue=…, stat=\"density\", common_norm=False)`",
    "Read a box plot correctly — whiskers are **not** min and max",
    "Build and interpret a correlation heatmap",
    "Use `pairplot` to scan a short list, then redraw the one pair that matters",
  ],

  sections: [
    {
      id: "big-picture",
      title: "What seaborn adds",
      kicker: "Statistical charts in one line",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "**seaborn** is a statistical plotting library built on Matplotlib. It works directly with pandas DataFrames: name the columns (`x=`, `y=`, `hue=`) and it groups, aggregates and colours for you. Charts that take 15 lines in Matplotlib — histograms per class, box plots per category, correlation heatmaps — take one." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["1 · EDA project", "feature vs target, correlations, class distributions"], ["2 · Statistics", "distributions and confidence intervals"], ["5 · Classical ML", "heatmaps to spot redundant features; error analysis by segment"], ["Portfolio", "polished EDA figures"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Pass `data=df` plus column names; split by a category with `hue=`.", "Axes-level functions (`histplot`, `boxplot`, `heatmap`) take `ax=`; figure-level ones (`pairplot`, `displot`, `catplot`) make their own figure.", "It's Matplotlib underneath — finish with `ax.set_title`, `ax.set_xlabel`."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["Call `sns.set_theme()` once for consistent styling.", "Compare classes fairly with `stat=\"density\", common_norm=False`.", "Hide the duplicate triangle of a heatmap: `mask=np.triu(np.ones_like(corr, dtype=bool))`.", "Sample big data (`df.sample(5000)`) before `pairplot` or dense scatters.", "`sns.countplot(data=df, x=\"target\")` is the fastest class-balance chart."] },
        { type: "callout", tone: "interview", text: "“How do you check whether a feature is useful before modelling?” → Plot its distribution by class (histplot/boxplot with `hue`), check its correlation with the target and with other features, and confirm it's available at prediction time." },
      ],
    },
    {
      id: "histplot",
      title: "histplot",
      kicker: "Distributions by class",
      icon: ChartBar,
      blocks: [
        { type: "p", text: "Seaborn draws onto Matplotlib axes: you still make the figure with `plt.subplots` and save with `fig.savefig`. (The first run installs seaborn in your browser — a few seconds, once.)" },
        { type: "code", code: `${LOAD}\nfig, axes = plt.subplots(1, 2, figsize=(10, 3.5), sharey=True)\nsns.histplot(data=df, x="tenure_months", hue="churned", bins=20, stat="density", ax=axes[0])\naxes[0].set_title("common_norm=True (default): one shared density")\nsns.histplot(data=df, x="tenure_months", hue="churned", bins=20, stat="density", common_norm=False, ax=axes[1])\naxes[1].set_title("common_norm=False: each class sums to 1")\nfig.tight_layout()` },
        {
          type: "table",
          head: ["Argument", "Meaning"],
          rows: [["`x`", "numeric column"], ["`hue`", "split by this categorical column"], ["`stat=\"density\"`", "area scales to 1 instead of counts"], ["`common_norm=False`", "normalize **each** hue group on its own — what you want to compare shapes"], ["`kde=True`", "smooth curve on top; easy to over-read on small samples"], ["`ax`", "draw into an existing axes"]],
        },
        { type: "callout", tone: "info", text: "`sns.histplot` replaced the old `distplot` — don't write `distplot` in new code." },
      ],
    },
    {
      id: "boxplot",
      title: "boxplot",
      kicker: "A compact summary per group",
      icon: Rows,
      blocks: [
        { type: "code", code: `${LOAD}\nfig, ax = plt.subplots(figsize=(7, 4))\nsns.boxplot(data=df, x="plan", y="monthly_fee", hue="churned", ax=ax)\nax.set_title("Fees by plan and churn")\nfig.tight_layout()` },
        { type: "list", items: ["The line inside the box is the **median**.", "The box spans the **IQR** — 25th to 75th percentile.", "Whiskers reach the last point within **1.5 × IQR** of the box — not the min and max.", "Dots beyond are outliers *by that rule*, not automatically bad data."] },
        {
          type: "table",
          head: ["", "Histogram", "Box plot"],
          rows: [["Shows", "the full shape, including a second peak", "a five-number summary"], ["Best for", "one or two groups, looking for modes", "many groups side by side"], ["Hides", "little, if bins are sensible", "**bimodality** — two peaks can share one box"]],
        },
        { type: "callout", tone: "interview", text: "“Box plot vs histogram?” → Histogram to see the **shape** of one feature; box plot to compare medians and spread across **many** groups. If a box might hide two modes, use a violin plot or a histogram." },
      ],
    },
    {
      id: "heatmap",
      title: "Correlation heatmap",
      kicker: "Linear association between numeric columns",
      icon: GridNine,
      blocks: [
        { type: "code", code: `${LOAD}\nnum = df.select_dtypes(include="number")\ncorr = num.corr()\n\nfig, ax = plt.subplots(figsize=(7, 5.5))\nsns.heatmap(corr, annot=True, fmt=".2f", cmap="vlag", center=0, ax=ax)\nax.set_title("Numeric feature correlations")\nfig.tight_layout()` },
        { type: "table", head: ["Argument", "Why"], rows: [["`annot=True`", "print the value in each cell"], ["`fmt=\".2f\"`", "two decimals"], ["`cmap=\"vlag\"`", "diverging blue ↔ red"], ["`center=0`", "the neutral colour means no linear correlation"]] },
        { type: "p", text: "Often clearer than the whole matrix: one sorted bar of correlation **with the target**." },
        { type: "code", code: `${LOAD}\ns = df.select_dtypes("number").corr()["churned"].drop("churned").sort_values()\nfig, ax = plt.subplots(figsize=(6, 3.5))\nax.barh(s.index, s.values, color=["#ef4444" if v > 0 else "#3b82f6" for v in s.values])\nax.axvline(0, color="grey", lw=0.8)\nax.set_title("Linear correlation with churn")\nfig.tight_layout()` },
        { type: "callout", tone: "warn", text: "A heatmap ignores categorical columns, misses non-linear (U-shaped) relationships, and says nothing about causation. A correlation near 0.97 between two features means **redundancy** for a linear model — investigate before dropping one." },
      ],
    },
    {
      id: "pairplot",
      title: "pairplot",
      kicker: "A quick grid of relationships",
      icon: SquaresFour,
      blocks: [
        { type: "p", text: "`pairplot` scatters every pair of numeric columns with distributions on the diagonal. Keep it to a handful of columns — 10 columns means 45 scatters." },
        { type: "code", code: `${LOAD}\nplot_df = df[["tenure_months", "monthly_fee", "support_tickets", "churned"]].dropna()\ngrid = sns.pairplot(plot_df, hue="churned", corner=True, diag_kind="hist", plot_kws={"alpha": 0.5, "s": 14}, height=2.2)\n# grid.figure.savefig("reports/pairplot.png", dpi=120, bbox_inches="tight")` },
        { type: "list", items: ["`corner=True` keeps one triangle — the other repeats the same pairs.", "`diag_kind=\"hist\"` (or `\"kde\"`) for the diagonal.", "It builds its **own** figure: `grid = sns.pairplot(…)`, then `grid.figure.savefig(…)`.", "It's an exploration tool, a weak slide. Redraw the one pair you'll talk about."] },
      ],
    },
    {
      id: "sequence",
      title: "A feature-analysis sequence",
      kicker: "Chart → sentence",
      icon: ListNumbers,
      blocks: [
        { type: "list", ordered: true, items: ["Bar chart of target counts (or `sns.countplot(data=df, x=\"churned\")`).", "`histplot` or `boxplot` of each candidate feature by target.", "Correlation heatmap of the numeric features.", "`pairplot` only on the short list you're still unsure about.", "Write **one sentence per chart** — a gallery without sentences isn't an analysis."] },
      ],
    },
    {
      id: "pitfalls",
      title: "Pitfalls",
      kicker: "Common misreads",
      icon: Warning,
      blocks: [
        { type: "callout", tone: "warn", title: "Watch out for", items: ["`common_norm=True` making the big class look more important when comparing shapes.", "Reading whiskers as min and max.", "Treating high correlation as cause, or as permission to drop a feature unchecked.", "`.corr()` on a frame that still has ids — an id can correlate by accident.", "`pairplot` on the full frame, including high-cardinality categoricals.", "`annot=True` on a 40×40 matrix — unreadable."] },
      ],
    },
  ],

  exercises: [
    {
      id: "class_hist",
      title: "class_hist",
      level: "Easy",
      prompt: "Write `class_hist(df, col, target)` that draws `sns.histplot` of `col` coloured by `target`, with `stat=\"density\"` and `common_norm=False`, into a new axes titled `f\"{col} by {target}\"`. Return the `ax`.",
      hint: "`fig, ax = plt.subplots()`; `sns.histplot(data=df, x=col, hue=target, stat=\"density\", common_norm=False, ax=ax)`.",
      starter: `import matplotlib.pyplot as plt\nimport pandas as pd\nimport seaborn as sns\n\ndef class_hist(df, col, target):\n    pass`,
      solution: `import matplotlib.pyplot as plt\nimport pandas as pd\nimport seaborn as sns\n\ndef class_hist(df, col, target):\n    fig, ax = plt.subplots()\n    sns.histplot(data=df, x=col, hue=target, bins=10, stat="density", common_norm=False, ax=ax)\n    ax.set_title(f"{col} by {target}")\n    return ax`,
      tests: [
        { call: "class_hist(pd.DataFrame({'x': [1, 2, 3, 4, 5, 6, 7, 8], 'y': [0, 0, 0, 0, 0, 0, 1, 1]}), 'x', 'y').get_title()", expected: "'x by y'" },
        { call: "(lambda ax: round(float(sum(p.get_height() * p.get_width() for p in ax.patches)), 4))(class_hist(pd.DataFrame({'x': [1, 2, 3, 4, 5, 6, 7, 8], 'y': [0, 0, 0, 0, 0, 0, 1, 1]}), 'x', 'y'))", expected: "2.0", label: "each class normalized on its own (two areas of 1)" },
      ],
    },
    {
      id: "box_by_class",
      title: "box_by_class",
      level: "Easy",
      prompt: "Write `box_by_class(df, target, col)` drawing `sns.boxplot` with `target` on x and `col` on y, with y label `col`. Return the `ax`.",
      hint: "`sns.boxplot(data=df, x=target, y=col, ax=ax)`",
      starter: `import matplotlib.pyplot as plt\nimport pandas as pd\nimport seaborn as sns\n\ndef box_by_class(df, target, col):\n    pass`,
      solution: `import matplotlib.pyplot as plt\nimport pandas as pd\nimport seaborn as sns\n\ndef box_by_class(df, target, col):\n    fig, ax = plt.subplots()\n    sns.boxplot(data=df, x=target, y=col, ax=ax)\n    ax.set_ylabel(col)\n    return ax`,
      tests: [
        { call: "[t.get_text() for t in box_by_class(pd.DataFrame({'c': [0, 0, 1, 1], 'v': [1.0, 2.0, 5.0, 6.0]}), 'c', 'v').get_xticklabels()]", expected: "['0', '1']" },
        { call: "box_by_class(pd.DataFrame({'c': [0, 1], 'v': [1.0, 2.0]}), 'c', 'v').get_ylabel()", expected: "'v'" },
      ],
    },
    {
      id: "iqr_whiskers",
      title: "whisker_limits",
      level: "Medium",
      prompt: "Write `whisker_limits(values)` returning `(low, high)` — the box-plot whisker limits `q1 − 1.5·IQR` and `q3 + 1.5·IQR` (NumPy default percentiles), as floats rounded to 2 decimals.",
      hint: "`q1, q3 = np.percentile(values, [25, 75])`; `iqr = q3 - q1`.",
      starter: `import numpy as np\n\ndef whisker_limits(values):\n    pass`,
      solution: `import numpy as np\n\ndef whisker_limits(values):\n    q1, q3 = np.percentile(values, [25, 75])\n    iqr = q3 - q1\n    return round(float(q1 - 1.5 * iqr), 2), round(float(q3 + 1.5 * iqr), 2)`,
      tests: [
        { call: "whisker_limits([1, 2, 3, 4, 5, 6, 7, 8])", expected: "(-2.5, 11.5)" },
        { call: "whisker_limits([10, 10, 10, 10])", expected: "(10.0, 10.0)" },
      ],
    },
    {
      id: "corr_heatmap",
      title: "corr_heatmap",
      level: "Medium",
      prompt: "Write `corr_heatmap(df)` drawing `sns.heatmap` of the numeric correlation matrix with `annot=True`, `fmt=\".2f\"`, `cmap=\"vlag\"`, `center=0`. Return the `ax`.",
      hint: "`corr = df.select_dtypes(\"number\").corr()`",
      starter: `import matplotlib.pyplot as plt\nimport pandas as pd\nimport seaborn as sns\n\ndef corr_heatmap(df):\n    pass`,
      solution: `import matplotlib.pyplot as plt\nimport pandas as pd\nimport seaborn as sns\n\ndef corr_heatmap(df):\n    corr = df.select_dtypes("number").corr()\n    fig, ax = plt.subplots()\n    sns.heatmap(corr, annot=True, fmt=".2f", cmap="vlag", center=0, ax=ax)\n    return ax`,
      tests: [
        { call: "sorted(t.get_text() for t in corr_heatmap(pd.DataFrame({'a': [1, 2, 3], 'b': [2, 4, 6], 'c': ['x', 'y', 'z']})).texts)", expected: "['1.00', '1.00', '1.00', '1.00']", label: "2×2 numeric matrix, annotated with 2 decimals (string column ignored)" },
      ],
    },
    {
      id: "target_corr",
      title: "target_corr",
      level: "Interview",
      prompt: "Write `target_corr(df, target)` returning a dict `{feature: corr}` of each **numeric** feature's correlation with `target` (excluding the target itself), rounded to 2 decimals, sorted from most negative to most positive.",
      hint: "`s = df.select_dtypes(\"number\").corr()[target].drop(target).sort_values()`; build the dict with `round(float(v), 2)`.",
      starter: `import pandas as pd\n\ndef target_corr(df, target):\n    pass`,
      solution: `import pandas as pd\n\ndef target_corr(df, target):\n    s = df.select_dtypes("number").corr()[target].drop(target).sort_values()\n    return {k: round(float(v), 2) for k, v in s.items()}`,
      tests: [
        { call: "target_corr(pd.DataFrame({'a': [1, 2, 3, 4], 'b': [4, 3, 2, 1], 'name': list('wxyz'), 'y': [0, 0, 1, 1]}), 'y')", expected: "{'b': -0.89, 'a': 0.89}" },
        { call: "list(target_corr(pd.DataFrame({'p': [1, 2, 3], 'q': [1, 3, 2], 'y': [1, 2, 3]}), 'y'))", expected: "['q', 'p']" },
      ],
    },
  ],

  flashcards: [
    { q: "When do you choose a box plot over a histogram?", a: "To compare medians and spread across many groups. Use a histogram (or violin) to see one feature's full shape." },
    { q: "What do the box, median line and whiskers mean?", a: "Box = IQR (25th–75th percentile), line = median, whiskers = last points within 1.5 × IQR of the box (not min/max)." },
    { q: "Why `center=0` on a correlation heatmap?", a: "So the neutral colour means no linear correlation and positive/negative read as two clear hues." },
    { q: "What does `common_norm=False` change?", a: "Each hue group is normalized separately, so a rare class stays visible and shapes compare fairly." },
    { q: "Two features correlate at 0.97. What next?", a: "They're largely redundant for a linear model; check how each relates to the target and consider keeping one or combining them — correlation isn't causation." },
    { q: "Why is pairplot a bad final figure?", a: "It's a dense exploration grid; pick the one pair that matters and redraw it with a clear title." },
  ],

  cheatsheet: `import matplotlib.pyplot as plt, pandas as pd, seaborn as sns

df = pd.read_csv("data/customers.csv").drop_duplicates("customer_id")
fig, axes = plt.subplots(1, 3, figsize=(14, 4))
sns.histplot(data=df, x="tenure_months", hue="churned", stat="density", common_norm=False, ax=axes[0])
sns.boxplot(data=df, x="churned", y="support_tickets", ax=axes[1])
sns.heatmap(df.select_dtypes("number").corr(), annot=True, fmt=".2f", cmap="vlag", center=0, ax=axes[2])
fig.tight_layout()`,

  resources: [
    { group: "Official docs", label: "Seaborn tutorial", href: "https://seaborn.pydata.org/tutorial.html" },
    { group: "Official docs", label: "seaborn.histplot", href: "https://seaborn.pydata.org/generated/seaborn.histplot.html" },
    { group: "Official docs", label: "seaborn.heatmap", href: "https://seaborn.pydata.org/generated/seaborn.heatmap.html" },
  ],
};

export default lesson;
