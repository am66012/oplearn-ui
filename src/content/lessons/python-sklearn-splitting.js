import { Lightbulb, CalendarBlank, Repeat, Scissors, Stack, Target, Warning } from "@phosphor-icons/react";

/**
 * Lesson: scikit-learn — train_test_split, train/validation/test, time splits, StratifiedKFold, cross_val_score
 * Source: AMJ/classnotes/sklearn-splitting.md · checklist AMJ/docs/01-python-for-ml.md → "Scikit-learn API Pattern — P0"
 */
const LOAD = `import pandas as pd\n\ndf = pd.read_csv("data/customers.csv").drop_duplicates("customer_id")\nX = df[["tenure_months", "monthly_fee", "support_tickets"]]\ny = df["churned"]\n`;

const lesson = {
  id: "sklearn-splitting",
  phaseId: "python-for-ml",
  title: "scikit-learn: train_test_split & StratifiedKFold",
  subtitle: "Scores that mean something",
  minutes: 35,
  source: "AMJ/classnotes/sklearn-splitting.md",
  why: ["every model evaluation", "imbalanced classification", "comparing models fairly", "“CV says 0.91, test says 0.74 — why?”"],
  outcomes: [
    "Split with `stratify=y` and a fixed `random_state`, in the right return order",
    "Keep train, validation and test roles separate",
    "Split time-ordered data by time, not randomly",
    "Cross-validate a **pipeline** with `StratifiedKFold`, then fit once and test once",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Why we split data",
      kicker: "Simulating the future",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "A model is only useful if it works on data it hasn't seen. **Splitting** simulates that: train on one part, evaluate on a part the model never touched. **Cross-validation** repeats the split several times for a more reliable estimate and a fair comparison between models." },
        { type: "p", text: "Most evaluation mistakes in ML — inflated scores, models that fail in production — come from a split that let information leak, not from the model." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["5 · Classical ML", "model selection and hyperparameter tuning with CV"], ["6 · Deep learning", "a validation set for early stopping"], ["10 · System design", "time-based splits and offline evaluation before A/B tests"], ["Interviews", "“how would you evaluate this model?”"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Train = learn, validation = choose, test = report **once**.", "Classification → stratify. Time series → split by time. Many rows per person → split by group.", "Cross-validate **pipelines**, not matrices you already preprocessed."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["`GroupKFold` / `StratifiedGroupKFold` when a customer or patient appears in many rows — otherwise the model memorizes people.", "`TimeSeriesSplit` for temporal data.", "Read the spread of CV scores (std), not just the mean.", "Keep the test set locked until the end; if you tune on it, it's no longer a test set.", "Small data → more folds or repeated CV; big data → a single holdout is often enough."] },
        { type: "callout", tone: "interview", text: "“How would you split data with several rows per user?” → Split by user (GroupKFold) so no user is in both training and validation; otherwise the score is inflated by memorizing users." },
      ],
    },
    {
      id: "split",
      title: "train_test_split",
      kicker: "Hold out a test set",
      icon: Scissors,
      blocks: [
        { type: "code", code: `${LOAD}from sklearn.model_selection import train_test_split\n\nX_train, X_test, y_train, y_test = train_test_split(\n    X, y, test_size=0.2, random_state=42, stratify=y,\n)\nfor name, labels in [("all", y), ("train", y_train), ("test", y_test)]:\n    print(f"{name:5} rows={len(labels):3}  churn rate={labels.mean():.3f}")` },
        { type: "table", head: ["Argument", "Meaning"], rows: [["`test_size=0.2`", "20% of rows go to test"], ["`random_state=42`", "same split every run (any fixed integer)"], ["`stratify=y`", "train and test keep the class proportions of `y`"], ["`shuffle=True`", "the default — wrong for time series"]] },
        { type: "callout", tone: "warn", text: "Return order is always **X_train, X_test, y_train, y_test**. Swapping names is a silent bug — you train on the set you meant to report." },
        {
          type: "predict",
          id: "stratify",
          prompt: "Fraud is 1% of 10,000 rows. You take a random 10% test set **without** `stratify`. What can go wrong?",
          options: ["Nothing — random is unbiased", "The test set may hold very few frauds, so its metric jumps around", "train_test_split raises an error", "Training becomes slower"],
          answer: 1,
          explain: "Expected ~10 frauds, but chance can give 4 or 16 — recall on so few positives is noise. `stratify=y` draws each class in proportion. (Don't stratify a continuous regression target.)",
        },
      ],
    },
    {
      id: "roles",
      title: "Train, validation, test",
      kicker: "The test set isn't a tuning knob",
      icon: Stack,
      blocks: [
        { type: "list", items: ["**Train** — fit the model.", "**Validation** — choose hyperparameters, features and thresholds.", "**Test** — report **once**, at the end."] },
        { type: "code", code: `${LOAD}from sklearn.model_selection import train_test_split\n\nX_tv, X_test, y_tv, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)\nX_train, X_val, y_train, y_val = train_test_split(X_tv, y_tv, test_size=0.25, random_state=42, stratify=y_tv)\nn = len(X)\nprint(f"train {len(X_train) / n:.0%}  val {len(X_val) / n:.0%}  test {len(X_test) / n:.0%}")` },
        { type: "p", text: "0.25 of the remaining 80% is 20% of the original rows — about 60 / 20 / 20. If you change the model because the test score dropped, the test set has become part of model selection and the number is optimistic." },
      ],
    },
    {
      id: "time",
      title: "Time-ordered data",
      kicker: "Cut by time, don't shuffle",
      icon: CalendarBlank,
      blocks: [
        { type: "p", text: "Random splits of a timeline train on the future and score on the past. Sort by time and cut:" },
        { type: "code", code: `import pandas as pd\n\norders = pd.read_csv("data/orders.csv", parse_dates=["order_date"]).sort_values("order_date")\ncutoff = int(len(orders) * 0.8)\ntrain, test = orders.iloc[:cutoff], orders.iloc[cutoff:]\nprint("train:", train["order_date"].min().date(), "→", train["order_date"].max().date())\nprint("test: ", test["order_date"].min().date(), "→", test["order_date"].max().date())` },
        { type: "callout", tone: "interview", text: "“Why refuse `train_test_split(..., shuffle=True)` on daily sales?” → Later days would land in training and earlier days in test: the model is scored on the past after training on the future. Sort and cut at a date (or use `TimeSeriesSplit`)." },
      ],
    },
    {
      id: "kfold",
      title: "StratifiedKFold",
      kicker: "K scores instead of one",
      icon: Repeat,
      blocks: [
        { type: "p", text: "K-fold cuts the training data into K parts; each is the validation set once. `StratifiedKFold` keeps class proportions in every fold — use it for classification, `KFold` for regression." },
        { type: "code", code: `${LOAD}from sklearn.model_selection import StratifiedKFold, train_test_split\n\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)\ncv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)\nfor fold, (tr, va) in enumerate(cv.split(X_train, y_train), start=1):\n    print(f"fold {fold}: fit on {len(tr)} rows, validate on {len(va)}  (val churn rate {y_train.iloc[va].mean():.2f})")` },
        { type: "callout", tone: "tip", text: "`shuffle=True` matters when rows are exported sorted by label — otherwise one fold can be “all the positives appended at the end”. For time data, don't shuffle; use a time-series split." },
      ],
    },
    {
      id: "cvscore",
      title: "cross_val_score",
      kicker: "Cross-validate a pipeline",
      icon: Target,
      blocks: [
        { type: "code", code: `${LOAD}from sklearn.model_selection import StratifiedKFold, cross_val_score, train_test_split\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.metrics import f1_score\n\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)\npipe = Pipeline([("scaler", StandardScaler()), ("clf", LogisticRegression(max_iter=1000))])\ncv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)\n\nscores = cross_val_score(pipe, X_train, y_train, cv=cv, scoring="f1")\nprint("CV F1 per fold:", scores.round(3), f" mean {scores.mean():.3f} ± {scores.std():.3f}")\n\npipe.fit(X_train, y_train)                       # fit once on all training rows\nprint("test F1 (reported once):", round(f1_score(y_test, pipe.predict(X_test)), 3))` },
        { type: "list", ordered: true, items: ["Hold out the test set.", "Cross-validate **only on the training portion** to compare models.", "Fit the chosen pipeline on all training rows (`cross_val_score` doesn't leave it fitted).", "Evaluate once on test."] },
        { type: "callout", tone: "warn", text: "Pass a **pipeline**, not a model on a matrix you already scaled with all of `X_train` — then the validation rows shaped the scaler. Inside the pipeline, the scaler is refit on each fold's training rows." },
      ],
    },
    {
      id: "pitfalls",
      title: "Pitfalls",
      kicker: "Quiet ways to fool yourself",
      icon: Warning,
      blocks: [
        { type: "callout", tone: "warn", title: "Watch out for", items: ["No `stratify` on a 1% class → a test set with almost no positives.", "Tuning on the test set.", "Relying on `cv=5` defaults you can't name — pass an explicit `StratifiedKFold`.", "Shuffling a time series.", "Scaling outside the CV loop, then cross-validating only the model."] },
        { type: "callout", tone: "interview", text: "“CV F1 is 0.91 ± 0.01, test F1 is 0.74. Why?” → The test period/segment differs (shift), the test set is small or has a different class mix, a leaked feature/statistic helped CV, or you over-tuned to the folds. Also check that test was transformed, not refit." },
      ],
    },
  ],

  exercises: [
    {
      id: "stratified_split",
      title: "stratified_split",
      level: "Easy",
      prompt: "Write `stratified_split(X, y, test_size=0.2)` returning `train_test_split(...)`'s four outputs with `stratify=y` and `random_state=42`.",
      hint: "`return train_test_split(X, y, test_size=test_size, random_state=42, stratify=y)`",
      starter: `from sklearn.model_selection import train_test_split\n\ndef stratified_split(X, y, test_size=0.2):\n    pass`,
      solution: `from sklearn.model_selection import train_test_split\n\ndef stratified_split(X, y, test_size=0.2):\n    return train_test_split(X, y, test_size=test_size, random_state=42, stratify=y)`,
      tests: [
        { call: "sum(stratified_split(list(range(100)), [0] * 90 + [1] * 10)[3])", expected: "2", label: "test (20 rows) keeps 10% positives → 2" },
        { call: "len(stratified_split(list(range(100)), [0] * 90 + [1] * 10)[0])", expected: "80" },
      ],
    },
    {
      id: "three_way",
      title: "three_way_sizes",
      level: "Easy",
      prompt: "Write `three_way_sizes(X, y)` that splits 80/20 (test), then splits the 80% into 75/25 (train/validation) — both stratified, `random_state=42` — and returns `(len(train), len(val), len(test))`.",
      hint: "Two `train_test_split` calls: `test_size=0.2`, then `test_size=0.25` on the train+val part.",
      starter: `from sklearn.model_selection import train_test_split\n\ndef three_way_sizes(X, y):\n    pass`,
      solution: `from sklearn.model_selection import train_test_split\n\ndef three_way_sizes(X, y):\n    X_tv, X_te, y_tv, y_te = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)\n    X_tr, X_va, y_tr, y_va = train_test_split(X_tv, y_tv, test_size=0.25, random_state=42, stratify=y_tv)\n    return len(X_tr), len(X_va), len(X_te)`,
      tests: [
        { call: "three_way_sizes(list(range(100)), [0, 1] * 50)", expected: "(60, 20, 20)" },
      ],
    },
    {
      id: "time_split",
      title: "time_split",
      level: "Medium",
      prompt: "Write `time_split(df, date_col, frac=0.8)` that sorts by `date_col` and returns `(train, test)` with the first `int(len(df) * frac)` rows as train.",
      hint: "`d = df.sort_values(date_col)`; `cut = int(len(d) * frac)`; `d.iloc[:cut], d.iloc[cut:]`.",
      starter: `import pandas as pd\n\ndef time_split(df, date_col, frac=0.8):\n    pass`,
      solution: `import pandas as pd\n\ndef time_split(df, date_col, frac=0.8):\n    d = df.sort_values(date_col)\n    cut = int(len(d) * frac)\n    return d.iloc[:cut], d.iloc[cut:]`,
      tests: [
        { call: "time_split(pd.DataFrame({'d': ['2024-03', '2024-01', '2024-04', '2024-02', '2024-05'], 'v': [3, 1, 4, 2, 5]}), 'd')[1]['v'].tolist()", expected: "[5]", label: "the latest row goes to test" },
        { call: "time_split(pd.DataFrame({'d': ['2024-03', '2024-01', '2024-04', '2024-02', '2024-05'], 'v': [3, 1, 4, 2, 5]}), 'd')[0]['v'].tolist()", expected: "[1, 2, 3, 4]" },
      ],
    },
    {
      id: "fold_rates",
      title: "fold_rates",
      level: "Medium",
      prompt: "Write `fold_rates(y, n_splits=5)` returning the positive rate of each **validation** fold of `StratifiedKFold(n_splits, shuffle=True, random_state=42)`, rounded to 2 decimals, as a list.",
      hint: "`for _, va in cv.split(np.zeros(len(y)), y): rates.append(round(float(np.mean(np.asarray(y)[va])), 2))`",
      starter: `import numpy as np\nfrom sklearn.model_selection import StratifiedKFold\n\ndef fold_rates(y, n_splits=5):\n    pass`,
      solution: `import numpy as np\nfrom sklearn.model_selection import StratifiedKFold\n\ndef fold_rates(y, n_splits=5):\n    y = np.asarray(y)\n    cv = StratifiedKFold(n_splits=n_splits, shuffle=True, random_state=42)\n    return [round(float(y[va].mean()), 2) for _, va in cv.split(np.zeros(len(y)), y)]`,
      tests: [
        { call: "fold_rates([0] * 80 + [1] * 20)", expected: "[0.2, 0.2, 0.2, 0.2, 0.2]", label: "every fold keeps the 20% positive rate" },
      ],
    },
    {
      id: "cv_then_test",
      title: "cv_then_test",
      level: "Interview",
      prompt: "Write `cv_then_test(pipe, X_train, y_train, X_test, y_test)` that computes 5-fold stratified (shuffle, `random_state=42`) CV **accuracy** on train, then fits on all of train and scores test once. Return `(cv_mean, test_score)` rounded to 3 decimals.",
      hint: "`cross_val_score(pipe, X_train, y_train, cv=cv, scoring=\"accuracy\").mean()`, then `pipe.fit(...)` and `pipe.score(X_test, y_test)`.",
      starter: `from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

def cv_then_test(pipe, X_train, y_train, X_test, y_test):
    pass`,
      solution: `from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

def cv_then_test(pipe, X_train, y_train, X_test, y_test):
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    cv_mean = cross_val_score(pipe, X_train, y_train, cv=cv, scoring="accuracy").mean()
    pipe.fit(X_train, y_train)
    return round(float(cv_mean), 3), round(float(pipe.score(X_test, y_test)), 3)`,
      tests: [
        { call: "cv_then_test(make_pipeline(StandardScaler(), LogisticRegression()), [[i] for i in range(20)] + [[i] for i in range(40, 60)], [0] * 20 + [1] * 20, [[3], [57]], [0, 1])", expected: "(1.0, 1.0)", label: "well-separated classes score 1.0 in CV and on test" },
        { call: "(lambda p: (cv_then_test(p, [[i] for i in range(40)], [int(i >= 20) for i in range(40)], [[1]], [0]), hasattr(p, 'classes_'))[1])(make_pipeline(StandardScaler(), LogisticRegression()))", expected: "True", label: "the pipeline is fitted on all of train afterwards" },
      ],
    },
  ],

  flashcards: [
    { q: "Why pass `stratify=y`?", a: "So train and test (or each fold) keep the class proportions — essential when a class is rare." },
    { q: "Validation fold vs final test set?", a: "Validation/CV is used to choose models and settings; the test set is touched once at the end for the reported number." },
    { q: "Why is KFold a poor default for fraud?", a: "It ignores y, so folds can have very different (even zero) fraud counts; StratifiedKFold keeps the rate in every fold." },
    { q: "A scaler was fit on all of X_train, then cross_val_score ran on the scaled matrix. What leaked?", a: "Each validation fold's rows influenced the scaler's statistics. Put the scaler inside the pipeline." },
    { q: "How do you split time-ordered data?", a: "Sort by time and cut at a date (or use TimeSeriesSplit); never shuffle." },
    { q: "Does cross_val_score leave the pipeline fitted?", a: "No — it fits clones per fold. Fit once more on all training data before predicting on test." },
  ],

  cheatsheet: `import pandas as pd
from sklearn.model_selection import StratifiedKFold, cross_val_score, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

df = pd.read_csv("data/customers.csv").drop_duplicates("customer_id")
X, y = df[["tenure_months", "monthly_fee", "support_tickets"]], df["churned"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
pipe = Pipeline([("scaler", StandardScaler()), ("clf", LogisticRegression(max_iter=1000))])
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
print(cross_val_score(pipe, X_train, y_train, cv=cv, scoring="f1").round(3))
print("test acc:", round(pipe.fit(X_train, y_train).score(X_test, y_test), 3))`,

  resources: [
    { group: "Official docs", label: "train_test_split", href: "https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.train_test_split.html" },
    { group: "Official docs", label: "StratifiedKFold", href: "https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.StratifiedKFold.html" },
    { group: "Official docs", label: "Cross-validation guide", href: "https://scikit-learn.org/stable/modules/cross_validation.html" },
  ],
};

export default lesson;
