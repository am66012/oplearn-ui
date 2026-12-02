import { Brain, ChalkboardTeacher, CheckSquare, MapTrifold, NotePencil, PencilSimpleLine } from "@phosphor-icons/react";

/**
 * Milestone guide: Math practice — P0 (no graded exercises; ML math map, MSE gradient derivation, by-hand stats,
 * PCA in two sentences, five probability word problems, whiteboard explanations)
 * Source: AMJ/classnotes/math-practice.md · checklist AMJ/docs/02-math-and-statistics.md → "Practice Milestones"
 */
const lesson = {
  id: "math-practice",
  phaseId: "math-and-statistics",
  title: "Milestone: Math Practice",
  subtitle: "Derive, compute by hand, and explain out loud — interview-ready math",
  minutes: 30,
  source: "AMJ/classnotes/math-practice.md",
  why: ["whiteboard rounds", "explaining models to non-specialists", "checking your own code's math", "tying Phase 2 together"],
  outcomes: [
    "Map each Phase 2 topic to where it appears in ML",
    "Derive the MSE gradient for linear regression by hand",
    "Compute mean, variance, covariance and correlation for a small dataset on paper",
    "Solve classic probability word problems and explain PCA, Naive Bayes, L1/L2 and gradient descent simply",
  ],

  sections: [
    {
      id: "map",
      title: "The ML math map",
      kicker: "Where each topic shows up",
      icon: MapTrifold,
      blocks: [
        { type: "table", head: ["Topic", "Where it appears in ML"], rows: [["Vectors, dot products, matrices", "features, embeddings, every layer `Wx + b`"], ["Eigenvectors / PCA", "dimensionality reduction, visualization"], ["Derivatives, gradients, chain rule", "gradient descent, backpropagation"], ["Convexity, learning rate, Adam", "training stability and speed"], ["Bayes, conditional probability", "Naive Bayes, precision/recall, calibration"], ["Distributions, CLT", "noise models, initialization, confidence intervals"], ["Descriptive stats, correlation", "EDA, scaling, feature selection, leakage checks"], ["Hypothesis tests, A/B tests", "comparing models, shipping changes"]] },
        { type: "callout", tone: "tip", text: "Do every exercise below **on paper first**, then check with the code. Interviewers care about the reasoning, not the arithmetic speed." },
      ],
    },
    {
      id: "derive",
      title: "Derive the MSE gradient",
      kicker: "Linear regression by hand",
      icon: PencilSimpleLine,
      blocks: [
        { type: "p", text: "For one example, prediction `ŷ = wx + b`, error `e = ŷ − y`, loss `L = ½e²` (the ½ keeps the algebra clean). Chain rule: `∂L/∂w = e·x`, `∂L/∂b = e`. Over n examples with MSE, average those terms." },
        { type: "p", text: "**Try it**: x = 2, y = 5, w = 1, b = 0 → ŷ = 2, e = −3, so `∂L/∂w = −3·2 = −6` and `∂L/∂b = −3`. Negative gradients mean the prediction is too low: increasing w and b reduces the loss. (Without the ½, both gradients double — say which convention you use.)" },
        { type: "code", code: `x, y, w, b = 2.0, 5.0, 1.0, 0.0\ne = w * x + b - y\nprint("L = ½e²  → dL/dw =", e * x, " dL/db =", e)\n\n# numerical check with a tiny nudge\neps = 1e-6\nL = lambda w, b: 0.5 * (w * x + b - y) ** 2\nprint("numerical dL/dw  ≈", round((L(w + eps, b) - L(w - eps, b)) / (2 * eps), 4))` },
      ],
    },
    {
      id: "by-hand",
      title: "Statistics by hand",
      kicker: "x = [1, 2, 3, 4, 5], y = [2, 4, 5, 4, 6]",
      icon: NotePencil,
      blocks: [
        { type: "list", ordered: true, items: ["Means: x̄ = 3, ȳ = 4.2.", "Population variances: Var(x) = 2, Var(y) = 1.76.", "Covariance: average of (x − x̄)(y − ȳ) = 1.6.", "Correlation: r = 1.6 / √(2 · 1.76) ≈ 0.85 — strong positive linear relationship.", "Regression slope: cov / Var(x) = 0.8; intercept = ȳ − 0.8·x̄ = 1.8."] },
        { type: "code", code: `import numpy as np\n\nx = np.array([1, 2, 3, 4, 5]); y = np.array([2, 4, 5, 4, 6])\ncov = np.mean((x - x.mean()) * (y - y.mean()))\nprint("means", x.mean(), y.mean(), "| variances", x.var(), round(y.var(), 2), "| cov", round(cov, 2))\nprint("r =", round(cov / (x.std() * y.std()), 3), "| slope =", round(cov / x.var(), 2), "| intercept =", round(y.mean() - cov / x.var() * x.mean(), 2))` },
      ],
    },
    {
      id: "word-problems",
      title: "Five probability word problems",
      kicker: "Solve, then check",
      icon: Brain,
      blocks: [
        { type: "table", head: ["", "Problem", "Answer"], rows: [["A", "3 red and 2 blue balls; draw one without replacing it. P(second is red | first was blue)?", "3 red, 1 blue left → **3/4**"], ["B", "Prevalence 2%, sensitivity 95%, false-positive rate 10%. P(disease | +)?", "0.019 / 0.117 ≈ **0.162**"], ["C", "P(A) = 0.3, P(B) = 0.4, P(A∩B) = 0.12. Independent?", "0.3 × 0.4 = 0.12 → **yes**"], ["D", "Machine A makes 70% of parts (1% defective), machine B 30% (3% defective). P(defect)?", "0.007 + 0.009 = **0.016**"], ["E", "A part is defective. P(it came from A)?", "0.007 / 0.016 = **0.4375**"]] },
        { type: "code", code: `from fractions import Fraction as F

print("A:", F(3, 4))
print("B:", round(0.95 * 0.02 / (0.95 * 0.02 + 0.10 * 0.98), 3))
print("C: independent?", abs(0.3 * 0.4 - 0.12) < 1e-12)
p_def = 0.7 * 0.01 + 0.3 * 0.03
print("D:", round(p_def, 4))
print("E: P(A | defect) =", round(0.7 * 0.01 / p_def, 4))` },
        { type: "callout", tone: "info", text: "For Bayes problems, write a 2×2 table of counts out of 10,000 — it turns the formula into simple division and catches mistakes." },
      ],
    },
    {
      id: "explain",
      title: "Explain it on a whiteboard",
      kicker: "Two sentences each",
      icon: ChalkboardTeacher,
      blocks: [
        { type: "table", head: ["Concept", "A two-sentence answer"], rows: [["PCA", "Find the directions in which the data varies most (eigenvectors of the covariance matrix) and project onto the top few. You keep most of the information in far fewer dimensions."], ["Naive Bayes", "Score each class by its prior times the product of each feature's likelihood given the class. It's “naive” because it assumes features are independent given the class — usually false, often good enough."], ["L1 vs L2", "L2 (ridge) adds the sum of squared weights and shrinks all weights smoothly. L1 (lasso) adds the sum of absolute weights and pushes some exactly to zero, so it selects features."], ["Gradient descent", "Compute the slope of the loss and step the opposite way: θ ← θ − α·∇L. Example: L = θ², θ = 3, α = 0.1 → gradient 6 → θ = 3 − 0.6 = 2.4."], ["p-value", "How surprising the data would be if there were no effect. It is not the probability that there's no effect."]] },
        { type: "code", code: `theta, alpha = 3.0, 0.1\nfor step in range(1, 6):\n    theta -= alpha * 2 * theta          # gradient of θ² is 2θ\n    print(f"step {step}: θ = {theta:.4f}")` },
      ],
    },
    {
      id: "checklist",
      title: "Done when…",
      kicker: "Self-check",
      icon: CheckSquare,
      blocks: [
        { type: "list", items: ["You can derive ∂L/∂w and ∂L/∂b for MSE without notes.", "You computed r ≈ 0.85 by hand for the small dataset.", "You solved all five word problems before looking at the answers.", "You can explain PCA, Naive Bayes, L1/L2, gradient descent and a p-value in two sentences each — out loud.", "You can say where each Phase 2 topic appears in ML."] },
      ],
    },
  ],

  exercises: [],

  flashcards: [
    { q: "Gradient of ½(wx + b − y)² with respect to w and b?", a: "With L = ½(ŷ − y)²: ∂/∂w = (ŷ − y)x, ∂/∂b = (ŷ − y) — averaged over examples for MSE (double them without the ½)." },
    { q: "Explain PCA in two sentences.", a: "Find the directions of greatest variance (covariance eigenvectors) and project the data onto the top few, keeping most information in fewer dimensions." },
    { q: "L1 vs L2 regularization?", a: "L2 shrinks all weights smoothly; L1 drives some weights exactly to zero, performing feature selection." },
    { q: "One step of gradient descent on L = θ² from θ = 3, α = 0.1?", a: "Gradient 2θ = 6, so θ = 3 − 0.1·6 = 2.4." },
  ],

  cheatsheet: `import numpy as np

x, y = np.array([1, 2, 3, 4, 5]), np.array([2, 4, 5, 4, 6])
print("r =", round(np.corrcoef(x, y)[0, 1], 3), "| slope, intercept =", np.round(np.polyfit(x, y, 1), 2))
p = 0.7 * 0.01 + 0.3 * 0.03
print("P(defect) =", round(p, 4), "| P(A | defect) =", round(0.007 / p, 4))`,

  resources: [
    { group: "Book", label: "Mathematics for Machine Learning (free)", href: "https://mml-book.github.io/" },
    { group: "Video", label: "StatQuest — PCA step by step", href: "https://www.youtube.com/watch?v=FgakZw6K1QQ" },
    { group: "Video", label: "StatQuest — Naive Bayes", href: "https://www.youtube.com/watch?v=O2L2Uv9pdDA" },
  ],
};

export default lesson;
