import { Lightbulb, Cpu, Gear, Lightning, MagicWand, Warning, Path } from "@phosphor-icons/react";

/**
 * Lesson: scikit-learn — the estimator interface: fit, predict, predict_proba, transform, fit_transform, leakage
 * Source: AMJ/classnotes/sklearn-estimators.md · checklist AMJ/docs/01-python-for-ml.md → "Scikit-learn API Pattern — P0"
 */
const LOAD = `import pandas as pd\nfrom sklearn.model_selection import train_test_split\n\ndf = pd.read_csv("data/customers.csv").drop_duplicates("customer_id")\nX = df[["tenure_months", "monthly_fee", "support_tickets"]]\ny = df["churned"]\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)\n`;

const lesson = {
  id: "sklearn-estimators",
  phaseId: "python-for-ml",
  title: "scikit-learn: fit, predict, transform",
  subtitle: "One interface for every model and preprocessor",
  minutes: 35,
  source: "AMJ/classnotes/sklearn-estimators.md",
  why: ["every sklearn model you'll train", "explaining pipelines and leakage", "serving a model correctly", "the core of the sklearn interview"],
  outcomes: [
    "Separate hyperparameters (constructor) from learned attributes (`coef_`, `mean_`)",
    "Use `predict` vs `predict_proba` and pick the positive-class column correctly",
    "Explain `fit`, `transform`, `fit_transform` and what each may see",
    "Spot the API mistakes that leak test data",
  ],

  sections: [
    {
      id: "big-picture",
      title: "What scikit-learn is",
      kicker: "One interface for classical ML",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "**scikit-learn** is Python's standard library for classical machine learning: linear and logistic regression, decision trees, random forests, gradient boosting, SVMs, k-means and PCA — plus preprocessing, model selection and metrics. Its superpower is **one consistent interface**: every object has `fit`, then `predict` or `transform`, so swapping a logistic regression for a random forest is a one-line change." },
        { type: "p", text: "It works on NumPy arrays and pandas DataFrames, runs on a normal CPU, and is the right first tool for **tabular data** — which is most real business ML." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["1 · Python for ML", "the API, pipelines and evaluation basics (this module)"], ["5 · Classical ML", "every algorithm, cross-validation and tuning"], ["Project 1", "an end-to-end tabular model"], ["9 · MLOps", "save pipelines with joblib; serve them behind FastAPI"], ["Interviews", "fit/transform and leakage questions"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["An estimator has `fit(X, y)`; settings go in the constructor, learned values end with `_`.", "Transformers: `fit` learns (a mean, a vocabulary), `transform` applies it. Models: `fit` learns, `predict` outputs.", "`fit` only ever sees **training** data.", "Shapes: `X` is 2-D `(n_samples, n_features)`; `y` is 1-D."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["One feature? Reshape to 2-D: `X.reshape(-1, 1)`.", "Set `random_state` everywhere for reproducible results.", "`set_config(transform_output=\"pandas\")` keeps column names through transformers.", "Start with `DummyClassifier` / `DummyRegressor` as a baseline before any real model.", "`model.get_params()` shows every setting you can tune."] },
        { type: "callout", tone: "interview", text: "“Why is scikit-learn's API design useful?” → A uniform fit/predict/transform interface makes models interchangeable, composable in pipelines and tunable with grid search — the same code works for any estimator." },
      ],
    },
    {
      id: "estimator",
      title: "The estimator",
      kicker: "Settings in, learned state out",
      icon: Cpu,
      blocks: [
        { type: "p", text: "An **estimator** learns from data in `fit`. The constructor only stores settings; `fit` learns parameters; `predict` uses them without changing them." },
        { type: "code", code: `${LOAD}from sklearn.linear_model import LogisticRegression\n\nmodel = LogisticRegression(max_iter=1000, C=1.0)   # stores settings, sees no data\nmodel.fit(X_train, y_train)                         # learns coef_ and intercept_\nprint("C (you chose):        ", model.C)\nprint("coef_ (fit learned):  ", model.coef_.round(3))\nprint("classes_:             ", model.classes_)\nprint("n_features_in_:       ", model.n_features_in_)\nprint("first predictions:    ", model.predict(X_test)[:10])` },
        { type: "callout", tone: "tip", text: "**Trailing underscore = learned by `fit`** (`coef_`, `intercept_`, `classes_`, `mean_`). No underscore = a hyperparameter you set. Calling `predict` before `fit` raises `NotFittedError`." },
      ],
    },
    {
      id: "proba",
      title: "predict vs predict_proba",
      kicker: "Labels vs probabilities",
      icon: Lightning,
      blocks: [
        { type: "code", code: `${LOAD}from sklearn.linear_model import LogisticRegression\nimport numpy as np\n\nmodel = LogisticRegression(max_iter=1000).fit(X_train, y_train)\nproba = model.predict_proba(X_test)            # shape (n_rows, n_classes)\npos = list(model.classes_).index(1)            # column order follows classes_\np1 = proba[:, pos]\nprint(proba[:3].round(3))\nfor threshold in (0.5, 0.3):\n    pred = (p1 >= threshold).astype(int)\n    print(f"threshold {threshold}: flagged {pred.sum()} of {len(pred)} customers")` },
        { type: "p", text: "`predict` uses a 0.5 threshold for binary logistic regression. When the positive class is rare, 0.5 is often the wrong operating point — use `predict_proba` with your own threshold, chosen on **training or validation** data, never by tuning on the test set." },
        { type: "callout", tone: "info", text: "Not every model has probabilities: a linear SVM needs `probability=True` (a separate calibration fit). `decision_function` gives a signed score instead." },
      ],
    },
    {
      id: "transformers",
      title: "Transformers",
      kicker: "Learn a conversion, then apply it",
      icon: MagicWand,
      blocks: [
        { type: "code", code: `${LOAD}from sklearn.preprocessing import StandardScaler\n\nscaler = StandardScaler()\nX_train_s = scaler.fit_transform(X_train)   # learn mean_/scale_ from train, then apply\nX_test_s = scaler.transform(X_test)         # apply the SAME mean and scale\nprint("mean_  ", scaler.mean_.round(2))\nprint("scale_ ", scaler.scale_.round(2))\nprint("train means after:", X_train_s.mean(axis=0).round(3))\nprint("test means after: ", X_test_s.mean(axis=0).round(3), " ← not exactly 0, and that's correct")` },
        {
          type: "table",
          head: ["Method", "Learns?", "Returns", "Call on"],
          rows: [["`fit`", "yes", "the estimator", "train"], ["`transform`", "no", "converted rows", "train and test, after fit"], ["`fit_transform`", "yes", "converted rows", "**train only**"], ["`predict`", "no", "labels / values", "test, after fit"]],
        },
        {
          type: "predict",
          id: "fit-transform-test",
          prompt: "A teammate writes `X_test_s = scaler.fit_transform(X_test)`. What's wrong?",
          options: ["Nothing — it's the same as transform", "It refits on the test rows, so test is scaled with test statistics", "It's slower but equivalent", "It raises an error"],
          answer: 1,
          explain: "`fit_transform` **refits** — the scaler learns the test set's mean and std. Train and test no longer share one definition of “one standard deviation”, and test information leaks into the preprocessing. Use `transform` on test.",
        },
      ],
    },
    {
      id: "leakage",
      title: "Where leakage enters",
      kicker: "Split first, fit on train",
      icon: Warning,
      blocks: [
        {
          type: "compare",
          title: "Scaling before vs after the split",
          bad: { label: "Scale everything, then split — test rows shaped the mean", code: `import pandas as pd\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.model_selection import train_test_split\n\ndf = pd.read_csv("data/customers.csv").drop_duplicates("customer_id")\nX, y = df[["tenure_months", "monthly_fee"]], df["churned"]\nX_s = StandardScaler().fit_transform(X)          # sees future test rows\nX_train, X_test, y_train, y_test = train_test_split(X_s, y, random_state=0)\nprint("leaky — but it runs without complaint")` },
          good: { label: "Split, then fit on train only", code: `import pandas as pd\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.model_selection import train_test_split\n\ndf = pd.read_csv("data/customers.csv").drop_duplicates("customer_id")\nX, y = df[["tenure_months", "monthly_fee"]], df["churned"]\nX_train, X_test, y_train, y_test = train_test_split(X, y, random_state=0)\nscaler = StandardScaler().fit(X_train)\nX_train_s, X_test_s = scaler.transform(X_train), scaler.transform(X_test)\nprint("honest")` },
          note: "The damage is small for a mean and large for target encoding or feature selection fit on everything. The rule is the same: split first, `fit` only on train.",
        },
        { type: "list", items: ["**Leak:** fitting a preprocessor on train + test together.", "**Leak:** choosing features by correlation with `y` on the full data, then scoring on part of it.", "**Leak:** `df.fillna(df.median())` before the split.", "**Fine:** fitting on train, `transform` on test."] },
      ],
    },
    {
      id: "state",
      title: "fit stores state",
      kicker: "Serving uses the fitted object",
      icon: Gear,
      blocks: [
        { type: "p", text: "Two new rows don't get their own mean — they're measured against the **training** mean. Serving code must load the fitted scaler and model, never create a fresh `StandardScaler()` or call `fit` on a request." },
        { type: "callout", tone: "interview", text: "“Your API gets one JSON row and must return a class. What do you load and call?” → Load the fitted preprocessor and model (ideally one fitted pipeline), call `transform` then `predict` / `predict_proba`. **Never** `fit` on the request." },
      ],
    },
    {
      id: "sequence",
      title: "The honest sequence",
      kicker: "Memorize the order",
      icon: Path,
      blocks: [
        { type: "code", code: `${LOAD}from sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\n\nscaler = StandardScaler()\nX_train_s = scaler.fit_transform(X_train)\nX_test_s = scaler.transform(X_test)\n\nmodel = LogisticRegression(max_iter=1000).fit(X_train_s, y_train)\npred = model.predict(X_test_s)\nprint("test accuracy:", round((pred == y_test).mean(), 3))` },
        { type: "callout", tone: "warn", title: "Also watch out for", items: ["`fit_transform(X_test)`.", "Refitting the scaler on already-scaled data.", "Passing columns in a different order at predict time (NumPy arrays align by position).", "Tuning on the test score, then reporting that same score."] },
      ],
    },
  ],

  exercises: [
    {
      id: "scale_split",
      title: "scale_split",
      level: "Easy",
      prompt: "Write `scale_split(X_train, X_test)` that fits a `StandardScaler` on `X_train` only and returns `(X_train_s, X_test_s, scaler)`.",
      hint: "`scaler = StandardScaler()`; `fit_transform` on train, `transform` on test.",
      starter: `import numpy as np\nfrom sklearn.preprocessing import StandardScaler\n\ndef scale_split(X_train, X_test):\n    pass`,
      solution: `import numpy as np\nfrom sklearn.preprocessing import StandardScaler\n\ndef scale_split(X_train, X_test):\n    scaler = StandardScaler()\n    return scaler.fit_transform(X_train), scaler.transform(X_test), scaler`,
      tests: [
        { call: "scale_split(np.array([[0.0], [2.0]]), np.array([[4.0]]))[2].mean_.tolist()", expected: "[1.0]", label: "mean learned from train only" },
        { call: "scale_split(np.array([[0.0], [2.0]]), np.array([[4.0]]))[1].ravel().tolist()", expected: "[3.0]", label: "test scaled with train mean and std" },
      ],
    },
    {
      id: "positive_proba",
      title: "positive_proba",
      level: "Easy",
      prompt: "Write `positive_proba(model, X, positive=1)` returning the predicted probabilities of the `positive` class as a list of floats rounded to 3 decimals. Find its column via `model.classes_`.",
      hint: "`col = list(model.classes_).index(positive)`; `model.predict_proba(X)[:, col]`.",
      starter: `import numpy as np\nfrom sklearn.linear_model import LogisticRegression\n\ndef positive_proba(model, X, positive=1):\n    pass`,
      solution: `import numpy as np\nfrom sklearn.linear_model import LogisticRegression\n\ndef positive_proba(model, X, positive=1):\n    col = list(model.classes_).index(positive)\n    return [round(float(p), 3) for p in model.predict_proba(X)[:, col]]`,
      tests: [
        { call: "(lambda m: positive_proba(m, [[-10], [10]]))(LogisticRegression().fit([[-2], [-1], [1], [2]], [0, 0, 1, 1]))", expected: "[0.0, 1.0]" },
        { call: "(lambda m: positive_proba(m, [[10]], positive='no'))(LogisticRegression().fit([[-2], [-1], [1], [2]], ['no', 'no', 'yes', 'yes']))", expected: "[0.0]", label: "works with string classes" },
      ],
    },
    {
      id: "predict_at",
      title: "predict_at",
      level: "Medium",
      prompt: "Write `predict_at(model, X, threshold)` returning 0/1 labels (a list of ints): 1 when the class-1 probability is **≥** `threshold`.",
      hint: "`p = model.predict_proba(X)[:, list(model.classes_).index(1)]`; `[int(v >= threshold) for v in p]`.",
      starter: `from sklearn.linear_model import LogisticRegression\n\ndef predict_at(model, X, threshold):\n    pass`,
      solution: `from sklearn.linear_model import LogisticRegression\n\ndef predict_at(model, X, threshold):\n    p = model.predict_proba(X)[:, list(model.classes_).index(1)]\n    return [int(v >= threshold) for v in p]`,
      tests: [
        { call: "(lambda m: predict_at(m, [[-5], [0.5], [5]], 0.5))(LogisticRegression().fit([[-2], [-1], [1], [2]], [0, 0, 1, 1]))", expected: "[0, 1, 1]" },
        { call: "(lambda m: predict_at(m, [[-5], [0.5], [5]], 0.9))(LogisticRegression().fit([[-2], [-1], [1], [2]], [0, 0, 1, 1]))", expected: "[0, 0, 1]" },
      ],
    },
    {
      id: "learned_params",
      title: "learned_params",
      level: "Interview",
      prompt: "Write `learned_params(estimator)` returning a sorted list of the estimator's **learned** attribute names: public attributes ending in `_` (not starting with `_`) that exist on the fitted object.",
      hint: "`sorted(a for a in vars(estimator) if a.endswith('_') and not a.startswith('_'))`",
      starter: `from sklearn.preprocessing import StandardScaler\n\ndef learned_params(estimator):\n    pass`,
      solution: `from sklearn.preprocessing import StandardScaler\n\ndef learned_params(estimator):\n    return sorted(a for a in vars(estimator) if a.endswith("_") and not a.startswith("_"))`,
      tests: [
        { call: "learned_params(StandardScaler())", expected: "[]", label: "unfitted → nothing learned" },
        { call: "'mean_' in learned_params(StandardScaler().fit([[1.0], [3.0]]))", expected: "True" },
        { call: "'with_mean' in learned_params(StandardScaler().fit([[1.0], [3.0]]))", expected: "False", label: "hyperparameters don't count" },
      ],
    },
  ],

  flashcards: [
    { q: "Hyperparameter vs fitted attribute?", a: "Hyperparameters are set in the constructor (C, max_iter); fitted attributes are learned by fit and end with an underscore (coef_, mean_)." },
    { q: "What does fit_transform do, and why is it unsafe on the test set?", a: "It fits then transforms the same data. On test it would learn test statistics — leakage and inconsistent scaling. Use transform on test." },
    { q: "What has the model seen if you scale the full matrix, then split?", a: "The test rows' statistics — they shaped the scaler's mean and std used to build training features." },
    { q: "Does predict change coef_?", a: "No. predict only applies learned parameters." },
    { q: "predict vs predict_proba?", a: "predict returns labels (0.5 threshold for binary logistic regression); predict_proba returns class probabilities in classes_ order, so you can pick your own threshold." },
    { q: "What must a serving API load?", a: "The fitted preprocessor and model (or one fitted pipeline); it calls transform/predict and never fit." },
  ],

  cheatsheet: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

df = pd.read_csv("data/customers.csv").drop_duplicates("customer_id")
X, y = df[["tenure_months", "monthly_fee", "support_tickets"]], df["churned"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
scaler = StandardScaler(); X_train_s = scaler.fit_transform(X_train); X_test_s = scaler.transform(X_test)
model = LogisticRegression(max_iter=1000).fit(X_train_s, y_train)
proba = model.predict_proba(X_test_s)[:, list(model.classes_).index(1)]
print(model.coef_.round(2), proba[:5].round(2))`,

  resources: [
    { group: "Official docs", label: "scikit-learn user guide", href: "https://scikit-learn.org/stable/user_guide.html" },
    { group: "Official docs", label: "Common pitfalls and recommended practices", href: "https://scikit-learn.org/stable/common_pitfalls.html" },
    { group: "Official docs", label: "Developing scikit-learn estimators", href: "https://scikit-learn.org/stable/developers/develop.html" },
  ],
};

export default lesson;
