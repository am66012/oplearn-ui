import { Brain, ChartLine, GitBranch, Gauge, Mountains, Target } from "@phosphor-icons/react";

/**
 * Lesson: Core ideas every ML engineer knows — learning types, overfitting & bias–variance, loss & gradient descent,
 * metrics, classical vs deep learning vs LLMs
 * Source: AMJ/docs/02-math-and-statistics.md, 05-classical-ml.md, 06-deep-learning-pytorch.md, 08-llms-and-genai.md (overview level)
 */
const lesson = {
  id: "ml-essentials",
  phaseId: "ai-role",
  title: "Core Ideas Every ML Engineer Knows",
  subtitle: "Learning types, overfitting, gradient descent, metrics and model families",
  minutes: 45,
  source: "AMJ/docs/05-classical-ml.md",
  why: ["every later phase builds on these", "ML fundamentals interview round", "explaining models to non-ML colleagues", "choosing the right tool for a problem"],
  outcomes: [
    "Tell supervised, unsupervised and reinforcement learning apart",
    "Explain overfitting and the bias–variance trade-off with a picture",
    "Describe a loss function and how gradient descent minimizes it",
    "Pick metrics beyond accuracy, and choose between classical ML, deep learning and LLMs",
  ],

  sections: [
    {
      id: "types",
      title: "Three kinds of learning",
      kicker: "Supervised, unsupervised, reinforcement",
      icon: GitBranch,
      blocks: [
        {
          type: "table",
          head: ["Type", "Learns from", "Examples"],
          rows: [
            ["**Supervised**", "inputs with known answers (labels)", "churn prediction, price regression, image classification"],
            ["**Unsupervised**", "inputs only — finds structure", "customer segments (clustering), anomaly detection, embeddings"],
            ["**Self-supervised**", "labels made from the data itself", "LLM pre-training: predict the next word"],
            ["**Reinforcement**", "rewards from actions in an environment", "game playing, robotics, RLHF for chat models"],
          ],
        },
        { type: "p", text: "Most industry ML is **supervised**: you have historical examples with outcomes and want to predict the outcome for new cases." },
      ],
    },
    {
      id: "overfitting",
      title: "Overfitting and bias–variance",
      kicker: "Memorizing vs learning",
      icon: ChartLine,
      blocks: [
        { type: "p", text: "A model that's too simple misses the pattern (**underfitting, high bias**). One that's too flexible memorizes noise (**overfitting, high variance**): great on training data, worse on new data. Fit polynomials of growing degree and watch the test error:" },
        { type: "code", code: `import numpy as np\nimport matplotlib.pyplot as plt\n\nrng = np.random.default_rng(0)\nx = np.sort(rng.uniform(0, 1, 30)); y = np.sin(2 * np.pi * x) + rng.normal(0, 0.25, 30)\nx_te = np.sort(rng.uniform(0, 1, 200)); y_te = np.sin(2 * np.pi * x_te) + rng.normal(0, 0.25, 200)\n\ngrid = np.linspace(0, 1, 200)\nplt.figure(figsize=(9, 3))\nfor i, deg in enumerate([1, 4, 15], 1):\n    coefs = np.polyfit(x, y, deg)\n    tr = np.mean((np.polyval(coefs, x) - y) ** 2); te = np.mean((np.polyval(coefs, x_te) - y_te) ** 2)\n    print(f"degree {deg:2}: train MSE {tr:.3f}   test MSE {te:.3f}")\n    plt.subplot(1, 3, i); plt.scatter(x, y, s=10); plt.plot(grid, np.clip(np.polyval(coefs, grid), -2, 2), color="#ef4444")\n    plt.title(f"degree {deg}"); plt.ylim(-2, 2)\nplt.tight_layout()` },
        { type: "callout", tone: "interview", text: "“How do you fight overfitting?” → More data, simpler models, **regularization** (L1/L2, dropout), early stopping, and cross-validation to choose complexity. Diagnose by comparing training vs validation error." },
      ],
    },
    {
      id: "gradient",
      title: "Loss and gradient descent",
      kicker: "How models learn",
      icon: Mountains,
      blocks: [
        { type: "p", text: "Training = choosing parameters that make a **loss** (error) small. **Gradient descent** repeatedly nudges each parameter opposite to the gradient — downhill. Every neural network trains this way." },
        { type: "code", code: `import numpy as np\n\nx = np.array([0, 1, 2, 3, 4], dtype=float)\ny = 2 * x + 1                       # the truth: w = 2, b = 1\nw, b, lr = 0.0, 0.0, 0.05\nfor step in range(1, 1001):\n    pred = w * x + b\n    grad_w = 2 * np.mean((pred - y) * x)      # d(MSE)/dw\n    grad_b = 2 * np.mean(pred - y)            # d(MSE)/db\n    w, b = w - lr * grad_w, b - lr * grad_b\n    if step in (1, 10, 100, 1000):\n        print(f"step {step:4}: w={w:.3f} b={b:.3f} loss={np.mean((pred - y) ** 2):.4f}")` },
        {
          type: "predict",
          id: "lr",
          prompt: "What usually happens if the learning rate is **much too large**?",
          options: ["Training is slower but more accurate", "The loss bounces around or blows up", "Nothing changes", "The model underfits on purpose"],
          answer: 1,
          explain: "Steps overshoot the minimum, so the loss **oscillates or diverges** (often to `nan`). Too small, and training crawls. Try `lr = 0.2` in the code above.",
        },
      ],
    },
    {
      id: "metrics",
      title: "Metrics beyond accuracy",
      kicker: "Match the metric to the cost",
      icon: Target,
      blocks: [
        {
          type: "table",
          head: ["Metric", "Question", "Use when"],
          rows: [
            ["Precision", "of the flagged, how many were right?", "false alarms are costly (spam filter)"],
            ["Recall", "of the real positives, how many did we catch?", "misses are costly (fraud, disease)"],
            ["F1", "balance of precision and recall", "one number for imbalanced classes"],
            ["ROC-AUC", "how well scores rank positives above negatives", "comparing models before picking a threshold"],
            ["MAE / RMSE", "typical size of a numeric error", "regression; RMSE punishes big errors more"],
          ],
        },
        { type: "code", code: `from sklearn.metrics import precision_score, recall_score, f1_score, accuracy_score\n\ny_true = [0, 0, 0, 0, 0, 0, 0, 1, 1, 1]\ny_pred = [0, 0, 0, 0, 0, 0, 1, 1, 0, 0]\nprint("accuracy ", accuracy_score(y_true, y_pred))\nprint("precision", round(precision_score(y_true, y_pred), 2))\nprint("recall   ", round(recall_score(y_true, y_pred), 2))\nprint("f1       ", round(f1_score(y_true, y_pred), 2))` },
      ],
    },
    {
      id: "families",
      title: "Classical ML, deep learning, LLMs",
      kicker: "Pick the right family",
      icon: Brain,
      blocks: [
        {
          type: "table",
          head: ["Family", "Best for", "Examples"],
          rows: [
            ["Classical ML", "tabular data, small–medium datasets, need for explanations", "logistic regression, random forest, gradient boosting (XGBoost/LightGBM)"],
            ["Deep learning", "images, audio, text, very large datasets", "CNNs, transformers in PyTorch"],
            ["LLMs / foundation models", "language tasks, little labeled data, fast prototypes", "RAG over documents, fine-tuned classifiers, agents"],
          ],
        },
        { type: "callout", tone: "tip", text: "On **tabular** business data, gradient-boosted trees are usually the strongest starting point — and much cheaper than deep learning. Reach for deep learning when the data is unstructured." },
      ],
    },
    {
      id: "math",
      title: "How much math?",
      kicker: "Enough to reason, not to publish",
      icon: Gauge,
      blocks: [
        { type: "list", items: ["**Linear algebra**: vectors, matrices, dot products — how data and weights are stored and combined.", "**Calculus**: derivatives and the chain rule — why gradient descent and backpropagation work.", "**Probability & statistics**: distributions, expectation, Bayes, hypothesis tests — uncertainty and evaluation.", "You don't need proofs; you need to **explain** these ideas and spot when results don't make sense."] },
        { type: "callout", tone: "warn", title: "Also watch out for", items: ["Reporting accuracy on imbalanced data.", "Judging a model by training error.", "Using deep learning on a small tabular dataset by default.", "Choosing a metric that ignores the business cost of errors.", "A learning rate that makes the loss explode."] },
      ],
    },
  ],

  exercises: [
    {
      id: "accuracy",
      title: "accuracy",
      level: "Easy",
      prompt: "Write `accuracy(y_true, y_pred)` returning the share of positions where they match, rounded to 3 decimals.",
      hint: "`sum(t == p for t, p in zip(y_true, y_pred)) / len(y_true)`",
      starter: `def accuracy(y_true, y_pred):\n    pass`,
      solution: `def accuracy(y_true, y_pred):\n    return round(sum(t == p for t, p in zip(y_true, y_pred)) / len(y_true), 3)`,
      tests: [
        { call: "accuracy([1, 0, 1, 1], [1, 0, 0, 1])", expected: "0.75" },
        { call: "accuracy([0, 0, 0], [0, 0, 0])", expected: "1.0" },
      ],
    },
    {
      id: "mse",
      title: "mse",
      level: "Easy",
      prompt: "Write `mse(y_true, y_pred)` returning the mean squared error as a float rounded to 3 decimals.",
      hint: "`sum((t - p) ** 2 for t, p in zip(...)) / len(y_true)`",
      starter: `def mse(y_true, y_pred):\n    pass`,
      solution: `def mse(y_true, y_pred):\n    return round(float(sum((t - p) ** 2 for t, p in zip(y_true, y_pred)) / len(y_true)), 3)`,
      tests: [
        { call: "mse([1, 2, 3], [1, 2, 3])", expected: "0.0" },
        { call: "mse([1, 2, 3], [2, 2, 5])", expected: "1.667" },
      ],
    },
    {
      id: "precision_recall",
      title: "precision_recall",
      level: "Medium",
      prompt: "Write `precision_recall(y_true, y_pred)` for 0/1 labels, returning `(precision, recall)` rounded to 3 decimals. Use `0.0` when a denominator is zero.",
      hint: "Count TP, FP, FN; precision = TP / (TP + FP), recall = TP / (TP + FN).",
      starter: `def precision_recall(y_true, y_pred):\n    pass`,
      solution: `def precision_recall(y_true, y_pred):\n    tp = sum(t == 1 and p == 1 for t, p in zip(y_true, y_pred))\n    fp = sum(t == 0 and p == 1 for t, p in zip(y_true, y_pred))\n    fn = sum(t == 1 and p == 0 for t, p in zip(y_true, y_pred))\n    precision = tp / (tp + fp) if tp + fp else 0.0\n    recall = tp / (tp + fn) if tp + fn else 0.0\n    return round(precision, 3), round(recall, 3)`,
      tests: [
        { call: "precision_recall([0, 0, 0, 0, 0, 0, 0, 1, 1, 1], [0, 0, 0, 0, 0, 0, 1, 1, 0, 0])", expected: "(0.5, 0.333)" },
        { call: "precision_recall([1, 0], [0, 0])", expected: "(0.0, 0.0)" },
      ],
    },
    {
      id: "fit_line_gd",
      title: "fit_line_gd",
      level: "Interview",
      prompt: "Write `fit_line_gd(xs, ys, lr=0.05, steps=5000)` that fits `y = w·x + b` by gradient descent on MSE, starting from `w = b = 0`, and returns `(w, b)` rounded to 2 decimals.",
      hint: "Each step: `pred = w*x + b`; `grad_w = 2*mean((pred - y)*x)`; `grad_b = 2*mean(pred - y)`; update both at once.",
      starter: `import numpy as np\n\ndef fit_line_gd(xs, ys, lr=0.05, steps=5000):\n    pass`,
      solution: `import numpy as np\n\ndef fit_line_gd(xs, ys, lr=0.05, steps=5000):\n    x, y = np.asarray(xs, dtype=float), np.asarray(ys, dtype=float)\n    w = b = 0.0\n    for _ in range(steps):\n        pred = w * x + b\n        w, b = w - lr * 2 * np.mean((pred - y) * x), b - lr * 2 * np.mean(pred - y)\n    return round(float(w), 2), round(float(b), 2)`,
      tests: [
        { call: "fit_line_gd([0, 1, 2, 3, 4], [1, 3, 5, 7, 9])", expected: "(2.0, 1.0)" },
        { call: "fit_line_gd([0, 1, 2, 3], [5, 4, 3, 2])", expected: "(-1.0, 5.0)" },
      ],
    },
  ],

  flashcards: [
    { q: "Supervised vs unsupervised learning?", a: "Supervised learns from labeled examples to predict a target; unsupervised finds structure (clusters, embeddings, anomalies) without labels." },
    { q: "What is the bias–variance trade-off?", a: "Simple models underfit (high bias); very flexible ones overfit (high variance). Choose complexity that minimizes validation error." },
    { q: "How does gradient descent work?", a: "Compute the gradient of the loss with respect to each parameter and step in the opposite direction, scaled by the learning rate, repeatedly." },
    { q: "Precision vs recall?", a: "Precision: of predicted positives, how many are right. Recall: of actual positives, how many were found. Trade off via the decision threshold." },
    { q: "When classical ML vs deep learning?", a: "Classical (especially gradient boosting) for tabular data and smaller datasets; deep learning for images, audio, text and very large datasets." },
    { q: "How do you fight overfitting?", a: "More data, simpler models, regularization (L1/L2, dropout), early stopping, and cross-validation." },
  ],

  cheatsheet: `import numpy as np
from sklearn.metrics import precision_score, recall_score, f1_score

# gradient descent on y = 2x + 1
x = np.arange(5.0); y = 2 * x + 1; w = b = 0.0
for _ in range(2000):
    p = w * x + b
    w, b = w - 0.05 * 2 * np.mean((p - y) * x), b - 0.05 * 2 * np.mean(p - y)
print("w, b =", round(w, 2), round(b, 2))

t, pr = [0, 0, 1, 1, 1], [0, 1, 1, 0, 1]
print("P/R/F1:", precision_score(t, pr), round(recall_score(t, pr), 2), round(f1_score(t, pr), 2))`,

  resources: [
    { group: "Course", label: "Andrew Ng — ML Specialization", href: "https://www.coursera.org/specializations/machine-learning-introduction" },
    { group: "Reading", label: "Google ML Crash Course", href: "https://developers.google.com/machine-learning/crash-course" },
    { group: "Video", label: "3Blue1Brown — neural networks series", href: "https://www.3blue1brown.com/topics/neural-networks" },
  ],
};

export default lesson;
