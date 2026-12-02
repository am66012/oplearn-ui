import { Lightbulb, ChartLineDown, GridFour, ListChecks, Scales, Table, Target } from "@phosphor-icons/react";

/**
 * Lesson: scikit-learn — accuracy, confusion matrix, precision/recall/F1, classification_report (macro/weighted),
 * mean_squared_error / RMSE / MAE vs a mean baseline, which metric for which job
 * Source: AMJ/classnotes/sklearn-metrics.md · checklist AMJ/docs/01-python-for-ml.md → "Scikit-learn API Pattern — P0"
 */
const LOAD = `import pandas as pd\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\n\ndf = pd.read_csv("data/customers.csv").drop_duplicates("customer_id")\nX = df[["tenure_months", "monthly_fee", "support_tickets", "satisfaction"]]\ny = df["churned"]\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)\npipe = Pipeline([("imp", SimpleImputer(strategy="median")), ("sc", StandardScaler()), ("clf", LogisticRegression(max_iter=1000))])\npred = pipe.fit(X_train, y_train).predict(X_test)\n`;

const lesson = {
  id: "sklearn-metrics",
  phaseId: "python-for-ml",
  title: "scikit-learn: Metrics",
  subtitle: "accuracy_score, classification_report, mean_squared_error — and when each lies",
  minutes: 40,
  source: "AMJ/classnotes/sklearn-metrics.md",
  why: ["reporting any model honestly", "imbalanced classification", "regression baselines", "“is 95% accuracy good?” questions"],
  outcomes: [
    "Explain why accuracy fails on imbalanced data",
    "Derive precision, recall and F1 from a confusion matrix",
    "Read a `classification_report`, including macro vs weighted averages",
    "Report RMSE and MAE **against a mean baseline**",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Why the metric matters",
      kicker: "Turning “is it good?” into a number",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "A metric turns “is the model good?” into a number — and the wrong one hides real problems (95% accuracy that never finds fraud). The metric should reflect the **business cost** of each kind of mistake, and every number should be compared with a **simple baseline**." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["5 · Classical ML", "choosing and optimizing metrics; ROC and PR curves"], ["6 · Deep learning", "validation metrics tracked per epoch"], ["10 · System design", "offline metrics vs online A/B-test metrics"], ["Interviews", "precision vs recall and imbalanced data — asked constantly"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Classification: accuracy only when classes are balanced; otherwise precision, recall, F1, PR-AUC.", "Regression: RMSE (same units as `y`) and MAE, compared with predicting the mean.", "Always state the baseline next to your number.", "Choose decision thresholds on validation data, never the test set."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["`ConfusionMatrixDisplay.from_predictions(y_true, y_pred)` plots a confusion matrix in one line.", "Rare positives: prefer `average_precision_score` (PR-AUC); ROC-AUC can look rosy.", "Log `classification_report(output_dict=True)`; read the printed version.", "Pass `scoring=` to `cross_val_score` / `GridSearchCV` to optimize the metric you actually care about.", "Small test sets: report the CV spread or a confidence interval, not one number."] },
        { type: "callout", tone: "interview", text: "“Your fraud model has 99% accuracy. Good?” → Not necessarily: with 1% fraud, always predicting “no fraud” scores 99%. Check precision and recall on the fraud class and PR-AUC against that baseline." },
      ],
    },
    {
      id: "accuracy",
      title: "Accuracy",
      kicker: "Fine when balanced, misleading when not",
      icon: Target,
      blocks: [
        { type: "code", code: `from sklearn.metrics import accuracy_score, recall_score\n\ny_true = [0] * 95 + [1] * 5\nalways_zero = [0] * 100\nprint("accuracy:", accuracy_score(y_true, always_zero))      # 0.95\nprint("recall:  ", recall_score(y_true, always_zero))        # finds nobody` },
        { type: "p", text: "Accuracy is the fraction of correct labels. Use it when classes are close to balanced **and** both mistakes cost about the same. Otherwise lead with per-class precision and recall, F1, average precision or ROC AUC — still computing accuracy, just not quoting it alone." },
      ],
    },
    {
      id: "confusion",
      title: "The confusion matrix",
      kicker: "TN, FP, FN, TP",
      icon: GridFour,
      blocks: [
        { type: "table", head: ["", "Predicted 0", "Predicted 1"], rows: [["**True 0**", "TN", "FP"], ["**True 1**", "FN", "TP"]] },
        { type: "list", items: ["**Precision** = TP / (TP + FP) — of the rows you flagged, how many were right.", "**Recall** = TP / (TP + FN) — of the real positives, how many you found.", "**F1** = harmonic mean of the two — low if either is low."] },
        { type: "code", code: `${LOAD}from sklearn.metrics import confusion_matrix, precision_score, recall_score, f1_score\n\ntn, fp, fn, tp = confusion_matrix(y_test, pred).ravel()\nprint(f"TN={tn} FP={fp} FN={fn} TP={tp}")\nprint("precision", round(tp / (tp + fp), 3), "=", round(precision_score(y_test, pred), 3))\nprint("recall   ", round(tp / (tp + fn), 3), "=", round(recall_score(y_test, pred), 3))\nprint("f1       ", round(f1_score(y_test, pred), 3))` },
        {
          type: "predict",
          id: "fraud",
          prompt: "A fraud model has **precision 0.90, recall 0.10**. What is it doing?",
          options: ["Flagging almost everyone", "Flagging very few cases, mostly correctly, and missing most fraud", "Random guessing", "It's an excellent model"],
          answer: 1,
          explain: "High precision, low recall: it's **cautious** — the few it flags are usually fraud, but it misses 90% of fraud. Whether that's acceptable depends on the cost of a miss vs a false alarm (and how many cases investigators can handle).",
        },
      ],
    },
    {
      id: "report",
      title: "classification_report",
      kicker: "Per class, plus averages",
      icon: Table,
      blocks: [
        { type: "code", code: `${LOAD}from sklearn.metrics import classification_report\n\nprint(classification_report(y_test, pred, digits=3))\nreport = classification_report(y_test, pred, output_dict=True)\nprint("positive-class F1:", round(report["1"]["f1-score"], 3), "| macro F1:", round(report["macro avg"]["f1-score"], 3), "| weighted F1:", round(report["weighted avg"]["f1-score"], 3))` },
        { type: "table", head: ["Row", "Meaning"], rows: [["`macro avg`", "unweighted mean of per-class scores — the rare class counts as much as the common one"], ["`weighted avg`", "weighted by support — the big class dominates, can look like accuracy"], ["`support`", "how many true rows of that class"]] },
        { type: "callout", tone: "interview", text: "“The positive class is 3% of rows — which lines do you talk about?” → The **positive class row** (precision, recall, F1) and the **macro average**. Don't lead with accuracy or the weighted average." },
        { type: "callout", tone: "tip", text: "`output_dict=True` is what you log; the printed string is what you read. `digits=3` avoids looking more precise than a small test set deserves." },
      ],
    },
    {
      id: "regression",
      title: "Regression: MSE, RMSE, MAE",
      kicker: "Always beat the mean",
      icon: ChartLineDown,
      blocks: [
        { type: "code", code: `import numpy as np, pandas as pd\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.linear_model import LinearRegression\nfrom sklearn.metrics import mean_squared_error, mean_absolute_error\n\ndf = pd.read_csv("data/customers.csv").drop_duplicates("customer_id")\nX, y = df[["tenure_months", "support_tickets"]], df["monthly_fee"]     # predict the fee\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42)\npred = LinearRegression().fit(X_train, y_train).predict(X_test)\nbaseline = np.full(len(y_test), y_train.mean())        # TRAINING mean, not test mean\n\nfor name, p in [("model", pred), ("mean baseline", baseline)]:\n    rmse = mean_squared_error(y_test, p) ** 0.5\n    print(f"{name:14} RMSE ₹{rmse:6.0f}   MAE ₹{mean_absolute_error(y_test, p):6.0f}")` },
        { type: "list", items: ["**MSE** — average squared error; punishes big misses; unit is “target squared”.", "**RMSE** — √MSE, same unit as the target. In recent sklearn: `mean_squared_error(...) ** 0.5` or `root_mean_squared_error`.", "**MAE** — average absolute error; easier to say (“off by about ₹300”), less driven by a few huge misses.", "A model that doesn't clearly beat “always predict the training mean” hasn't earned its complexity. This one barely wins on RMSE and loses on MAE — tenure and tickets don't explain the fee; the **plan** does."] },
      ],
    },
    {
      id: "which",
      title: "Which metric for which job",
      kicker: "Match the metric to the cost",
      icon: Scales,
      blocks: [
        { type: "table", head: ["Problem", "Quote this", "Avoid quoting alone"], rows: [["Balanced classes, equal costs", "accuracy, macro F1", "—"], ["Rare positive class", "precision & recall of class 1, F1, PR AUC", "accuracy, weighted F1"], ["Ranked scores, threshold later", "ROC AUC or average precision", "accuracy at 0.5"], ["Regression", "RMSE and MAE vs a mean baseline", "accuracy"]] },
        { type: "callout", tone: "info", text: "ROC AUC can look healthy on a rare class while precision at your real threshold is poor. If you'll act on hard labels, read precision and recall **at that threshold**." },
      ],
    },
    {
      id: "pitfalls",
      title: "Pitfalls",
      kicker: "Reporting mistakes",
      icon: ListChecks,
      blocks: [
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Swapping `y_true` and `y_pred` (precision and recall swap).", "Accuracy on a 99%-negative test set.", "Reading only the weighted average.", "A regression baseline built from the **test** labels' mean.", "Tuning a threshold on the test set until F1 peaks.", "Saying “the precision” without macro or weighted."] },
      ],
    },
  ],

  exercises: [
    {
      id: "confusion_counts",
      title: "confusion_counts",
      level: "Easy",
      prompt: "Write `confusion_counts(y_true, y_pred)` for 0/1 labels returning a dict `{\"tn\": …, \"fp\": …, \"fn\": …, \"tp\": …}` of ints.",
      hint: "`tn, fp, fn, tp = confusion_matrix(y_true, y_pred, labels=[0, 1]).ravel()`",
      starter: `from sklearn.metrics import confusion_matrix\n\ndef confusion_counts(y_true, y_pred):\n    pass`,
      solution: `from sklearn.metrics import confusion_matrix\n\ndef confusion_counts(y_true, y_pred):\n    tn, fp, fn, tp = confusion_matrix(y_true, y_pred, labels=[0, 1]).ravel()\n    return {"tn": int(tn), "fp": int(fp), "fn": int(fn), "tp": int(tp)}`,
      tests: [
        { call: "confusion_counts([0, 0, 1, 1, 1], [0, 1, 1, 0, 1])", expected: "{'tn': 1, 'fp': 1, 'fn': 1, 'tp': 2}" },
        { call: "confusion_counts([0, 0], [0, 0])", expected: "{'tn': 2, 'fp': 0, 'fn': 0, 'tp': 0}", label: "works when a class is absent" },
      ],
    },
    {
      id: "positive_f1",
      title: "report_scores",
      level: "Easy",
      prompt: "Write `report_scores(y_true, y_pred)` returning `(positive_f1, macro_f1, weighted_f1)` from `classification_report(..., output_dict=True)`, each rounded to 3 decimals. The positive class is `1`.",
      hint: "Keys: `report[\"1\"][\"f1-score\"]`, `report[\"macro avg\"][\"f1-score\"]`, `report[\"weighted avg\"][\"f1-score\"]`.",
      starter: `from sklearn.metrics import classification_report\n\ndef report_scores(y_true, y_pred):\n    pass`,
      solution: `from sklearn.metrics import classification_report\n\ndef report_scores(y_true, y_pred):\n    r = classification_report(y_true, y_pred, output_dict=True)\n    return round(r["1"]["f1-score"], 3), round(r["macro avg"]["f1-score"], 3), round(r["weighted avg"]["f1-score"], 3)`,
      tests: [
        { call: "report_scores([0] * 8 + [1] * 2, [0] * 8 + [1, 0])", expected: "(0.667, 0.804, 0.886)", label: "weighted F1 looks much better than the positive class" },
      ],
    },
    {
      id: "rmse_vs_baseline",
      title: "rmse_vs_baseline",
      level: "Medium",
      prompt: "Write `rmse_vs_baseline(y_train, y_test, y_pred)` returning `(model_rmse, baseline_rmse)` rounded to 2 decimals, where the baseline predicts the **training** mean for every test row.",
      hint: "`baseline = [np.mean(y_train)] * len(y_test)`; RMSE = `mean_squared_error(...) ** 0.5`.",
      starter: `import numpy as np\nfrom sklearn.metrics import mean_squared_error\n\ndef rmse_vs_baseline(y_train, y_test, y_pred):\n    pass`,
      solution: `import numpy as np\nfrom sklearn.metrics import mean_squared_error\n\ndef rmse_vs_baseline(y_train, y_test, y_pred):\n    baseline = [float(np.mean(y_train))] * len(y_test)\n    model = mean_squared_error(y_test, y_pred) ** 0.5\n    base = mean_squared_error(y_test, baseline) ** 0.5\n    return round(float(model), 2), round(float(base), 2)`,
      tests: [
        { call: "rmse_vs_baseline([10, 20, 30], [12, 28], [13, 27])", expected: "(1.0, 8.0)", label: "baseline uses the training mean 20" },
      ],
    },
    {
      id: "mae",
      title: "mae_by_hand",
      level: "Medium",
      prompt: "Write `mae_by_hand(y_true, y_pred)` computing the mean absolute error **without** sklearn, as a float rounded to 3 decimals.",
      hint: "`sum(abs(t - p) for t, p in zip(y_true, y_pred)) / len(y_true)`",
      starter: `def mae_by_hand(y_true, y_pred):\n    pass`,
      solution: `def mae_by_hand(y_true, y_pred):\n    return round(float(sum(abs(t - p) for t, p in zip(y_true, y_pred)) / len(y_true)), 3)`,
      tests: [
        { call: "mae_by_hand([3, -0.5, 2, 7], [2.5, 0.0, 2, 8])", expected: "0.5" },
        { call: "mae_by_hand([1, 2], [1, 2])", expected: "0.0" },
      ],
    },
    {
      id: "pick_metric",
      title: "pick_metric",
      level: "Interview",
      prompt: "Write `pick_metric(task, positive_rate=None)`: return `\"rmse\"` for `task == \"regression\"`; for `\"classification\"` return `\"f1\"` when `positive_rate` is below 0.2 or above 0.8, else `\"accuracy\"`.",
      hint: "Handle regression first; then check `positive_rate < 0.2 or positive_rate > 0.8`.",
      starter: `def pick_metric(task, positive_rate=None):\n    pass`,
      solution: `def pick_metric(task, positive_rate=None):\n    if task == "regression":\n        return "rmse"\n    if positive_rate < 0.2 or positive_rate > 0.8:\n        return "f1"\n    return "accuracy"`,
      tests: [
        { call: "pick_metric('regression')", expected: "'rmse'" },
        { call: "pick_metric('classification', 0.03)", expected: "'f1'" },
        { call: "pick_metric('classification', 0.45)", expected: "'accuracy'" },
      ],
    },
  ],

  flashcards: [
    { q: "Why is accuracy misleading on imbalanced data?", a: "Predicting the majority class every time scores high (95% on a 5% positive set) while finding no positives." },
    { q: "Precision vs recall?", a: "Precision: of predicted positives, the share that are correct. Recall: of actual positives, the share found." },
    { q: "Macro vs weighted average?", a: "Macro: unweighted mean across classes (rare class counts equally). Weighted: by support, so the large class dominates." },
    { q: "Why compare RMSE to a mean baseline?", a: "RMSE alone doesn't say if an error is good; beating “predict the training mean” shows the model adds value." },
    { q: "MSE vs RMSE vs MAE?", a: "MSE squares errors (unit²), RMSE is its root (target unit), MAE averages absolute errors (robust, easy to explain)." },
    { q: "Precision 0.90, recall 0.10 for fraud — what's happening?", a: "The model flags few cases, mostly correctly, but misses most fraud; the business cost of misses vs false alarms decides if that's OK." },
  ],

  cheatsheet: `import numpy as np, pandas as pd
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, mean_squared_error, mean_absolute_error

y_true = [0, 0, 0, 0, 1, 1, 1, 0, 0, 1]
y_pred = [0, 0, 1, 0, 1, 0, 1, 0, 0, 1]
print("accuracy", accuracy_score(y_true, y_pred))
print(confusion_matrix(y_true, y_pred))
print(classification_report(y_true, y_pred, digits=3))

yt, yp, train_mean = np.array([3.0, 5.0, 8.0]), np.array([2.5, 5.5, 7.0]), 5.0
print("RMSE", mean_squared_error(yt, yp) ** 0.5, " MAE", mean_absolute_error(yt, yp),
      " baseline RMSE", mean_squared_error(yt, np.full(3, train_mean)) ** 0.5)`,

  resources: [
    { group: "Official docs", label: "Metrics and scoring", href: "https://scikit-learn.org/stable/modules/model_evaluation.html" },
    { group: "Official docs", label: "classification_report", href: "https://scikit-learn.org/stable/modules/generated/sklearn.metrics.classification_report.html" },
    { group: "Official docs", label: "mean_squared_error", href: "https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_squared_error.html" },
  ],
};

export default lesson;
