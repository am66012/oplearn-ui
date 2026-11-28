import { ChartBar, CheckSquare, Database, DownloadSimple, ListChecks, NotePencil } from "@phosphor-icons/react";

/**
 * Milestone guide: Mini EDA project — P0 (no graded exercises; dataset choice, setup, checklist, insight writing, rubric)
 * Source: AMJ/docs/01-python-for-ml.md → "Practice Milestones · Mini EDA Project — P0", AMJ/notebooks/eda_starter.py
 * Runnable demos use the course dataset (data/customers.csv) as a stand-in for your Kaggle file.
 */
const LOAD = `import pandas as pd\n\ndf = pd.read_csv("data/customers.csv")       # stand-in for your Kaggle CSV\n`;

const lesson = {
  id: "milestone-eda",
  phaseId: "python-for-ml",
  title: "Milestone: Mini EDA Project",
  subtitle: "Your own Kaggle dataset, a complete EDA notebook and three insights",
  minutes: 25,
  source: "AMJ/notebooks/eda_starter.py",
  why: ["the first portfolio piece", "every take-home assignment", "the start of Project 1 (tabular ML)", "talking about data in interviews"],
  outcomes: [
    "Download a Kaggle tabular dataset and set up a clean project folder",
    "Complete an EDA notebook: shape, dtypes, missing values, distributions, correlations",
    "Write **three insights** that are specific, evidenced and useful",
  ],

  sections: [
    {
      id: "dataset",
      title: "Pick a dataset",
      kicker: "Small, tabular, with a clear target",
      icon: Database,
      blocks: [
        {
          type: "table",
          head: ["Dataset", "Target", "Task", "Why it's good"],
          rows: [
            ["[Titanic](https://www.kaggle.com/competitions/titanic)", "`Survived`", "classification", "classic, small, missing values and categoricals to handle"],
            ["[House Prices](https://www.kaggle.com/competitions/house-prices-advanced-regression-techniques)", "`SalePrice`", "regression", "many features, skewed target — practice log transforms"],
            ["[Telco Customer Churn](https://www.kaggle.com/datasets/blastchar/telco-customer-churn)", "`Churn`", "classification", "business framing, imbalanced target, leads straight into Project 1"],
          ],
        },
        { type: "callout", tone: "tip", text: "Pick the one closest to the job you want. If unsure, **Telco Churn** — the interactive *Mini EDA project (churn)* lesson in this phase walks through the same steps on similar data." },
      ],
    },
    {
      id: "setup",
      title: "Set up",
      kicker: "Folders and the starter notebook",
      icon: DownloadSimple,
      blocks: [
        { type: "list", ordered: true, items: ["Download the CSV from Kaggle (sign in → *Data* tab → *Download*), or use the Kaggle CLI: `kaggle datasets download -d blastchar/telco-customer-churn`.", "Save it as `AMJ/data/raw/<dataset>.csv`. Never edit raw files — write cleaned versions to `data/processed/`.", "Copy `AMJ/notebooks/02-eda-starter.ipynb` (or run `eda_starter.py`) and set `DATA_PATH` and `TARGET_COL`.", "Activate your virtual env and start `jupyter lab`."] },
      ],
    },
    {
      id: "checklist",
      title: "The EDA checklist",
      kicker: "Run these in order",
      icon: ListChecks,
      blocks: [
        { type: "p", text: "Each step below runs here on the course dataset so you can see the expected output — run the same code on your Kaggle file." },
        { type: "code", code: `${LOAD}print("shape:", df.shape)\nprint("duplicate ids:", df["customer_id"].duplicated().sum())\nprint(df.dtypes)` },
        { type: "code", code: `${LOAD}missing = df.isna().mean().mul(100).round(1)\nprint(missing[missing > 0].sort_values(ascending=False).astype(str) + "% missing")\nprint(df.describe().round(1).T[["mean", "50%", "min", "max"]])` },
        { type: "code", code: `${LOAD}import matplotlib.pyplot as plt\n\nfig, axes = plt.subplots(1, 3, figsize=(12, 3.5))\ndf["churned"].value_counts().sort_index().plot.bar(ax=axes[0], rot=0, title="Target balance")\ndf["tenure_months"].plot.hist(bins=20, ax=axes[1], title="tenure_months")\ndf.groupby("plan")["churned"].mean().sort_values().plot.barh(ax=axes[2], title="Churn rate by plan")\nfig.tight_layout()` },
        { type: "code", code: `${LOAD}print(df.select_dtypes("number").corr()["churned"].drop("churned").sort_values().round(2))` },
        {
          type: "table",
          head: ["Step", "Question it answers"],
          rows: [["Shape, dtypes, duplicates", "What is one row? Are types right (dates parsed, numbers not strings)?"], ["Missing values", "Which columns have gaps, how many, and is missingness itself informative?"], ["Target balance", "Is the target imbalanced? Which metric will matter later?"], ["Distributions", "Skew, outliers, sentinel values (0, -1, 999)?"], ["Feature vs target", "Which features differ most between classes / correlate with the target?"], ["Correlations", "Which features are redundant with each other?"]],
        },
      ],
    },
    {
      id: "insights",
      title: "Write three insights",
      kicker: "Specific, evidenced, useful",
      icon: NotePencil,
      blocks: [
        { type: "p", text: "An insight is a **claim + the evidence + why it matters**. One to three sentences each, with a number and a chart behind it." },
        {
          type: "compare",
          title: "Weak vs strong insight",
          bad: { label: "Weak — vague, no number, no consequence", code: `insight = "Tenure is important for churn."\nprint(insight)` },
          good: { label: "Strong — claim, evidence, implication", code: `${LOAD}d = df.drop_duplicates("customer_id")\nnew = d.loc[d["tenure_months"] < 6, "churned"].mean()\nold = d.loc[d["tenure_months"] >= 24, "churned"].mean()\nprint(f"Customers in their first 6 months churn at {new:.0%}, vs {old:.0%} after 2 years — "\n      f"onboarding is where retention efforts pay off most.")` },
        },
        { type: "list", items: ["**Template:** *“[Group] [does X] at [number] vs [number] for [comparison group] — [so what].”*", "Mention data limits: missing values, small groups, correlation ≠ causation.", "Put the insights at the **top** of the notebook / README, not buried at the end."] },
      ],
    },
    {
      id: "deliverable",
      title: "Deliverable and rubric",
      kicker: "What “done” looks like",
      icon: ChartBar,
      blocks: [
        {
          type: "table",
          head: ["Criterion", "Good enough", "Great"],
          rows: [
            ["Structure", "notebook runs top to bottom", "sections with headings; a short README with the 3 insights"],
            ["Data checks", "shape, dtypes, missing values", "plus duplicates, sentinel values, and a note on what one row means"],
            ["Charts", "labelled axes and titles", "titles state the finding; consistent style; saved to `reports/`"],
            ["Insights", "three statements", "each with a number, a chart and a consequence"],
            ["Next steps", "—", "a list of features to engineer and a baseline model to try"],
          ],
        },
        { type: "callout", tone: "info", text: "Push it to GitHub as `projects/00-eda-<dataset>/` with the notebook, `reports/*.png` and a README. It becomes the starting point of Project 1 (tabular ML)." },
      ],
    },
    {
      id: "done",
      title: "Done when",
      kicker: "Your checklist",
      icon: CheckSquare,
      blocks: [
        { type: "list", items: ["Dataset downloaded into `data/raw/` and loaded in a notebook.", "Shape, dtypes, missing values, distributions and correlations all covered.", "At least one chart of the target and one feature-vs-target chart.", "Three written insights with numbers.", "Notebook runs top to bottom and is pushed to GitHub with a README."] },
      ],
    },
  ],

  exercises: [],

  flashcards: [
    { q: "What are the first things you check in a new dataset?", a: "Shape and what one row is, dtypes, duplicates, missing values, target balance, and the date range if there is one." },
    { q: "What makes an EDA insight strong?", a: "A specific claim, a number as evidence (ideally with a chart), and why it matters for the business or the model." },
    { q: "Why look at the target's balance early?", a: "It decides the metrics (accuracy vs precision/recall), whether to stratify splits, and what a baseline scores." },
    { q: "Why never edit the raw data file?", a: "So the analysis is reproducible; cleaned data is written separately (e.g. data/processed/)." },
    { q: "Name three insights you'd look for in a churn dataset.", a: "Churn by tenure band, by contract/plan, and by support usage — each as a rate vs a comparison group." },
  ],

  cheatsheet: `import pandas as pd, matplotlib.pyplot as plt

df = pd.read_csv("data/customers.csv")            # your Kaggle CSV
print(df.shape); print(df.dtypes)
print(df.isna().mean().mul(100).round(1).loc[lambda s: s > 0])
print(df.describe().round(1).T)
print(df["churned"].value_counts(normalize=True).round(3))
print(df.select_dtypes("number").corr()["churned"].sort_values().round(2))
df.groupby("plan")["churned"].mean().plot.bar(title="Churn rate by plan", rot=0)`,

  resources: [
    { group: "Datasets", label: "Kaggle — Titanic", href: "https://www.kaggle.com/competitions/titanic" },
    { group: "Datasets", label: "Kaggle — Telco Customer Churn", href: "https://www.kaggle.com/datasets/blastchar/telco-customer-churn" },
    { group: "Tools", label: "Kaggle API (CLI) docs", href: "https://github.com/Kaggle/kaggle-api" },
  ],
};

export default lesson;
