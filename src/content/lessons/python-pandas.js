import { Lightbulb, Broom, Crosshair, Eye, FilePlus, Funnel, Question, Rows, Table, Warning } from "@phosphor-icons/react";

/**
 * Lesson: Pandas basics — Series/DataFrame, inspection, loc/iloc, filtering, new columns, missing values, IO
 * Source checklist: AMJ/docs/01-python-for-ml.md → "Pandas — P0"
 * Dataset: public/data/customers.csv (synthetic), available in Python as data/customers.csv
 */
const LOAD = `import pandas as pd\n\ndf = pd.read_csv("data/customers.csv")\n`;

const lesson = {
  id: "pandas",
  phaseId: "python-for-ml",
  title: "Pandas Basics",
  subtitle: "DataFrames, loc vs iloc, filtering, and missing values",
  minutes: 45,
  source: "AMJ/docs/01-python-for-ml.md",
  why: ["loading and cleaning tabular data", "feature engineering", "every Kaggle notebook", "the step before any model"],
  outcomes: [
    "Create and inspect DataFrames (`head`, `info`, `describe`)",
    "Select with `loc` / `iloc` and filter with boolean masks",
    "Add columns with vectorized expressions",
    "Find and handle missing values — without leaking test data",
  ],

  sections: [
    {
      id: "big-picture",
      title: "What pandas is and where it fits",
      kicker: "Spreadsheets in code",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "**pandas** is the library for tabular data. Its **DataFrame** is a table of named columns — each one a NumPy array — with an **index** labelling the rows. It reads CSV, Excel, SQL and Parquet, cleans messy values, and reshapes data into the matrix a model needs." },
        { type: "p", text: "In real ML projects most of the time goes into data, not models. pandas is where that time is spent: loading, inspecting, cleaning, joining and engineering features, before handing a clean numeric matrix to scikit-learn or PyTorch." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["1 · EDA project", "load, inspect, find missing values and outliers"], ["4 · SQL", "pandas equivalents of SELECT, WHERE, GROUP BY and JOIN"], ["5 · Classical ML", "feature engineering; train/test DataFrames go straight into pipelines"], ["9 · MLOps", "batch scoring jobs and data validation checks"], ["Interviews", "pandas coding rounds and take-home assignments"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["A DataFrame is a **dict of columns** sharing one index.", "Columns: `df[\"col\"]` / `df[[...]]`. Rows: `loc` (labels) or `iloc` (positions).", "Filter with boolean masks joined by `&`, `|`, `~` — with parentheses.", "Create columns with vectorized expressions; avoid row-wise `apply`.", "Start every dataset with `df.info()` and `df.isna().sum()`."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["Fix types at load time: `pd.read_csv(..., parse_dates=[...], dtype={...})`.", "Assign with one `df.loc[mask, \"col\"] = value` to avoid chained-assignment surprises.", "`df[\"target\"].value_counts(normalize=True)` gives class balance in one line.", "Repeated strings → `category` dtype to save memory and speed up groupby.", "Method chaining (`df.query(...).assign(...).sort_values(...)`) keeps steps readable."] },
        { type: "callout", tone: "interview", text: "“How do you handle missing values?” → Measure them first, decide per column (drop, median/mode, missing indicator), and compute fill values on the training data only to avoid leakage." },
      ],
    },
    {
      id: "structures",
      title: "Series and DataFrame",
      kicker: "Labeled arrays",
      icon: Table,
      blocks: [
        { type: "p", text: "A **Series** is a labeled 1-D array; a **DataFrame** is a table of Series sharing one index. Columns are NumPy arrays under the hood, so the same vectorized thinking applies. (First run installs pandas in your browser — a few seconds, once.)" },
        { type: "code", code: `import pandas as pd\n\ns = pd.Series([0.91, 0.84, 0.77], index=["cnn", "rf", "logreg"], name="f1")\nprint(s)\nprint(s["rf"], s.max(), s.idxmax())\n\ndf = pd.DataFrame({\n    "model": ["cnn", "rf", "logreg"],\n    "f1": [0.91, 0.84, 0.77],\n    "train_minutes": [42, 3, 1],\n})\nprint(df)\nprint(df["f1"].mean())` },
      ],
    },
    {
      id: "inspect",
      title: "Inspecting data",
      kicker: "The first five lines of every EDA",
      icon: Eye,
      blocks: [
        { type: "p", text: "This lesson uses a practice dataset of 400 subscription customers, already available as `data/customers.csv`:" },
        { type: "code", code: `${LOAD}\nprint(df.shape)\nprint(df.head())\nprint(df.dtypes)` },
        { type: "code", code: `${LOAD}\ndf.info()                      # dtypes + non-null counts → spot missing values\nprint(df.describe().round(1))  # numeric summary\nprint(df["plan"].value_counts())\nprint(df["plan"].value_counts(normalize=True).round(3))` },
        { type: "callout", tone: "tip", text: "`info()` is the fastest way to see missing data: a column with fewer non-null values than rows has gaps." },
      ],
    },
    {
      id: "selection",
      title: "loc vs iloc",
      kicker: "By label vs by position",
      icon: Crosshair,
      blocks: [
        { type: "code", code: `${LOAD}\nprint(df["city"].head(3))                       # one column → Series\nprint(df[["customer_id", "plan"]].head(3))       # list of columns → DataFrame\n\nprint(df.loc[0, "plan"])                        # row label 0, column "plan"\nprint(df.loc[0:2, ["customer_id", "plan"]])     # label slice: 2 IS included\nprint(df.iloc[0:2, 0:3])                        # position slice: 2 is NOT included\nprint(df.iloc[-1])                              # last row` },
        { type: "table", head: ["", "`loc`", "`iloc`"], rows: [["selects by", "**labels** (index values, column names)", "**integer positions**"], ["slice end", "**included**", "excluded (like Python)"], ["with a mask", "`df.loc[mask, \"col\"]`", "needs `.values` / positions"]] },
        {
          type: "predict",
          id: "loc-iloc",
          code: `import pandas as pd\ndf = pd.DataFrame({"x": [10, 20, 30, 40]})\nprint(len(df.loc[0:2]), len(df.iloc[0:2]))`,
          options: ["2 2", "3 2", "2 3", "3 3"],
          answer: 1,
          explain: "`loc` slices by label and **includes** the end label (0, 1, 2 → 3 rows); `iloc` slices by position and excludes it (0, 1 → 2 rows).",
        },
      ],
    },
    {
      id: "filtering",
      title: "Filtering rows",
      kicker: "Boolean masks, isin, query",
      icon: Funnel,
      blocks: [
        { type: "code", code: `${LOAD}\npro = df[df["plan"] == "pro"]\nprint(len(pro))\n\nrisky = df[(df["support_tickets"] >= 4) & (df["satisfaction"] <= 2)]\nprint(risky[["customer_id", "support_tickets", "satisfaction", "churned"]].head())\n\nprint(df[df["city"].isin(["Pune", "Mumbai"])].shape)\nprint(df.query("monthly_fee > 900 and tenure_months < 6").shape)\n\nprint(df.loc[df["churned"] == 1, "monthly_fee"].mean().round(1))   # mask + column in one step` },
        { type: "callout", tone: "warn", text: "Use `&`, `|`, `~` with parentheses around each condition — exactly like NumPy masks." },
      ],
    },
    {
      id: "columns",
      title: "Adding columns",
      kicker: "Vectorized, not row by row",
      icon: FilePlus,
      blocks: [
        {
          type: "compare",
          title: "Annual revenue per customer",
          bad: { label: "apply row by row — slow", code: `${LOAD}\ndf["annual"] = df.apply(lambda row: row["monthly_fee"] * 12, axis=1)\nprint(df[["monthly_fee", "annual"]].head(3))` },
          good: { label: "Vectorized — fast and clear", code: `${LOAD}\ndf["annual"] = df["monthly_fee"] * 12\nprint(df[["monthly_fee", "annual"]].head(3))` },
        },
        { type: "code", code: `${LOAD}\nimport numpy as np\n\ndf["is_long_term"] = df["tenure_months"] >= 12\ndf["fee_band"] = np.where(df["monthly_fee"] >= 999, "high", "low")\ndf["ticket_bucket"] = pd.cut(df["support_tickets"], bins=[-1, 0, 2, 100], labels=["none", "few", "many"])\ndf["signup_date"] = pd.to_datetime(df["signup_date"])\ndf["signup_year"] = df["signup_date"].dt.year\nprint(df[["is_long_term", "fee_band", "ticket_bucket", "signup_year"]].head())\nprint(df.sort_values("monthly_fee", ascending=False)[["customer_id", "monthly_fee"]].head(3))` },
      ],
    },
    {
      id: "missing",
      title: "Missing values",
      kicker: "isna, fillna, dropna",
      icon: Question,
      blocks: [
        { type: "code", code: `${LOAD}\nprint(df.isna().sum())\nprint((df.isna().mean() * 100).round(1).loc[lambda s: s > 0])   # % missing, only where > 0\n\nprint(len(df.dropna()), "rows if we drop any row with a gap")\nfilled = df.fillna({"age": df["age"].median(), "satisfaction": df["satisfaction"].median()})\nprint(filled.isna().sum().sum(), "missing after filling")` },
        { type: "table", head: ["Strategy", "When"], rows: [["drop rows (`dropna`)", "very few rows affected, data missing at random"], ["median / mean", "numeric, skewed → prefer median"], ["most frequent / “unknown”", "categorical"], ["add an `is_missing` flag", "when missingness itself may carry signal"], ["model-based imputation", "lots of missing data, worth the complexity"]] },
        { type: "callout", tone: "interview", text: "“Compute fill values (medians, means) on the **training set only**, then apply them to validation/test — otherwise information leaks from test into training. A sklearn `SimpleImputer` inside a Pipeline does this for you.”" },
      ],
    },
    {
      id: "cleaning",
      title: "Duplicates and messy text",
      kicker: "Real data is untidy",
      icon: Broom,
      blocks: [
        { type: "code", code: `${LOAD}\nprint(df.duplicated().sum(), "duplicate rows")\nprint(sorted(df["city"].unique()))          # spot the untidy values\n\nclean = df.drop_duplicates().copy()\nclean["city"] = clean["city"].str.strip().str.title()\nprint(clean.shape, sorted(clean["city"].unique()))` },
      ],
    },
    {
      id: "io",
      title: "Reading and writing",
      kicker: "CSV and Parquet",
      icon: Rows,
      blocks: [
        { type: "code", code: `${LOAD}\nsmall = df.head(5)\nsmall.to_csv("small.csv", index=False)      # index=False: don't write the 0..n index column\nprint(open("small.csv").read())\nprint(pd.read_csv("small.csv", parse_dates=["signup_date"]).dtypes["signup_date"])` },
        { type: "callout", tone: "info", text: "**Parquet** (`df.to_parquet`, `pd.read_parquet`) is the usual format for larger data: columnar, compressed, and it keeps dtypes. It needs the `pyarrow` package." },
      ],
    },
    {
      id: "pitfalls",
      title: "Common pitfalls",
      kicker: "Spot the bug",
      icon: Warning,
      blocks: [
        {
          type: "compare",
          title: "Chained assignment",
          bad: { label: "May not change df (and warns)", code: `import pandas as pd\n\ndf = pd.DataFrame({"plan": ["basic", "pro"], "fee": [499, 999]})\ndf[df["plan"] == "pro"]["fee"] = 0      # assigns into a temporary copy\nprint(df)` },
          good: { label: "One .loc call", code: `import pandas as pd\n\ndf = pd.DataFrame({"plan": ["basic", "pro"], "fee": [499, 999]})\ndf.loc[df["plan"] == "pro", "fee"] = 0\nprint(df)` },
        },
        { type: "callout", tone: "warn", title: "Also watch out for", items: ["`loc` slices include the end label; `iloc` slices don't.", "`and` / `or` instead of `&` / `|` in masks.", "Row-wise `apply` where a vectorized expression would do.", "Filling missing values using statistics from the whole dataset (leakage).", "Forgetting `index=False` in `to_csv` → an extra unnamed column on reload."] },
      ],
    },
  ],

  exercises: [
    {
      id: "high_value",
      title: "high_value",
      level: "Easy",
      prompt: "Write `high_value(df, threshold)` returning the rows whose `monthly_fee` is **at least** `threshold`.",
      hint: "`df[df[\"monthly_fee\"] >= threshold]`",
      starter: `import pandas as pd\n\ndef high_value(df, threshold):\n    pass`,
      solution: `import pandas as pd\n\ndef high_value(df, threshold):\n    return df[df["monthly_fee"] >= threshold]`,
      tests: [
        { call: "high_value(pd.DataFrame({'id': ['a', 'b', 'c'], 'monthly_fee': [499, 999, 2499]}), 999)['id'].tolist()", expected: "['b', 'c']" },
        { call: "len(high_value(pd.DataFrame({'monthly_fee': [1, 2]}), 5))", expected: "0" },
      ],
    },
    {
      id: "missing_report",
      title: "missing_report",
      level: "Easy",
      prompt: "Write `missing_report(df)` returning a dict of `{column: missing_count}` for columns that have **at least one** missing value.",
      hint: "`counts = df.isna().sum()` then keep `counts[counts > 0]` and `.to_dict()`.",
      starter: `import pandas as pd\n\ndef missing_report(df):\n    pass`,
      solution: `import pandas as pd\n\ndef missing_report(df):\n    counts = df.isna().sum()\n    return {col: int(n) for col, n in counts[counts > 0].items()}`,
      tests: [
        { call: "missing_report(pd.DataFrame({'a': [1, None, 3], 'b': [1, 2, 3], 'c': [None, None, 'x']}))", expected: "{'a': 1, 'c': 2}" },
        { call: "missing_report(pd.DataFrame({'a': [1]}))", expected: "{}" },
      ],
    },
    {
      id: "pro_fees",
      title: "pro_fees",
      level: "Easy",
      prompt: "Write `pro_fees(df)` returning only the `customer_id` and `monthly_fee` columns for rows where `plan == \"pro\"`, using `.loc`.",
      hint: "`df.loc[mask, [\"customer_id\", \"monthly_fee\"]]`",
      starter: `import pandas as pd\n\ndef pro_fees(df):\n    pass`,
      solution: `import pandas as pd\n\ndef pro_fees(df):\n    return df.loc[df["plan"] == "pro", ["customer_id", "monthly_fee"]]`,
      tests: [
        { call: "pro_fees(pd.DataFrame({'customer_id': ['a', 'b'], 'plan': ['pro', 'basic'], 'monthly_fee': [999, 499]})).to_dict('records')", expected: "[{'customer_id': 'a', 'monthly_fee': 999}]" },
      ],
    },
    {
      id: "fill_age",
      title: "fill_age_median",
      level: "Medium",
      prompt: "Write `fill_age_median(df)` returning a **copy** of `df` where missing `age` values are filled with the median age. Don't modify the input.",
      hint: "`out = df.copy()` then `out[\"age\"] = out[\"age\"].fillna(out[\"age\"].median())`.",
      starter: `import pandas as pd\n\ndef fill_age_median(df):\n    pass`,
      solution: `import pandas as pd\n\ndef fill_age_median(df):\n    out = df.copy()\n    out["age"] = out["age"].fillna(out["age"].median())\n    return out`,
      tests: [
        { call: "fill_age_median(pd.DataFrame({'age': [20.0, None, 40.0, 30.0]}))['age'].tolist()", expected: "[20.0, 30.0, 40.0, 30.0]" },
        { call: "(lambda d: (fill_age_median(d), int(d['age'].isna().sum()))[1])(pd.DataFrame({'age': [1.0, None]}))", expected: "1", label: "the input still has its missing value" },
      ],
    },
    {
      id: "add_features",
      title: "add_features",
      level: "Medium",
      prompt: "Write `add_features(df)` returning a copy with two new columns: `annual_fee` (`monthly_fee × 12`) and `is_long_term` (`tenure_months >= 12`). No loops or `apply`.",
      hint: "Two vectorized assignments on a copy.",
      starter: `import pandas as pd\n\ndef add_features(df):\n    pass`,
      solution: `import pandas as pd\n\ndef add_features(df):\n    out = df.copy()\n    out["annual_fee"] = out["monthly_fee"] * 12\n    out["is_long_term"] = out["tenure_months"] >= 12\n    return out`,
      tests: [
        { call: "add_features(pd.DataFrame({'monthly_fee': [100, 50], 'tenure_months': [3, 24]}))[['annual_fee', 'is_long_term']].to_dict('list')", expected: "{'annual_fee': [1200, 600], 'is_long_term': [False, True]}" },
      ],
    },
    {
      id: "clean_customers",
      title: "clean_customers",
      level: "Interview",
      prompt: "Write `clean_customers(df)` that removes exact duplicate rows, tidies `city` (strip spaces, Title Case), and resets the index to `0..n-1`.",
      hint: "`drop_duplicates()`, then `.str.strip().str.title()`, then `reset_index(drop=True)`.",
      starter: `import pandas as pd\n\ndef clean_customers(df):\n    pass`,
      solution: `import pandas as pd\n\ndef clean_customers(df):\n    out = df.drop_duplicates().copy()\n    out["city"] = out["city"].str.strip().str.title()\n    return out.reset_index(drop=True)`,
      tests: [
        { call: "clean_customers(pd.DataFrame({'id': [1, 1, 2], 'city': ['Pune', 'Pune', ' delhi ']})).to_dict('list')", expected: "{'id': [1, 2], 'city': ['Pune', 'Delhi']}" },
        { call: "clean_customers(pd.DataFrame({'id': [1, 1, 2], 'city': ['a', 'a', 'b']})).index.tolist()", expected: "[0, 1]" },
        { call: "(lambda: (lambda d: clean_customers(d).shape)(pd.read_csv('data/customers.csv')))()", expected: "(400, 10)", label: "the real dataset has 3 duplicates → 400 rows" },
      ],
    },
  ],

  flashcards: [
    { q: "`loc` vs `iloc`?", a: "`loc` selects by labels and includes the slice end; `iloc` selects by integer positions and excludes it." },
    { q: "How do you filter rows on two conditions?", a: "`df[(cond1) & (cond2)]` — `&`/`|`/`~` with parentheses, never `and`/`or`." },
    { q: "How would you handle missing values in an ML pipeline?", a: "Measure them first (`isna().sum()`), choose per column (drop, median, mode, flag), and compute fill values on training data only — e.g. `SimpleImputer` in a Pipeline." },
    { q: "Why avoid row-wise `apply`?", a: "It loops in Python per row; vectorized column expressions run in compiled code and are much faster." },
    { q: "What is chained assignment and why is it a problem?", a: "`df[mask][\"col\"] = x` may assign into a temporary copy, leaving `df` unchanged. Use one `df.loc[mask, \"col\"] = x`." },
    { q: "What does `df.info()` tell you?", a: "Row count, column dtypes, non-null counts (so missing values) and memory usage." },
  ],

  cheatsheet: `import pandas as pd

df = pd.read_csv("data/customers.csv")
print(df.shape); df.info()
print(df.describe().round(1))
print(df.loc[0:2, ["customer_id", "plan"]])        # labels, end included
print(df.iloc[0:2, 0:3])                           # positions, end excluded
pro = df[(df["plan"] == "pro") & (df["tenure_months"] > 12)]
df["annual"] = df["monthly_fee"] * 12              # vectorized column
print(df.isna().sum())
df["age"] = df["age"].fillna(df["age"].median())
print(len(pro), df["age"].isna().sum())`,

  resources: [
    { group: "Official docs", label: "10 minutes to pandas", href: "https://pandas.pydata.org/docs/user_guide/10min.html" },
    { group: "Official docs", label: "Indexing and selecting data", href: "https://pandas.pydata.org/docs/user_guide/indexing.html" },
    { group: "Official docs", label: "Working with missing data", href: "https://pandas.pydata.org/docs/user_guide/missing_data.html" },
  ],
};

export default lesson;
