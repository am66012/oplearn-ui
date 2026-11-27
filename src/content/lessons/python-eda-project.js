import { Binoculars, ChartBar, ClipboardText, Lightbulb, MagnifyingGlass, Question, TreeStructure } from "@phosphor-icons/react";

/**
 * Lesson: Mini EDA project — a guided exploratory analysis of the churn dataset
 * Source checklist: AMJ/docs/01-python-for-ml.md → "Mini EDA Project — P0"
 * Ties together NumPy, pandas and plotting; ends with written insights (the deliverable interviewers ask about).
 */
const LOAD = `import pandas as pd\n\ndf = pd.read_csv("data/customers.csv")\n`;

const lesson = {
  id: "eda-project",
  phaseId: "python-for-ml",
  title: "Mini EDA Project",
  subtitle: "a guided exploratory analysis of customer churn",
  minutes: 50,
  source: "AMJ/docs/01-python-for-ml.md",
  why: ["the Phase 1 milestone", "a portfolio notebook", "“walk me through your EDA” questions", "the step before Project 1 (tabular ML)"],
  outcomes: [
    "Run a structured EDA: shape, types, missing values, distributions, relationships",
    "Find and fix data-quality problems before modeling",
    "Compare the target across segments",
    "Write clear, evidence-backed insights",
  ],

  sections: [
    {
      id: "brief",
      title: "The brief",
      kicker: "What question are we answering?",
      icon: ClipboardText,
      blocks: [
        { type: "p", text: "A subscription company wants to know **which customers churn, and why**, before building a churn model. Your job: explore `data/customers.csv`, clean it, and report three insights. Every step below is runnable — edit freely." },
        { type: "list", items: ["Step 1 — first look: shape, columns, types", "Step 2 — data quality: missing values, duplicates, messy text", "Step 3 — the target: how imbalanced is churn?", "Step 4 — distributions of key features", "Step 5 — churn by segment", "Step 6 — correlations", "Step 7 — write insights"] },
        { type: "callout", tone: "tip", text: "For the real milestone, repeat this on a Kaggle dataset (Titanic or House Prices) in Jupyter — the steps are identical." },
      ],
    },
    {
      id: "first-look",
      title: "1 · First look",
      kicker: "Shape, columns, types",
      icon: Binoculars,
      blocks: [
        { type: "code", code: `${LOAD}\nprint(df.shape)\nprint(df.head())\ndf.info()` },
        { type: "callout", tone: "info", text: "Notice `signup_date` is a string (`object`) and `age` / `satisfaction` are floats even though they look like whole numbers — that's pandas' way of making room for missing values (NaN is a float)." },
      ],
    },
    {
      id: "quality",
      title: "2 · Data quality",
      kicker: "Clean before you conclude",
      icon: MagnifyingGlass,
      blocks: [
        { type: "code", code: `${LOAD}\nprint("missing values:\\n", df.isna().sum()[lambda s: s > 0])\nprint("duplicate rows:", df.duplicated().sum())\nprint("city values:", sorted(df["city"].unique()))` },
        { type: "code", code: `${LOAD}\nclean = df.drop_duplicates().copy()\nclean["city"] = clean["city"].str.strip().str.title()\nclean["signup_date"] = pd.to_datetime(clean["signup_date"])\nclean["age_missing"] = clean["age"].isna()            # keep the signal before filling\nprint(clean.shape, sorted(clean["city"].unique()))\nprint(clean.dtypes["signup_date"])` },
        { type: "callout", tone: "warn", text: "Don't fill missing values here with whole-dataset statistics if this data will feed a model — do imputation inside the sklearn Pipeline so it's learned from training data only." },
      ],
    },
    {
      id: "target",
      title: "3 · The target",
      kicker: "How imbalanced is churn?",
      icon: Question,
      blocks: [
        { type: "code", code: `${LOAD}\nimport matplotlib.pyplot as plt\n\nclean = df.drop_duplicates()\nrate = clean["churned"].mean()\nprint(f"churn rate: {rate:.1%}  →  an always-'stays' model gets {1 - rate:.1%} accuracy")\n\nfig, ax = plt.subplots(figsize=(4.5, 3))\ncounts = clean["churned"].value_counts().sort_index()\nbars = ax.bar(["stayed", "churned"], counts.values)\nax.bar_label(bars)\nax.set_title("Target balance")\nplt.show()` },
      ],
    },
    {
      id: "distributions",
      title: "4 · Distributions",
      kicker: "What do the features look like?",
      icon: ChartBar,
      blocks: [
        { type: "code", code: `${LOAD}\nimport matplotlib.pyplot as plt\n\nclean = df.drop_duplicates()\ncols = ["tenure_months", "support_tickets", "age", "satisfaction"]\nprint(clean[cols].describe().round(1))\n\nfig, axes = plt.subplots(1, 4, figsize=(13, 3))\nfor ax, col in zip(axes, cols):\n    ax.hist(clean[col].dropna(), bins=15, edgecolor="white")\n    ax.set_title(col)\nfig.tight_layout()\nplt.show()` },
      ],
    },
    {
      id: "segments",
      title: "5 · Churn by segment",
      kicker: "Where is churn concentrated?",
      icon: TreeStructure,
      blocks: [
        { type: "code", code: `${LOAD}\nclean = df.drop_duplicates().copy()\nclean["city"] = clean["city"].str.strip().str.title()\n\nprint(clean.groupby("plan")["churned"].agg(["mean", "count"]).round(3).sort_values("mean", ascending=False))\n\nclean["tickets"] = pd.cut(clean["support_tickets"], [-1, 0, 2, 4, 100], labels=["0", "1-2", "3-4", "5+"])\nprint(clean.groupby("tickets", observed=True)["churned"].agg(["mean", "count"]).round(3))\n\nclean["tenure"] = pd.cut(clean["tenure_months"], [0, 6, 12, 24, 100], labels=["0-6", "7-12", "13-24", "25+"])\nprint(clean.groupby("tenure", observed=True)["churned"].mean().round(3))` },
        { type: "code", code: `${LOAD}\nimport matplotlib.pyplot as plt\n\nclean = df.drop_duplicates()\nby_sat = clean.groupby("satisfaction")["churned"].mean()\nfig, ax = plt.subplots(figsize=(5.5, 3))\nax.plot(by_sat.index, by_sat.values, marker="o")\nax.set(title="Churn rate by satisfaction score", xlabel="satisfaction (1–5)", ylabel="churn rate")\nax.set_ylim(0, 1)\nplt.show()` },
      ],
    },
    {
      id: "correlations",
      title: "6 · Correlations",
      kicker: "Which numbers move with churn?",
      icon: TreeStructure,
      blocks: [
        { type: "code", code: `${LOAD}\nclean = df.drop_duplicates()\nnum = clean[["monthly_fee", "tenure_months", "age", "support_tickets", "satisfaction", "churned"]]\nprint(num.corr()["churned"].drop("churned").sort_values().round(3))` },
        { type: "callout", tone: "tip", text: "Correlation with a 0/1 target is a quick screen, not proof. Confirm what you see with the segment tables and plots above." },
      ],
    },
    {
      id: "insights",
      title: "7 · Write your insights",
      kicker: "The deliverable",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "Run the steps above, then write **three insights**. A strong insight states a finding, the evidence (a number), and what it means for the business or the model. For example:" },
        { type: "callout", tone: "interview", title: "Template", items: ["**Finding:** customers with 5+ support tickets churn far more than those with none.", "**Evidence:** quote the churn rates from the ticket-bucket table in step 5.", "**So what:** ticket count is a strong candidate feature, and support quality may be a lever to reduce churn."] },
        { type: "code", title: "my_insights.py", code: `insights = [\n    "Finding: ... | Evidence: ... | So what: ...",\n    "Finding: ... | Evidence: ... | So what: ...",\n    "Finding: ... | Evidence: ... | So what: ...",\n]\nfor i, text in enumerate(insights, 1):\n    print(f"{i}. {text}")` },
        { type: "callout", tone: "tip", text: "Next step: take this cleaned data into **Project 1 (tabular ML)** — the sklearn pipeline from the previous lesson is your starting baseline." },
      ],
    },
  ],

  exercises: [
    {
      id: "eda_clean",
      title: "clean",
      level: "Easy",
      prompt: "Write `clean(df)` that drops duplicate rows, tidies `city` (strip + Title Case), parses `signup_date` to datetime, and resets the index.",
      hint: "`drop_duplicates()`, `.str.strip().str.title()`, `pd.to_datetime(...)`, `reset_index(drop=True)`.",
      starter: `import pandas as pd\n\ndef clean(df):\n    pass`,
      solution: `import pandas as pd\n\ndef clean(df):\n    out = df.drop_duplicates().copy()\n    out["city"] = out["city"].str.strip().str.title()\n    out["signup_date"] = pd.to_datetime(out["signup_date"])\n    return out.reset_index(drop=True)`,
      tests: [
        { call: "clean(pd.read_csv('data/customers.csv')).shape", expected: "(400, 10)" },
        { call: "sorted(clean(pd.read_csv('data/customers.csv'))['city'].unique())", expected: "['Bengaluru', 'Chennai', 'Delhi', 'Hyderabad', 'Mumbai', 'Pune']" },
        { call: "str(clean(pd.read_csv('data/customers.csv'))['signup_date'].dtype)", expected: "'datetime64[ns]'" },
      ],
    },
    {
      id: "churn_rate_by",
      title: "churn_rate_by",
      level: "Medium",
      prompt: "Write `churn_rate_by(df, column)` returning a dict `{value: churn_rate}` (rounded to 3 decimals), sorted from highest to lowest churn rate.",
      hint: "`df.groupby(column)[\"churned\"].mean().sort_values(ascending=False).round(3)` — dicts keep insertion order.",
      starter: `import pandas as pd\n\ndef churn_rate_by(df, column):\n    pass`,
      solution: `import pandas as pd\n\ndef churn_rate_by(df, column):\n    rates = df.groupby(column)["churned"].mean().sort_values(ascending=False).round(3)\n    return {k: float(v) for k, v in rates.items()}`,
      tests: [
        { call: "churn_rate_by(pd.DataFrame({'plan': ['a', 'a', 'b', 'b', 'c'], 'churned': [0, 0, 1, 0, 1]}), 'plan')", expected: "{'c': 1.0, 'b': 0.5, 'a': 0.0}" },
        { call: "list(churn_rate_by(pd.DataFrame({'p': ['x', 'y'], 'churned': [0, 1]}), 'p'))", expected: "['y', 'x']", label: "ordered highest first" },
      ],
    },
    {
      id: "ticket_buckets",
      title: "ticket_bucket_churn",
      level: "Interview",
      prompt: "Write `ticket_bucket_churn(df)` that buckets `support_tickets` into `\"0\"`, `\"1-2\"`, `\"3-4\"`, `\"5+\"` and returns `{bucket: churn_rate}` (3 decimals) in that bucket order, skipping empty buckets.",
      hint: "`pd.cut(df[\"support_tickets\"], [-1, 0, 2, 4, float(\"inf\")], labels=[...])`, then groupby with `observed=True`.",
      starter: `import pandas as pd\n\ndef ticket_bucket_churn(df):\n    pass`,
      solution: `import pandas as pd\n\ndef ticket_bucket_churn(df):\n    buckets = pd.cut(df["support_tickets"], [-1, 0, 2, 4, float("inf")], labels=["0", "1-2", "3-4", "5+"])\n    rates = df.groupby(buckets, observed=True)["churned"].mean().round(3)\n    return {str(k): float(v) for k, v in rates.items()}`,
      tests: [
        {
          call: "ticket_bucket_churn(pd.DataFrame({'support_tickets': [0, 0, 1, 2, 3, 7], 'churned': [0, 0, 0, 1, 1, 1]}))",
          expected: "{'0': 0.0, '1-2': 0.5, '3-4': 1.0, '5+': 1.0}",
        },
        {
          call: "(lambda r: r['5+'] > r['0'])(ticket_bucket_churn(pd.read_csv('data/customers.csv').drop_duplicates()))",
          expected: "True",
          label: "on the real data, heavy ticket filers churn more",
        },
      ],
    },
  ],

  flashcards: [
    { q: "Walk me through your EDA process.", a: "Shape and types → data quality (missing, duplicates, inconsistent values) → target distribution → feature distributions → target by segment → correlations → written insights and next steps." },
    { q: "Why look at the target distribution first?", a: "It tells you if classes are imbalanced, which decides your metrics, your baseline, and whether to stratify splits." },
    { q: "What makes a good EDA insight?", a: "A finding, a number backing it, and the implication for the business or the model." },
    { q: "Should you impute missing values during EDA?", a: "Explore and flag them, but do the actual imputation for modeling inside a Pipeline so it's fit on training data only." },
  ],

  cheatsheet: `import pandas as pd

df = pd.read_csv("data/customers.csv")
print(df.shape); df.info()
print(df.isna().sum(), df.duplicated().sum())
clean = df.drop_duplicates().copy()
clean["city"] = clean["city"].str.strip().str.title()
print(clean["churned"].mean())
print(clean.groupby("plan")["churned"].mean().round(3))
print(clean.select_dtypes("number").corr()["churned"].round(2))`,

  resources: [
    { group: "Datasets", label: "Kaggle — Titanic", href: "https://www.kaggle.com/c/titanic" },
    { group: "Datasets", label: "Kaggle — House Prices", href: "https://www.kaggle.com/c/house-prices-advanced-regression-techniques" },
    { group: "Tutorials", label: "pandas — Getting started tutorials", href: "https://pandas.pydata.org/docs/getting_started/intro_tutorials/index.html" },
  ],
};

export default lesson;
