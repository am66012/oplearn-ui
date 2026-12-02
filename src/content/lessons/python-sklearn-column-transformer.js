import { Lightbulb, Columns, Funnel, GitFork, ListMagnifyingGlass, TreeStructure, Warning } from "@phosphor-icons/react";

/**
 * Lesson: scikit-learn — ColumnTransformer: numeric and categorical branches, the full model, remainder,
 * feature names and coefficients, choosing columns by dtype, where leakage still hides
 * Source: AMJ/classnotes/sklearn-column-transformer.md · checklist AMJ/docs/01-python-for-ml.md → "Scikit-learn API Pattern — P0"
 */
const LOAD = `import pandas as pd\nfrom sklearn.model_selection import train_test_split\n\ndf = pd.read_csv("data/customers.csv").drop_duplicates("customer_id")\ndf["city"] = df["city"].str.strip().str.title()\nX = df.drop(columns=["churned", "customer_id", "signup_date"])     # drop target, id, raw date\ny = df["churned"]\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)\n`;
const PREP = `from sklearn.compose import ColumnTransformer\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\nfrom sklearn.linear_model import LogisticRegression\n\nnumeric_features = ["tenure_months", "monthly_fee", "support_tickets", "age", "satisfaction"]\ncategorical_features = ["plan", "city"]\n\npreprocessor = ColumnTransformer(transformers=[\n    ("num", Pipeline([("imputer", SimpleImputer(strategy="median")),\n                      ("scaler", StandardScaler())]), numeric_features),\n    ("cat", Pipeline([("imputer", SimpleImputer(strategy="most_frequent")),\n                      ("encoder", OneHotEncoder(handle_unknown="ignore", sparse_output=False))]), categorical_features),\n])\n`;

const lesson = {
  id: "sklearn-column-transformer",
  phaseId: "python-for-ml",
  title: "scikit-learn: ColumnTransformer",
  subtitle: "Different preprocessing for numeric and categorical columns, in one object",
  minutes: 40,
  source: "AMJ/classnotes/sklearn-column-transformer.md",
  why: ["every real tabular model", "the portfolio tabular project", "reading coefficients by feature name", "end-to-end pipeline interview questions"],
  outcomes: [
    "Build numeric and categorical branches with `ColumnTransformer`",
    "Combine it with a model into one Pipeline and score it",
    "Control leftover columns with `remainder`",
    "Read coefficients via `get_feature_names_out()`",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Real tables have mixed columns",
      kicker: "The right transformer for each column",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "Business data mixes **numbers** (age, fee), **categories** (plan, city) and sometimes **text** or **dates** — each needs different preprocessing. **ColumnTransformer** applies the right transformer to each group of columns and stitches the results into one matrix, so a single Pipeline goes from a raw DataFrame to predictions." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["1 · EDA project", "the handoff from exploration to the first model"], ["Project 1", "the standard tabular setup"], ["9 · MLOps", "raw JSON → DataFrame → pipeline inside an API"], ["Interviews", "whiteboarding a full preprocessing pipeline"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Each entry is `(name, transformer, columns)`.", "Select columns by name and pass DataFrames.", "`remainder=\"drop\"` is the default — list every column you need.", "Inspect the output with `get_feature_names_out()`."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["`make_column_selector(dtype_include=\"number\")` picks columns by type automatically.", "Drop ids and the target before building the column lists.", "Text column? Add a `TfidfVectorizer` branch and pass the column name as a string, not a list.", "Dates: extract month, weekday or “days since” in a `FunctionTransformer` step first.", "`verbose_feature_names_out=False` gives shorter feature names."] },
        { type: "callout", tone: "interview", text: "“Walk me through preprocessing a table with numeric, categorical and missing values.” → ColumnTransformer: numeric → median imputer + scaler; categorical → most-frequent imputer + one-hot (ignore unknown); wrap it with the model in a Pipeline and cross-validate." },
      ],
    },
    {
      id: "branches",
      title: "Two branches",
      kicker: "(name, transformer, columns)",
      icon: GitFork,
      blocks: [
        { type: "code", code: `${LOAD}${PREP}\nXt = preprocessor.fit_transform(X_train)        # learns medians, means, scales, categories from TRAIN\nprint("input columns:", X_train.shape[1], "→ output columns:", Xt.shape[1])\nprint(preprocessor.get_feature_names_out()[:8])` },
        { type: "list", items: ["`\"num\"` runs impute → scale on the numeric list.", "`\"cat\"` runs impute → one-hot on the categorical list.", "Outputs are placed **side by side** in the order of `transformers`.", "`transform(X_test)` reuses everything learned from train."] },
      ],
    },
    {
      id: "model",
      title: "The full estimator",
      kicker: "Preprocessor + model = one Pipeline",
      icon: TreeStructure,
      blocks: [
        { type: "code", code: `${LOAD}${PREP}from sklearn.metrics import classification_report\n\nmodel = Pipeline([("preprocessor", preprocessor),\n                  ("classifier", LogisticRegression(max_iter=1000))])\nmodel.fit(X_train, y_train)                    # X_train is a DataFrame: columns selected by NAME\nprint(classification_report(y_test, model.predict(X_test), digits=3))` },
        { type: "p", text: "Column lists are **names**, which is safer than positions. A DataFrame passed to `predict` later must still contain those names — extra columns are dropped, missing ones raise." },
        {
          type: "predict",
          id: "predict-steps",
          prompt: "During `model.predict(one_new_row)`, which steps call `fit`?",
          options: ["Only the classifier", "The imputers and scaler", "All of them", "None of them"],
          answer: 3,
          explain: "**None.** `predict` runs `transform` through both branches (with training medians, means, scales and categories) and then the classifier's `predict`.",
        },
      ],
    },
    {
      id: "remainder",
      title: "Columns you didn't name",
      kicker: "remainder=\"drop\" by default",
      icon: Funnel,
      blocks: [
        { type: "table", head: ["`remainder`", "Behaviour"], rows: [["`\"drop\"` (default)", "unlisted columns are removed"], ["`\"passthrough\"`", "unlisted columns are appended unchanged"]] },
        { type: "code", code: `import pandas as pd\nfrom sklearn.compose import ColumnTransformer\nfrom sklearn.preprocessing import StandardScaler\n\nframe = pd.DataFrame({"tenure": [1.0, 5.0, 9.0], "customer_id": [101, 102, 103], "note": ["a", "b", "c"]})\nfor rem in ["drop", "passthrough"]:\n    ct = ColumnTransformer([("num", StandardScaler(), ["tenure"])], remainder=rem)\n    print(rem, "→", ct.fit(frame).get_feature_names_out().tolist())` },
        { type: "callout", tone: "warn", text: "`\"passthrough\"` can hand raw strings to logistic regression (an error), or an id integer to the model as if it were a magnitude. Dropping is the right default." },
      ],
    },
    {
      id: "names",
      title: "Feature names and coefficients",
      kicker: "num__… and cat__…",
      icon: ListMagnifyingGlass,
      blocks: [
        { type: "code", code: `${LOAD}${PREP}import numpy as np\n\nmodel = Pipeline([("preprocessor", preprocessor), ("classifier", LogisticRegression(max_iter=1000))]).fit(X_train, y_train)\nnames = model.named_steps["preprocessor"].get_feature_names_out()\ncoefs = model.named_steps["classifier"].coef_.ravel()\nprint(pd.Series(coefs, index=names).sort_values().round(2))` },
        { type: "p", text: "For a scaled numeric column a coefficient is the change in log-odds **per one standard deviation**. For a one-hot column it's the change **versus the absent levels** — not a unit change in the original string." },
      ],
    },
    {
      id: "dtypes",
      title: "Choosing columns from dtypes",
      kicker: "After dropping target and ids",
      icon: Columns,
      blocks: [
        { type: "code", code: `${LOAD}\nnumeric_features = X_train.select_dtypes(include="number").columns.tolist()\ncategorical_features = X_train.select_dtypes(include=["object", "category"]).columns.tolist()\nprint("numeric:    ", numeric_features)\nprint("categorical:", categorical_features)` },
        { type: "callout", tone: "warn", text: "Do this on `X` **after** removing the target and ids: an int id would be scaled as a number, and a target left in `X` would be fed to the model — perfect, useless accuracy." },
      ],
    },
    {
      id: "leakage",
      title: "Where leakage still hides",
      kicker: "The transformer doesn't leak — your workflow can",
      icon: Warning,
      blocks: [
        { type: "list", items: ["Fitting the transformer on `pd.concat([X_train, X_test])`.", "Picking the “top correlated features” with `y` on the full data, then splitting.", "A manual `fillna` on `df` before the split **and** an imputer in the transformer — the first fill already used test rows."] },
        { type: "code", code: `${LOAD}${PREP}from sklearn.model_selection import StratifiedKFold, cross_val_score\n\nmodel = Pipeline([("preprocessor", preprocessor), ("classifier", LogisticRegression(max_iter=1000))])\ncv = StratifiedKFold(5, shuffle=True, random_state=42)\nprint("CV F1 (both branches refit per fold):", cross_val_score(model, X_train, y_train, cv=cv, scoring="f1").mean().round(3))` },
        { type: "callout", tone: "warn", title: "Also watch out for", items: ["Passing a NumPy array when columns were selected by name.", "One-hot on a column that still has NaN, without an imputer.", "A column listed in both branches — it appears twice.", "Strings like \"Yes\"/\"No\" listed as numeric."] },
      ],
    },
  ],

  exercises: [
    {
      id: "split_columns",
      title: "split_columns",
      level: "Easy",
      prompt: "Write `split_columns(X)` returning `(numeric, categorical)` lists of column names: numeric = number dtypes, categorical = object/category dtypes.",
      hint: "`X.select_dtypes(include=\"number\").columns.tolist()` and `include=[\"object\", \"category\"]`.",
      starter: `import pandas as pd\n\ndef split_columns(X):\n    pass`,
      solution: `import pandas as pd\n\ndef split_columns(X):\n    num = X.select_dtypes(include="number").columns.tolist()\n    cat = X.select_dtypes(include=["object", "category"]).columns.tolist()\n    return num, cat`,
      tests: [
        { call: "split_columns(pd.DataFrame({'age': [30, 40], 'plan': ['a', 'b'], 'fee': [1.5, 2.5], 'city': ['x', 'y']}))", expected: "(['age', 'fee'], ['plan', 'city'])" },
      ],
    },
    {
      id: "build_preprocessor",
      title: "build_preprocessor",
      level: "Medium",
      prompt: "Write `build_preprocessor(num, cat)` returning a `ColumnTransformer` with a `\"num\"` branch (median imputer → `StandardScaler`) on `num` and a `\"cat\"` branch (most-frequent imputer → `OneHotEncoder(handle_unknown=\"ignore\", sparse_output=False)`) on `cat`.",
      hint: "Each branch is a small `Pipeline`; the tuples are `(name, transformer, columns)`.",
      starter: `from sklearn.compose import ColumnTransformer\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\nimport pandas as pd\n\ndef build_preprocessor(num, cat):\n    pass`,
      solution: `from sklearn.compose import ColumnTransformer\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\nimport pandas as pd\n\ndef build_preprocessor(num, cat):\n    return ColumnTransformer(transformers=[\n        ("num", Pipeline([("imputer", SimpleImputer(strategy="median")), ("scaler", StandardScaler())]), num),\n        ("cat", Pipeline([("imputer", SimpleImputer(strategy="most_frequent")),\n                          ("encoder", OneHotEncoder(handle_unknown="ignore", sparse_output=False))]), cat),\n    ])`,
      tests: [
        { call: "build_preprocessor(['age'], ['plan']).fit(pd.DataFrame({'age': [20.0, None, 40.0], 'plan': ['a', 'b', float('nan')]})).get_feature_names_out().tolist()", expected: "['num__age', 'cat__plan_a', 'cat__plan_b']" },
        { call: "build_preprocessor(['age'], ['plan']).fit(pd.DataFrame({'age': [20.0, None, 40.0], 'plan': ['a', 'b', 'a']})).transform(pd.DataFrame({'age': [None], 'plan': ['zzz']})).tolist()", expected: "[[0.0, 0.0, 0.0]]", label: "missing age → median → 0 after scaling; unseen plan → zeros" },
      ],
    },
    {
      id: "full_model",
      title: "full_model",
      level: "Medium",
      prompt: "Write `full_model(preprocessor)` returning an unfitted `Pipeline` with steps `\"preprocessor\"` and `\"classifier\"` (`LogisticRegression(max_iter=1000)`).",
      hint: "`Pipeline([(\"preprocessor\", preprocessor), (\"classifier\", LogisticRegression(max_iter=1000))])`",
      starter: `from sklearn.compose import ColumnTransformer\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\nimport pandas as pd\n\ndef full_model(preprocessor):\n    pass`,
      solution: `from sklearn.compose import ColumnTransformer\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\nimport pandas as pd\n\ndef full_model(preprocessor):\n    return Pipeline([("preprocessor", preprocessor), ("classifier", LogisticRegression(max_iter=1000))])`,
      tests: [
        { call: "[n for n, _ in full_model(ColumnTransformer([('num', StandardScaler(), ['x'])])).steps]", expected: "['preprocessor', 'classifier']" },
        { call: "full_model(ColumnTransformer([('num', StandardScaler(), ['x'])])).fit(pd.DataFrame({'x': [-2.0, -1.0, 1.0, 2.0], 'id': [1, 2, 3, 4]}), [0, 0, 1, 1]).predict(pd.DataFrame({'x': [5.0], 'id': [9]})).tolist()", expected: "[1]", label: "unlisted 'id' column is dropped" },
      ],
    },
    {
      id: "top_coefs",
      title: "top_coefs",
      level: "Interview",
      prompt: "Write `top_coefs(model, n)` for a fitted `Pipeline(preprocessor, classifier)`: return the `n` feature names with the **largest absolute** coefficients, largest first.",
      hint: "`names = model.named_steps[\"preprocessor\"].get_feature_names_out()`; `coefs = model.named_steps[\"classifier\"].coef_.ravel()`; sort by `abs`.",
      starter: `import numpy as np\nimport pandas as pd\nfrom sklearn.compose import ColumnTransformer\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\n\ndef top_coefs(model, n):\n    pass`,
      solution: `import numpy as np\nimport pandas as pd\nfrom sklearn.compose import ColumnTransformer\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\n\ndef top_coefs(model, n):\n    names = model.named_steps["preprocessor"].get_feature_names_out()\n    coefs = model.named_steps["classifier"].coef_.ravel()\n    order = np.argsort(-np.abs(coefs))[:n]\n    return [str(names[i]) for i in order]`,
      tests: [
        { call: "top_coefs(Pipeline([('preprocessor', ColumnTransformer([('num', StandardScaler(), ['signal', 'noise'])])), ('classifier', LogisticRegression())]).fit(pd.DataFrame({'signal': [-3.0, -2.0, -1.0, 1.0, 2.0, 3.0], 'noise': [1.0, -1.0, 0.5, 0.4, -0.9, 1.1]}), [0, 0, 0, 1, 1, 1]), 1)", expected: "['num__signal']" },
      ],
    },
  ],

  flashcards: [
    { q: "What is a ColumnTransformer tuple?", a: "(name, transformer, columns) — the transformer (often a small Pipeline) is fitted and applied only to those columns." },
    { q: "What does remainder control?", a: "Unlisted columns: \"drop\" (default) removes them; \"passthrough\" appends them unchanged — risky with strings and ids." },
    { q: "How do you read coefficients by feature name?", a: "get_feature_names_out() on the preprocessor step, aligned with coef_ of the classifier step." },
    { q: "Walk through model.predict on a new row.", a: "Both branches transform with training state (median, mean/scale, categories), outputs are concatenated, then the classifier predicts. No fit is called." },
    { q: "Why choose columns after dropping target and ids?", a: "Otherwise an id is scaled as a number and the target is fed to the model." },
    { q: "Does ColumnTransformer itself leak?", a: "No — but fitting it on train+test, or feature selection/fillna on the full data before splitting, does." },
  ],

  cheatsheet: `import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split

df = pd.read_csv("data/customers.csv").drop_duplicates("customer_id"); df["city"] = df["city"].str.strip().str.title()
X, y = df.drop(columns=["churned", "customer_id", "signup_date"]), df["churned"]
num, cat = X.select_dtypes("number").columns.tolist(), X.select_dtypes("object").columns.tolist()
pre = ColumnTransformer([("num", Pipeline([("imp", SimpleImputer(strategy="median")), ("sc", StandardScaler())]), num),
                         ("cat", Pipeline([("imp", SimpleImputer(strategy="most_frequent")),
                                           ("oh", OneHotEncoder(handle_unknown="ignore", sparse_output=False))]), cat)])
model = Pipeline([("preprocessor", pre), ("classifier", LogisticRegression(max_iter=1000))])
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
print(round(model.fit(X_tr, y_tr).score(X_te, y_te), 3), len(pre.get_feature_names_out()), "features")`,

  resources: [
    { group: "Official docs", label: "ColumnTransformer", href: "https://scikit-learn.org/stable/modules/generated/sklearn.compose.ColumnTransformer.html" },
    { group: "Official docs", label: "Column Transformer with mixed types (example)", href: "https://scikit-learn.org/stable/auto_examples/compose/plot_column_transformer_mixed_types.html" },
    { group: "Official docs", label: "Pipelines and composite estimators", href: "https://scikit-learn.org/stable/modules/compose.html" },
  ],
};

export default lesson;
