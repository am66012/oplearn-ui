import { ArrowsSplit, Funnel, Gauge, Plug, ShieldWarning, Stack, Warning } from "@phosphor-icons/react";

/**
 * Lesson: scikit-learn API pattern — estimators, splits, Pipeline, ColumnTransformer, metrics, leakage
 * Source checklist: AMJ/docs/01-python-for-ml.md → "Scikit-learn API Pattern — P0"
 */
const FEATURES = `import pandas as pd\n\ndf = pd.read_csv("data/customers.csv").drop_duplicates()\nnumeric = ["monthly_fee", "tenure_months", "age", "support_tickets", "satisfaction"]\ncategorical = ["plan", "city"]\nX = df[numeric + categorical]\ny = df["churned"]\n`;

const FIT_CODE = `from sklearn.preprocessing import StandardScaler

scaler = StandardScaler()
scaler.fit(X_train)                 # learn mean & std from TRAIN only
X_train_s = scaler.transform(X_train)
X_test_s = scaler.transform(X_test) # reuse train's mean & std
model.fit(X_train_s, y_train)       # learn weights
preds = model.predict(X_test_s)     # use them`;

const lesson = {
  id: "sklearn-api",
  phaseId: "python-for-ml",
  title: "scikit-learn API",
  subtitle: "fit / transform / predict, Pipelines, and avoiding data leakage",
  minutes: 40,
  source: "AMJ/docs/01-python-for-ml.md",
  why: ["every classical-ML interview", "reproducible preprocessing", "honest evaluation", "the pattern PyTorch code mirrors"],
  outcomes: [
    "Use the estimator interface: `fit`, `predict`, `transform`, `fit_transform`",
    "Split data with `train_test_split` (stratified) and cross-validate",
    "Build a `Pipeline` with a `ColumnTransformer` for mixed data",
    "Explain data leakage and how pipelines prevent it",
  ],

  sections: [
    {
      id: "interface",
      title: "The estimator interface",
      kicker: "One API for everything",
      icon: Plug,
      blocks: [
        { type: "p", text: "Every scikit-learn object follows the same contract. **Transformers** learn from data and change it; **models** learn and predict. (First run installs scikit-learn — about 10 seconds, once.)" },
        { type: "table", head: ["Method", "Who has it", "What it does"], rows: [["`fit(X, y)`", "everything", "learn parameters from training data"], ["`transform(X)`", "transformers (scalers, encoders, imputers)", "apply what was learned"], ["`fit_transform(X)`", "transformers", "fit + transform in one call — **training data only**"], ["`predict(X)`", "models", "output predictions"], ["`predict_proba(X)`", "most classifiers", "class probabilities"], ["`score(X, y)`", "models", "default metric (accuracy / R²)"]] },
        { type: "code", code: `import numpy as np\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.preprocessing import StandardScaler\n\nX = np.array([[1.0, 200], [2.0, 180], [8.0, 40], [9.0, 20]])\ny = np.array([0, 0, 1, 1])\n\nscaler = StandardScaler().fit(X)\nprint("learned means:", scaler.mean_)\nXs = scaler.transform(X)\n\nmodel = LogisticRegression().fit(Xs, y)\nprint(model.predict(scaler.transform([[7.5, 50]])))\nprint(model.predict_proba(scaler.transform([[7.5, 50]])).round(3))` },
      ],
    },
    {
      id: "split",
      title: "Train/test splits",
      kicker: "Evaluate on data the model never saw",
      icon: ArrowsSplit,
      blocks: [
        { type: "code", code: `${FEATURES}\nfrom sklearn.model_selection import train_test_split\n\nX_train, X_test, y_train, y_test = train_test_split(\n    X, y, test_size=0.2, random_state=42, stratify=y   # keep the churn rate equal in both\n)\nprint(X_train.shape, X_test.shape)\nprint(round(y_train.mean(), 3), round(y_test.mean(), 3))` },
        { type: "callout", tone: "tip", text: "`stratify=y` keeps the class balance the same in train and test — important with imbalanced targets. `random_state` makes the split reproducible." },
      ],
    },
    {
      id: "leakage",
      title: "fit vs transform — and leakage",
      kicker: "The most important rule",
      icon: ShieldWarning,
      blocks: [
        { type: "p", text: "**Fit on training data only**, then *transform* both train and test with what was learned. Step through the order:" },
        {
          type: "widget",
          name: "trace-lab",
          props: {
            title: "The correct order",
            code: FIT_CODE,
            scenarios: [
              {
                label: "run",
                steps: [
                  { lines: [3], note: "Create the scaler — it knows nothing yet." },
                  { lines: [4], note: "`fit` looks **only at the training rows** and stores their mean and std." },
                  { lines: [5], note: "Training data is scaled with the training statistics." },
                  { lines: [6], note: "Test data is scaled with the **same training statistics** — the test set's own mean is never used. This simulates new data arriving in production." },
                  { lines: [7], note: "The model learns from scaled training data." },
                  { lines: [8], note: "Predictions on test data are an honest estimate of real-world performance." },
                ],
              },
            ],
          },
        },
        {
          type: "compare",
          title: "Scaling before splitting",
          bad: { label: "Leak: test stats influence training", code: `${FEATURES}\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.preprocessing import StandardScaler\n\nnums = X[["monthly_fee", "tenure_months", "support_tickets"]]\nscaled = StandardScaler().fit_transform(nums)       # fitted on ALL rows, test included\nX_train, X_test = train_test_split(scaled, test_size=0.2, random_state=0)\nprint("the scaler saw the test rows:", len(nums), "rows used for fitting")` },
          good: { label: "Split first, fit on train", code: `${FEATURES}\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.preprocessing import StandardScaler\n\nnums = X[["monthly_fee", "tenure_months", "support_tickets"]]\nX_train, X_test = train_test_split(nums, test_size=0.2, random_state=0)\nscaler = StandardScaler().fit(X_train)              # train rows only\nX_train_s, X_test_s = scaler.transform(X_train), scaler.transform(X_test)\nprint("rows used for fitting:", len(X_train))` },
          note: "Leakage makes offline scores look better than reality. Imputation medians, encoder categories, feature selection — **anything learned from data** must be fit on training data only.",
        },
        { type: "callout", tone: "interview", text: "“`fit_transform` is only for training data. On validation/test I call `transform` with the already-fitted object — otherwise test information leaks into training.”" },
      ],
    },
    {
      id: "pipeline",
      title: "Pipeline + ColumnTransformer",
      kicker: "Preprocessing and model as one object",
      icon: Stack,
      blocks: [
        { type: "p", text: "A `Pipeline` chains steps so `fit` runs every step on training data and `predict` re-applies them in order. A `ColumnTransformer` applies different preprocessing to numeric and categorical columns:" },
        { type: "code", code: `${FEATURES}\nfrom sklearn.compose import ColumnTransformer\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\n\npreprocess = ColumnTransformer([\n    ("num", Pipeline([("impute", SimpleImputer(strategy="median")), ("scale", StandardScaler())]), numeric),\n    ("cat", Pipeline([("impute", SimpleImputer(strategy="most_frequent")),\n                      ("onehot", OneHotEncoder(handle_unknown="ignore"))]), categorical),\n])\nclf = Pipeline([("prep", preprocess), ("model", LogisticRegression(max_iter=1000))])\n\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)\nclf.fit(X_train, y_train)                         # imputers, scaler, encoder all fit on train only\nprint("test accuracy:", round(clf.score(X_test, y_test), 3))\nprint(clf.predict(X_test.head(3)))` },
        { type: "callout", tone: "interview", text: "“A Pipeline guarantees preprocessing is fit only on training folds, keeps train and serve consistent, and lets me tune preprocessing and model together.”" },
      ],
    },
    {
      id: "metrics",
      title: "Metrics",
      kicker: "Beyond accuracy",
      icon: Gauge,
      blocks: [
        { type: "code", code: `${FEATURES}\nfrom sklearn.compose import ColumnTransformer\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.metrics import accuracy_score, classification_report, confusion_matrix\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\n\nprep = ColumnTransformer([\n    ("num", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), numeric),\n    ("cat", OneHotEncoder(handle_unknown="ignore"), categorical),\n])\nclf = make_pipeline(prep, LogisticRegression(max_iter=1000))\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)\npred = clf.fit(X_train, y_train).predict(X_test)\n\nprint("accuracy:", round(accuracy_score(y_test, pred), 3))\nprint("baseline (always 0):", round(1 - y_test.mean(), 3))\nprint(confusion_matrix(y_test, pred))\nprint(classification_report(y_test, pred, digits=3))` },
        { type: "callout", tone: "tip", text: "Always compare with a **baseline** (predict the majority class). For regression use `mean_squared_error` / `mean_absolute_error`. Precision, recall and F1 get a full lesson in Classical ML." },
      ],
    },
    {
      id: "cv",
      title: "Cross-validation",
      kicker: "StratifiedKFold",
      icon: Funnel,
      blocks: [
        { type: "code", code: `${FEATURES}\nfrom sklearn.compose import ColumnTransformer\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.model_selection import StratifiedKFold, cross_val_score\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\n\nprep = ColumnTransformer([\n    ("num", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), numeric),\n    ("cat", OneHotEncoder(handle_unknown="ignore"), categorical),\n])\nclf = make_pipeline(prep, LogisticRegression(max_iter=1000))\ncv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)\nscores = cross_val_score(clf, X, y, cv=cv, scoring="accuracy")   # preprocessing refit inside each fold\nprint(scores.round(3), "mean", round(scores.mean(), 3), "±", round(scores.std(), 3))` },
        { type: "callout", tone: "info", text: "Passing the **whole pipeline** to `cross_val_score` is what keeps CV leak-free: each fold fits its own imputer, scaler and encoder on that fold's training part." },
      ],
    },
    {
      id: "pitfalls",
      title: "Common pitfalls",
      kicker: "Recap",
      icon: Warning,
      blocks: [{ type: "callout", tone: "warn", title: "Watch out for", items: ["`fit_transform` on test data (or scaling before splitting) — leakage.", "Forgetting `stratify=y` with an imbalanced target.", "`OneHotEncoder` without `handle_unknown=\"ignore\"` crashing on a category unseen in training.", "Judging a model by accuracy without a majority-class baseline.", "Tuning on the test set — use cross-validation or a separate validation split."] }],
    },
  ],

  exercises: [
    {
      id: "split_data",
      title: "split_data",
      level: "Easy",
      prompt: "Write `split_data(X, y)` returning `X_train, X_test, y_train, y_test` with a 25% test set, `random_state=0`, stratified on `y`.",
      hint: "`train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)`",
      starter: `from sklearn.model_selection import train_test_split\n\ndef split_data(X, y):\n    pass`,
      solution: `from sklearn.model_selection import train_test_split\n\ndef split_data(X, y):\n    return train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)`,
      tests: [
        { call: "[len(p) for p in split_data(list(range(40)), [0] * 30 + [1] * 10)]", expected: "[30, 10, 30, 10]" },
        { call: "sum(split_data(list(range(40)), [0] * 30 + [1] * 10)[3])", expected: "2", label: "stratified: ~25% of the 10 test rows are positive" },
        { call: "sorted(split_data(list(range(40)), [0] * 30 + [1] * 10)[1]) == sorted(split_data(list(range(40)), [0] * 30 + [1] * 10)[1])", expected: "True", label: "random_state makes it reproducible" },
      ],
    },
    {
      id: "scale_train_test",
      title: "scale_train_test",
      level: "Medium",
      prompt: "Write `scale_train_test(X_train, X_test)` returning `(X_train_scaled, X_test_scaled)` using a `StandardScaler` fit on **training data only**.",
      hint: "`scaler = StandardScaler().fit(X_train)` then transform both.",
      starter: `from sklearn.preprocessing import StandardScaler\n\ndef scale_train_test(X_train, X_test):\n    pass`,
      solution: `from sklearn.preprocessing import StandardScaler\n\ndef scale_train_test(X_train, X_test):\n    scaler = StandardScaler().fit(X_train)\n    return scaler.transform(X_train), scaler.transform(X_test)`,
      tests: [
        { call: "scale_train_test([[0.0], [2.0]], [[4.0]])[1].tolist()", expected: "[[3.0]]", label: "test is scaled with train's mean (1) and std (1)" },
        { call: "scale_train_test([[0.0], [2.0]], [[4.0]])[0].tolist()", expected: "[[-1.0], [1.0]]" },
      ],
    },
    {
      id: "build_pipeline",
      title: "build_pipeline",
      level: "Medium",
      prompt: "Write `build_pipeline()` returning an **unfitted** `Pipeline` with steps named `\"scale\"` (StandardScaler) and `\"model\"` (LogisticRegression).",
      hint: "`Pipeline([(\"scale\", StandardScaler()), (\"model\", LogisticRegression())])`",
      starter: `from sklearn.linear_model import LogisticRegression\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import StandardScaler\n\ndef build_pipeline():\n    pass`,
      solution: `from sklearn.linear_model import LogisticRegression\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import StandardScaler\n\ndef build_pipeline():\n    return Pipeline([("scale", StandardScaler()), ("model", LogisticRegression())])`,
      tests: [
        { call: "list(build_pipeline().named_steps)", expected: "['scale', 'model']" },
        { call: "build_pipeline().fit([[0], [1], [10], [11]], [0, 0, 1, 1]).predict([[0.5], [10.5]]).tolist()", expected: "[0, 1]", label: "fits and predicts" },
      ],
    },
    {
      id: "churn_model",
      title: "churn_model",
      level: "Interview",
      prompt: "Write `churn_model(df)` that builds a leak-free pipeline (impute + scale numeric, one-hot categorical, LogisticRegression) on the customers data, splits 80/20 stratified with `random_state=42`, and returns the **test accuracy** rounded to 2 decimals. It must beat the always-0 baseline.",
      hint: "Use the ColumnTransformer from the lesson. Numeric: monthly_fee, tenure_months, age, support_tickets, satisfaction. Categorical: plan, city.",
      starter: `import pandas as pd\nfrom sklearn.compose import ColumnTransformer\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.pipeline import Pipeline, make_pipeline\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\n\ndef churn_model(df):\n    pass`,
      solution: `import pandas as pd\nfrom sklearn.compose import ColumnTransformer\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.pipeline import Pipeline, make_pipeline\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\n\ndef churn_model(df):\n    numeric = ["monthly_fee", "tenure_months", "age", "support_tickets", "satisfaction"]\n    categorical = ["plan", "city"]\n    prep = ColumnTransformer([\n        ("num", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), numeric),\n        ("cat", OneHotEncoder(handle_unknown="ignore"), categorical),\n    ])\n    clf = Pipeline([("prep", prep), ("model", LogisticRegression(max_iter=1000))])\n    X, y = df[numeric + categorical], df["churned"]\n    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)\n    clf.fit(X_train, y_train)\n    return round(float(clf.score(X_test, y_test)), 2)`,
      tests: [
        { call: "isinstance(churn_model(pd.read_csv('data/customers.csv').drop_duplicates()), float)", expected: "True" },
        {
          call: "(lambda d: bool(churn_model(d) > float(1 - d['churned'].mean())))(pd.read_csv('data/customers.csv').drop_duplicates())",
          expected: "True",
          label: "beats the always-0 baseline",
        },
      ],
    },
  ],

  flashcards: [
    { q: "Why use a Pipeline instead of manual preprocessing?", a: "It fits every step on training data only (no leakage), applies identical steps at predict time, and lets you cross-validate and tune the whole thing as one estimator." },
    { q: "`fit_transform` vs `transform`?", a: "`fit_transform` learns parameters and applies them — training data only. `transform` applies already-learned parameters — validation, test and production data." },
    { q: "What is data leakage?", a: "Information from outside the training data (often the test set) influencing training — e.g. scaling or imputing with statistics computed on all rows. It inflates offline scores." },
    { q: "Why `stratify=y` in train_test_split?", a: "So train and test keep the same class proportions — important for imbalanced targets." },
    { q: "What does a ColumnTransformer do?", a: "Applies different transformers to different columns (e.g. scale numerics, one-hot categoricals) and concatenates the results." },
    { q: "Why compare against a baseline?", a: "With 70% negatives, 70% accuracy is free. A model is only useful if it beats predicting the majority class." },
  ],

  cheatsheet: `from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
import pandas as pd

df = pd.read_csv("data/customers.csv").drop_duplicates()
num = ["monthly_fee", "tenure_months", "age", "support_tickets", "satisfaction"]
cat = ["plan", "city"]
prep = ColumnTransformer([
    ("num", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), num),
    ("cat", OneHotEncoder(handle_unknown="ignore"), cat),
])
clf = make_pipeline(prep, LogisticRegression(max_iter=1000))
X_tr, X_te, y_tr, y_te = train_test_split(df[num + cat], df["churned"],
                                          test_size=0.2, stratify=df["churned"], random_state=42)
print(round(clf.fit(X_tr, y_tr).score(X_te, y_te), 3))`,

  resources: [
    { group: "Official docs", label: "scikit-learn user guide", href: "https://scikit-learn.org/stable/user_guide.html" },
    { group: "Official docs", label: "Pipelines and composite estimators", href: "https://scikit-learn.org/stable/modules/compose.html" },
    { group: "Official docs", label: "Common pitfalls: data leakage", href: "https://scikit-learn.org/stable/common_pitfalls.html" },
  ],
};

export default lesson;
