import { ChartLineDown, Crosshair, Database, Flag, RocketLaunch, Scales } from "@phosphor-icons/react";

/**
 * Lesson: How an ML project runs — framing, data, baseline, validation, leakage, evaluation, deployment, monitoring
 * Source: AMJ/docs/05-classical-ml.md, 09-mlops-and-deployment.md, 10-ml-system-design.md (overview level)
 * Dataset: data/customers.csv
 */
const LOAD = `import pandas as pd\n\ndf = pd.read_csv("data/customers.csv").drop_duplicates("customer_id")\n`;

const lesson = {
  id: "ml-lifecycle",
  phaseId: "ai-role",
  title: "How an ML Project Runs",
  subtitle: "From a business question to a monitored model",
  minutes: 40,
  source: "AMJ/docs/05-classical-ml.md",
  why: ["every ML project you'll do", "ML system design interviews", "portfolio project structure", "not wasting weeks on the wrong model"],
  outcomes: [
    "Frame a business problem as an ML task with a target and a metric",
    "Always start from a **baseline** and beat it honestly",
    "Split data correctly and spot leakage",
    "Explain what deployment and monitoring add after training",
  ],

  sections: [
    {
      id: "framing",
      title: "Frame the problem",
      kicker: "Business question → ML task",
      icon: Flag,
      blocks: [
        { type: "p", text: "Before any model: what decision will the prediction change, what exactly is predicted, and how will you know it worked?" },
        {
          type: "table",
          head: ["Business question", "ML task", "Target", "Metric"],
          rows: [
            ["Which customers will leave?", "binary classification", "churned in next 30 days (0/1)", "recall at fixed precision, AUC"],
            ["How much will we sell next week?", "regression / forecasting", "units sold", "MAE, MAPE"],
            ["Which products to show?", "ranking / recommendation", "click or purchase", "NDCG, CTR in an A/B test"],
            ["Is this transaction fraud?", "imbalanced classification", "fraud flag", "precision/recall, cost per error"],
            ["Group similar customers", "clustering (unsupervised)", "none", "segment usefulness"],
          ],
        },
        { type: "callout", tone: "tip", text: "Ask whether ML is needed at all. A rule (“flag orders above ₹50,000 from new accounts”) may get 80% of the value in a day. ML earns its cost when patterns are too many or too subtle for rules." },
      ],
    },
    {
      id: "data",
      title: "Data and labels",
      kicker: "Where most of the time goes",
      icon: Database,
      blocks: [
        { type: "list", items: ["**Labels**: where does the target come from, and is it reliable?", "**Grain**: one row per what (customer, transaction, day)?", "**Coverage**: missing values, duplicates, time range.", "**Point in time**: every feature must be known **before** the moment you predict."] },
        { type: "code", code: `${LOAD}print(df.shape)\nprint(df["churned"].value_counts(normalize=True).round(3))   # class balance\nprint(df.isna().sum()[lambda s: s > 0])                       # missing values` },
      ],
    },
    {
      id: "baseline",
      title: "Baseline first",
      kicker: "The number to beat",
      icon: Scales,
      blocks: [
        { type: "p", text: "A **baseline** is the simplest reasonable prediction: the majority class, the average, “same as last week”. If a model can't beat it clearly, it isn't adding value. Run this end to end:" },
        { type: "code", code: `${LOAD}from sklearn.model_selection import train_test_split\nfrom sklearn.dummy import DummyClassifier\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.metrics import accuracy_score, recall_score\n\nX = df[["tenure_months", "support_tickets", "monthly_fee"]]\ny = df["churned"]\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)\n\nfor name, model in [("baseline (majority)", DummyClassifier(strategy="most_frequent")),\n                    ("logistic regression", LogisticRegression(max_iter=1000))]:\n    pred = model.fit(X_tr, y_tr).predict(X_te)\n    print(f"{name:20} accuracy {accuracy_score(y_te, pred):.2f}   recall {recall_score(y_te, pred):.2f}")` },
        {
          type: "predict",
          id: "baseline-acc",
          prompt: "90% of transactions are not fraud. What accuracy does “always predict not fraud” get?",
          options: ["10%", "50%", "90%", "0% — it never finds fraud"],
          answer: 2,
          explain: "**90%** — while catching zero fraud. That's why accuracy alone is misleading on imbalanced data; look at recall, precision and the baseline.",
        },
      ],
    },
    {
      id: "validation",
      title: "Validation and leakage",
      kicker: "An honest test",
      icon: Crosshair,
      blocks: [
        {
          type: "table",
          head: ["Split", "Used for"],
          rows: [["Train", "fitting the model"], ["Validation (or cross-validation)", "choosing features, models and hyperparameters"], ["Test", "one final, untouched estimate"]],
        },
        { type: "p", text: "**Leakage** is information in training that won't exist at prediction time — and it makes a model look great offline and fail in production." },
        { type: "list", items: ["A feature computed **after** the outcome (“number of cancellation emails sent”).", "Scaling or imputing with statistics from the **whole** dataset before splitting.", "Random splits on **time series** — the model peeks at the future.", "The same user appearing in train **and** test."] },
        { type: "callout", tone: "interview", text: "“Your model scores 0.99 AUC offline but poorly in production. Why?” → Suspect leakage first, then train/serve skew (features computed differently live) and distribution shift." },
      ],
    },
    {
      id: "deploy",
      title: "Deploy",
      kicker: "Where value starts",
      icon: RocketLaunch,
      blocks: [
        {
          type: "table",
          head: ["Pattern", "When", "Example"],
          rows: [["Batch", "predictions can be hours old", "nightly churn scores written to a table"], ["Online API", "needed per request, low latency", "fraud score at checkout (FastAPI + Docker)"], ["Streaming", "events arrive continuously", "real-time anomaly detection"], ["On device", "privacy or offline", "keyboard suggestions"]],
        },
        { type: "p", text: "Deployment brings software concerns: versioned models (a registry like MLflow), reproducible training, tests, latency budgets, rollbacks — and an A/B test to prove the model helps the business metric." },
      ],
    },
    {
      id: "monitor",
      title: "Monitor and retrain",
      kicker: "Models decay",
      icon: ChartLineDown,
      blocks: [
        { type: "p", text: "The world changes: new customers, new products, new fraud patterns. **Data drift** (inputs change) and **concept drift** (the input→output relationship changes) slowly erode quality." },
        { type: "code", code: `import numpy as np\n\nrng = np.random.default_rng(0)\ntrain_fee = rng.normal(900, 200, 5000)          # what the model saw\nlive_fee = rng.normal(1150, 220, 1000)          # this month's traffic\nshift = (live_fee.mean() - train_fee.mean()) / train_fee.std()\nprint(f"mean moved by {shift:.1f} standard deviations → {'ALERT: investigate / retrain' if abs(shift) > 1 else 'ok'}")` },
        { type: "callout", tone: "warn", title: "Also watch out for", items: ["Building a model before agreeing on the target and metric.", "No baseline — so no idea if the model helps.", "Tuning on the test set.", "Features that aren't available at prediction time.", "Shipping without monitoring or a retraining plan."] },
      ],
    },
  ],

  exercises: [
    {
      id: "majority_baseline",
      title: "majority_baseline",
      level: "Easy",
      prompt: "Write `majority_baseline(y)` returning the accuracy of always predicting the most common label, rounded to 3 decimals.",
      hint: "`collections.Counter(y).most_common(1)[0][1] / len(y)`",
      starter: `from collections import Counter\n\ndef majority_baseline(y):\n    pass`,
      solution: `from collections import Counter\n\ndef majority_baseline(y):\n    return round(Counter(y).most_common(1)[0][1] / len(y), 3)`,
      tests: [
        { call: "majority_baseline([0, 0, 0, 1])", expected: "0.75" },
        { call: "majority_baseline(['a', 'b', 'b', 'c', 'b', 'a'])", expected: "0.5" },
      ],
    },
    {
      id: "task_type",
      title: "task_type",
      level: "Easy",
      prompt: "Write `task_type(values)` returning `\"classification\"` if the target values are strings/bools, or integers with **at most 10** distinct values; otherwise `\"regression\"`.",
      hint: "Check `all(isinstance(v, (str, bool)) for v in values)`, then the int case with `len(set(values)) <= 10`.",
      starter: `def task_type(values):\n    pass`,
      solution: `def task_type(values):\n    if all(isinstance(v, (str, bool)) for v in values):\n        return "classification"\n    if all(isinstance(v, int) for v in values) and len(set(values)) <= 10:\n        return "classification"\n    return "regression"`,
      tests: [
        { call: "task_type([0, 1, 1, 0])", expected: "'classification'" },
        { call: "task_type(['cat', 'dog'])", expected: "'classification'" },
        { call: "task_type([1.5, 2.25, 10.0])", expected: "'regression'" },
        { call: "task_type(list(range(100)))", expected: "'regression'" },
      ],
    },
    {
      id: "split_sizes",
      title: "split_sizes",
      level: "Easy",
      prompt: "Write `split_sizes(n, test_frac=0.2)` returning `(train_n, test_n)` where `test_n = round(n * test_frac)`.",
      hint: "`test = round(n * test_frac)`; return `(n - test, test)`.",
      starter: `def split_sizes(n, test_frac=0.2):\n    pass`,
      solution: `def split_sizes(n, test_frac=0.2):\n    test = round(n * test_frac)\n    return n - test, test`,
      tests: [
        { call: "split_sizes(100)", expected: "(80, 20)" },
        { call: "split_sizes(7, 0.3)", expected: "(5, 2)" },
      ],
    },
    {
      id: "find_leaks",
      title: "find_leaks",
      level: "Medium",
      prompt: "`available` maps each feature to the day it becomes known. Write `find_leaks(available, predict_day)` returning a sorted list of features known **after** `predict_day` (those would leak).",
      hint: "`sorted(f for f, day in available.items() if day > predict_day)`",
      starter: `def find_leaks(available, predict_day):\n    pass`,
      solution: `def find_leaks(available, predict_day):\n    return sorted(f for f, day in available.items() if day > predict_day)`,
      tests: [
        { call: "find_leaks({'tenure': 0, 'tickets_last_30d': 0, 'refund_issued': 12, 'cancel_reason': 15}, 10)", expected: "['cancel_reason', 'refund_issued']" },
        { call: "find_leaks({'a': 1}, 5)", expected: "[]" },
      ],
    },
    {
      id: "drift_alert",
      title: "drift_alert",
      level: "Interview",
      prompt: "Write `drift_alert(train, live, k=1.0)` returning `True` when the mean of `live` differs from the mean of `train` by more than `k` training standard deviations (population std).",
      hint: "`abs(np.mean(live) - np.mean(train)) > k * np.std(train)` — wrap in `bool()`.",
      starter: `import numpy as np\n\ndef drift_alert(train, live, k=1.0):\n    pass`,
      solution: `import numpy as np\n\ndef drift_alert(train, live, k=1.0):\n    return bool(abs(np.mean(live) - np.mean(train)) > k * np.std(train))`,
      tests: [
        { call: "drift_alert([8, 10, 12], [10, 11, 9])", expected: "False" },
        { call: "drift_alert([8, 10, 12], [14, 15, 16])", expected: "True" },
        { call: "drift_alert([8, 10, 12], [14, 15, 16], k=5)", expected: "False" },
      ],
    },
  ],

  flashcards: [
    { q: "What are the stages of an ML project?", a: "Frame the problem → data and labels → baseline → features and models → validation → deployment → monitoring and retraining." },
    { q: "Why start with a baseline?", a: "It sets the number a model must beat; without it you can't tell whether the model adds value (e.g. 90% accuracy may equal always predicting the majority class)." },
    { q: "What is data leakage?", a: "Training on information that won't be available at prediction time (future data, target-derived features, statistics from the test set), giving inflated offline scores." },
    { q: "Batch vs online inference?", a: "Batch precomputes predictions on a schedule (cheap, can be stale); online computes per request (fresh, needs low latency and high availability)." },
    { q: "Data drift vs concept drift?", a: "Data drift: the input distribution changes. Concept drift: the relationship between inputs and the target changes. Both degrade models over time." },
    { q: "Why can a 0.99 AUC model fail in production?", a: "Leakage, train/serve skew, or distribution shift between training data and live traffic." },
  ],

  cheatsheet: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.dummy import DummyClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report

df = pd.read_csv("data/customers.csv").drop_duplicates("customer_id")
X, y = df[["tenure_months", "support_tickets", "monthly_fee"]], df["churned"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)
print("baseline acc:", round(DummyClassifier().fit(X_tr, y_tr).score(X_te, y_te), 2))
model = RandomForestClassifier(random_state=0).fit(X_tr, y_tr)
print(classification_report(y_te, model.predict(X_te), digits=2))`,

  resources: [
    { group: "Reading", label: "Google — Rules of Machine Learning", href: "https://developers.google.com/machine-learning/guides/rules-of-ml" },
    { group: "Course", label: "Made With ML — MLOps course", href: "https://madewithml.com/" },
    { group: "Reading", label: "Chip Huyen — Designing ML Systems (overview)", href: "https://huyenchip.com/books/" },
  ],
};

export default lesson;
