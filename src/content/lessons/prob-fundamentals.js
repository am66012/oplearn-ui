import { Lightbulb, Brain, Funnel, GitFork, Scales, Shapes } from "@phosphor-icons/react";

/**
 * Lesson: Probability fundamentals — sample space and events, axioms, conditional probability, Bayes' theorem
 * (medical test), Naive Bayes link, independence vs conditional independence
 * Source: AMJ/classnotes/prob-fundamentals.md · checklist AMJ/docs/02-math-and-statistics.md → "Probability — P0"
 */
const lesson = {
  id: "prob-fundamentals",
  phaseId: "math-and-statistics",
  title: "Probability Fundamentals & Bayes' Theorem",
  subtitle: "Events, conditional probability, and why base rates matter",
  minutes: 40,
  source: "AMJ/classnotes/prob-fundamentals.md",
  why: ["classification as “probability of a class given features”", "Naive Bayes", "reasoning about false positives", "“explain Bayes with a medical test”"],
  outcomes: [
    "Use the axioms, the complement and the union rule",
    "Compute conditional probabilities by shrinking the sample space",
    "Apply Bayes' theorem — and explain why a 99%-accurate test can mislead",
    "Tell independence from conditional independence, and link it to Naive Bayes",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Why probability is the language of ML",
      kicker: "The big picture before the details",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "Machine learning is about making predictions under **uncertainty**. A classifier doesn't really say “this is spam” — it says “the probability this is spam, given these words, is 0.93”. Probability is the precise language for that: how likely things are, how evidence should change our beliefs, and how to combine many uncertain signals." },
        { type: "p", text: "**Bayes' theorem** is the star: it tells you how to update a belief when you see evidence. It's behind Naive Bayes classifiers, spam filters, medical diagnosis, A/B-test reasoning, and the intuition for why rare events produce so many false alarms." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["5 · Classical ML", "Naive Bayes; logistic regression outputs P(class | features)"], ["5 · Evaluation", "precision vs recall is conditional probability in disguise"], ["6 · Deep learning", "softmax outputs a probability distribution over classes"], ["8 · LLMs", "a language model predicts P(next token | previous tokens)"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Probabilities are between 0 and 1 and the whole sample space sums to 1.", "`P(A|B)` = shrink the world to B, then ask how much of it is A.", "Bayes: posterior ∝ likelihood × prior.", "Rare causes + imperfect tests → most positives are false alarms."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["Turn probability puzzles into counts: “out of 10,000 people…” makes Bayes obvious.", "Write down P(A|B) and P(B|A) separately — confusing them is the #1 mistake.", "Always ask for the **base rate** (prior) before interpreting a test or a model score.", "Use the law of total probability to get the denominator P(B).", "Independence is an assumption to check, not a default."] },
        { type: "callout", tone: "interview", text: "“Why can a 99%-accurate test be wrong most of the time?” → When the condition is rare, the few true positives are outnumbered by false positives from the huge healthy group. The base rate dominates." },
      ],
    },
    {
      id: "space",
      title: "Sample spaces, events and axioms",
      kicker: "The rules everything follows",
      icon: Shapes,
      blocks: [
        { type: "p", text: "The **sample space** Ω is every possible outcome (a die: {1…6}). An **event** is a subset (“roll even” = {2, 4, 6}). The axioms: `P(A) ≥ 0`, `P(Ω) = 1`, and for disjoint events `P(A ∪ B) = P(A) + P(B)`." },
        { type: "code", code: `from fractions import Fraction as F\n\nomega = set(range(1, 7))\nP = lambda event: F(len(event & omega), len(omega))\neven, high = {2, 4, 6}, {4, 5, 6}\nprint("P(even)            =", P(even))\nprint("P(not even)        =", 1 - P(even))\nprint("P(even or high)    =", P(even | high), "  = P(even) + P(high) − P(both) =", P(even) + P(high) - P(even & high))` },
        { type: "callout", tone: "warn", text: "`P(A ∪ B) = P(A) + P(B) − P(A ∩ B)`. Forgetting the intersection double-counts outcomes in both events." },
      ],
    },
    {
      id: "conditional",
      title: "Conditional probability",
      kicker: "P(A | B) = P(A ∩ B) / P(B)",
      icon: Funnel,
      blocks: [
        { type: "p", text: "“Given B” means the world shrinks to B. Fair die, A = “roll a 2”, B = “roll even”: `P(A|B) = (1/6) / (1/2) = 1/3` — among even rolls, one in three is a 2. Rearranged: `P(A ∩ B) = P(A|B)·P(B)`." },
        { type: "code", code: `import numpy as np\n\nrng = np.random.default_rng(0)\nrolls = rng.integers(1, 7, 100_000)\neven = rolls % 2 == 0\nprint("simulated P(2 | even):", round((rolls[even] == 2).mean(), 4), "  exact: 0.3333")` },
        {
          type: "predict",
          id: "cond",
          prompt: "A bag has 3 red and 2 blue balls. You draw a blue one and don't put it back. What's P(next is red)?",
          options: ["3/5", "3/4", "2/5", "1/2"],
          answer: 1,
          explain: "After removing a blue ball, 3 red and 1 blue remain: **3/4**. Conditioning changed the sample space.",
        },
      ],
    },
    {
      id: "bayes",
      title: "Bayes' theorem",
      kicker: "Updating beliefs with evidence",
      icon: Scales,
      blocks: [
        { type: "p", text: "`P(A|B) = P(B|A)·P(A) / P(B)`, with `P(B) = P(B|A)P(A) + P(B|not A)P(not A)`. **Prior** P(A) is the belief before evidence, **likelihood** P(B|A) how well A explains it, **posterior** P(A|B) the belief after." },
        { type: "code", code: `def posterior(prior, sensitivity, false_positive_rate):\n    p_pos = sensitivity * prior + false_positive_rate * (1 - prior)   # law of total probability\n    return sensitivity * prior / p_pos\n\nprint(f"disease 1%, test 99% sensitive, 5% false positives → P(disease | +) = {posterior(0.01, 0.99, 0.05):.1%}")\n\n# the same thing as counts, out of 10,000 people\nn = 10_000; sick = n * 0.01\ntrue_pos, false_pos = sick * 0.99, (n - sick) * 0.05\nprint(f"of {true_pos + false_pos:.0f} positives, only {true_pos:.0f} are sick")` },
        {
          type: "predict",
          id: "bayes-q",
          prompt: "Prevalence 2%, sensitivity 95%, false-positive rate 10%. Roughly what is P(disease | positive)?",
          options: ["95%", "about 50%", "about 16%", "2%"],
          answer: 2,
          explain: "`P(+) = 0.95·0.02 + 0.10·0.98 = 0.117`; `0.019 / 0.117 ≈` **16%**. The low base rate dominates.",
        },
      ],
    },
    {
      id: "independence",
      title: "Independence and Naive Bayes",
      kicker: "When knowing B tells you nothing about A",
      icon: GitFork,
      blocks: [
        { type: "p", text: "A and B are **independent** when `P(A ∩ B) = P(A)·P(B)` (equivalently `P(A|B) = P(A)`). **Conditionally independent** given C: `P(A ∩ B | C) = P(A|C)·P(B|C)` — dependent overall, independent once C is known. Ice-cream sales and drownings are linked, but mostly independent *given the season*." },
        { type: "p", text: "**Naive Bayes** picks the class c maximizing `P(c) · Π P(featureᵢ | c)`. The product is valid only because it *assumes* features are conditionally independent given the class — “naive”, yet surprisingly effective for text." },
        { type: "code", code: `priors = {"spam": 0.4, "ham": 0.6}\nlikelihood = {"spam": {"free": 0.30, "meeting": 0.05}, "ham": {"free": 0.02, "meeting": 0.20}}\n\ndef classify(words):\n    scores = {c: priors[c] for c in priors}\n    for c in scores:\n        for w in words:\n            scores[c] *= likelihood[c][w]          # conditional independence given the class\n    total = sum(scores.values())\n    return {c: round(s / total, 3) for c, s in scores.items()}\n\nfor words in (["free"], ["meeting"], ["free", "meeting"]):\n    print(words, "→", classify(words))` },
        { type: "callout", tone: "interview", text: "“Why does Naive Bayes multiply feature likelihoods?” → It assumes features are conditionally independent given the class, so the joint likelihood factors into a product. The assumption is usually false, but rankings of classes are often still good." },
      ],
    },
    {
      id: "pitfalls",
      title: "Pitfalls",
      kicker: "Classic traps",
      icon: Brain,
      blocks: [
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Confusing P(A|B) with P(B|A) (the “prosecutor's fallacy”).", "Ignoring the base rate.", "Adding probabilities of overlapping events.", "Assuming independence without checking.", "Dividing by P(B) = 0 — conditioning on an impossible event."] },
      ],
    },
  ],

  exercises: [
    {
      id: "union",
      title: "union_prob",
      level: "Easy",
      prompt: "Write `union_prob(pa, pb, pab)` returning `P(A ∪ B)` rounded to 4 decimals.",
      hint: "`pa + pb - pab`",
      starter: `def union_prob(pa, pb, pab):\n    pass`,
      solution: `def union_prob(pa, pb, pab):\n    return round(pa + pb - pab, 4)`,
      tests: [
        { call: "union_prob(0.5, 0.4, 0.2)", expected: "0.7" },
        { call: "union_prob(0.3, 0.3, 0.0)", expected: "0.6", label: "disjoint events just add" },
      ],
    },
    {
      id: "conditional",
      title: "conditional",
      level: "Easy",
      prompt: "Write `conditional(p_a_and_b, p_b)` returning `P(A|B)` rounded to 4 decimals. Raise `ValueError` when `p_b` is 0.",
      hint: "`p_a_and_b / p_b` after checking `p_b`.",
      starter: `def conditional(p_a_and_b, p_b):\n    pass`,
      solution: `def conditional(p_a_and_b, p_b):\n    if p_b == 0:\n        raise ValueError("cannot condition on an impossible event")\n    return round(p_a_and_b / p_b, 4)`,
      tests: [
        { call: "conditional(1 / 6, 1 / 2)", expected: "0.3333" },
        { call: "__raises(conditional, 0.1, 0)", expected: "'ValueError'" },
      ],
    },
    {
      id: "bayes",
      title: "bayes_posterior",
      level: "Medium",
      prompt: "Write `bayes_posterior(prior, sensitivity, false_positive_rate)` returning P(condition | positive test), rounded to 3 decimals.",
      hint: "`p_pos = sensitivity*prior + fpr*(1-prior)`; return `sensitivity*prior / p_pos`.",
      starter: `def bayes_posterior(prior, sensitivity, false_positive_rate):\n    pass`,
      solution: `def bayes_posterior(prior, sensitivity, false_positive_rate):\n    p_pos = sensitivity * prior + false_positive_rate * (1 - prior)\n    return round(sensitivity * prior / p_pos, 3)`,
      tests: [
        { call: "bayes_posterior(0.01, 0.99, 0.05)", expected: "0.167" },
        { call: "bayes_posterior(0.02, 0.95, 0.10)", expected: "0.162" },
        { call: "bayes_posterior(0.5, 0.9, 0.1)", expected: "0.9", label: "with a 50% prior the test dominates" },
      ],
    },
    {
      id: "independent",
      title: "is_independent",
      level: "Easy",
      prompt: "Write `is_independent(pa, pb, pab, tol=1e-9)` returning `True` when `|P(A∩B) − P(A)P(B)| < tol`.",
      hint: "`abs(pab - pa * pb) < tol`",
      starter: `def is_independent(pa, pb, pab, tol=1e-9):\n    pass`,
      solution: `def is_independent(pa, pb, pab, tol=1e-9):\n    return abs(pab - pa * pb) < tol`,
      tests: [
        { call: "is_independent(0.3, 0.4, 0.12)", expected: "True" },
        { call: "is_independent(0.3, 0.4, 0.2)", expected: "False" },
      ],
    },
    {
      id: "naive_bayes",
      title: "naive_bayes_predict",
      level: "Interview",
      prompt: "Write `naive_bayes_predict(priors, likelihood, words)` returning the class with the largest `prior × Π likelihood[class][word]`.",
      hint: "Loop over classes, multiply the prior by each word's likelihood, return the argmax.",
      starter: `def naive_bayes_predict(priors, likelihood, words):\n    pass`,
      solution: `def naive_bayes_predict(priors, likelihood, words):\n    def score(c):\n        s = priors[c]\n        for w in words:\n            s *= likelihood[c][w]\n        return s\n    return max(priors, key=score)`,
      tests: [
        { call: "naive_bayes_predict({'spam': 0.4, 'ham': 0.6}, {'spam': {'free': 0.3, 'meeting': 0.05}, 'ham': {'free': 0.02, 'meeting': 0.2}}, ['free'])", expected: "'spam'" },
        { call: "naive_bayes_predict({'spam': 0.4, 'ham': 0.6}, {'spam': {'free': 0.3, 'meeting': 0.05}, 'ham': {'free': 0.02, 'meeting': 0.2}}, ['meeting'])", expected: "'ham'" },
        { call: "naive_bayes_predict({'spam': 0.4, 'ham': 0.6}, {'spam': {'free': 0.3, 'meeting': 0.05}, 'ham': {'free': 0.02, 'meeting': 0.2}}, ['free', 'meeting'])", expected: "'spam'" },
      ],
    },
  ],

  flashcards: [
    { q: "State Bayes' theorem.", a: "P(A|B) = P(B|A)·P(A) / P(B): posterior = likelihood × prior / evidence." },
    { q: "Explain Bayes with a medical test.", a: "With 1% prevalence, a 99%-sensitive test with 5% false positives gives only ~17% chance of disease after a positive — false alarms from the large healthy group outnumber true positives." },
    { q: "What is conditional probability?", a: "P(A|B) = P(A∩B)/P(B): the probability of A once you restrict the world to outcomes where B happened." },
    { q: "Independence vs conditional independence?", a: "Independent: P(A∩B) = P(A)P(B). Conditionally independent given C: P(A∩B|C) = P(A|C)P(B|C) — they can be dependent overall but not once C is known." },
    { q: "Why is Naive Bayes “naive”?", a: "It assumes features are conditionally independent given the class, so it multiplies their likelihoods." },
  ],

  cheatsheet: `posterior = lambda prior, sens, fpr: sens * prior / (sens * prior + fpr * (1 - prior))
print("medical test:", round(posterior(0.01, 0.99, 0.05), 3))
union = lambda pa, pb, pab: pa + pb - pab
cond = lambda pab, pb: pab / pb
print("union", union(0.5, 0.4, 0.2), "| P(2|even)", round(cond(1 / 6, 1 / 2), 4))
print("independent?", abs(0.12 - 0.3 * 0.4) < 1e-9)`,

  resources: [
    { group: "Video", label: "3Blue1Brown — Bayes' theorem", href: "https://www.youtube.com/watch?v=HZGCoVF3YvM" },
    { group: "Video", label: "StatQuest — Probability playlist", href: "https://www.youtube.com/playlist?list=PLblh5JKOoLUICTaGLRoHQDuOb_1q4yVLD" },
    { group: "Reading", label: "Seeing Theory — Compound probability", href: "https://seeing-theory.brown.edu/compound-probability/" },
  ],
};

export default lesson;
