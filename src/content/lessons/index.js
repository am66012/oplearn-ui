import { useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";

/**
 * Lesson registry: topic id → loader. Each lesson becomes its own JS chunk,
 * downloaded only when someone opens it (or hovers its link — see prefetchLesson).
 * Add new lessons here.
 */
const LOADERS = {
  // AI/ML · Phase 0: role & approach
  "ml-engineer-role": () => import("./ai-ml-engineer-role"),
  "ml-lifecycle": () => import("./ai-ml-lifecycle"),
  "ml-essentials": () => import("./ai-ml-essentials"),
  "ml-approach": () => import("./ai-ml-approach"),
  // Types & Collections
  types: () => import("./python-types"),
  lists: () => import("./python-lists"),
  tuples: () => import("./python-tuples"),
  dicts: () => import("./python-dicts"),
  sets: () => import("./python-sets"),
  "time-complexity": () => import("./python-time-complexity"),
  // Functions & OOP
  functions: () => import("./python-functions"),
  closures: () => import("./python-closures"),
  classes: () => import("./python-classes"),
  inheritance: () => import("./python-inheritance"),
  "dunder-methods": () => import("./python-dunder-methods"),
  exceptions: () => import("./python-exceptions"),
  "context-managers": () => import("./python-context-managers"),
  modules: () => import("./python-modules"),
  // Functional patterns
  "map-filter-zip": () => import("./python-map-filter-zip"),
  reduce: () => import("./python-reduce"),
  generators: () => import("./python-generators"),
  decorators: () => import("./python-decorators"),
  "type-hints": () => import("./python-type-hints"),
  dataclasses: () => import("./python-dataclasses"),
  // Scientific stack
  numpy: () => import("./python-numpy"),
  pandas: () => import("./python-pandas"),
  "pandas-groupby": () => import("./python-pandas-groupby"),
  // Plotting
  "mpl-plots": () => import("./python-mpl-plots"),
  "mpl-subplots": () => import("./python-mpl-subplots"),
  "seaborn-plots": () => import("./python-seaborn"),
  // scikit-learn API
  "sklearn-estimators": () => import("./python-sklearn-estimators"),
  "sklearn-splitting": () => import("./python-sklearn-splitting"),
  "sklearn-preprocessing": () => import("./python-sklearn-preprocessing"),
  "sklearn-pipeline": () => import("./python-sklearn-pipeline"),
  "sklearn-column-transformer": () => import("./python-sklearn-column-transformer"),
  "sklearn-metrics": () => import("./python-sklearn-metrics"),
  // Practice milestones (guides, no graded exercises)
  "milestone-coding": () => import("./milestone-coding"),
  "milestone-pandas-sql": () => import("./milestone-pandas-sql"),
  "milestone-eda": () => import("./milestone-eda"),
  // Phase 2 · Linear algebra
  "la-vectors": () => import("./la-vectors"),
  "la-matrices": () => import("./la-matrices"),
  "la-dot-product": () => import("./la-dot-product"),
  "la-matrix-multiplication": () => import("./la-matrix-multiplication"),
  "la-rank-inverse": () => import("./la-rank-inverse"),
  "la-orthogonality": () => import("./la-orthogonality"),
  "la-eigen-pca": () => import("./la-eigen-pca"),
  "la-norms": () => import("./la-norms"),
  // Phase 2 · Calculus
  "calc-derivatives": () => import("./calc-derivatives"),
  "calc-partials": () => import("./calc-partials"),
  "calc-gradient": () => import("./calc-gradient"),
  "calc-chain-rule": () => import("./calc-chain-rule"),
  "calc-gradient-descent": () => import("./calc-gradient-descent"),
  "calc-learning-rate": () => import("./calc-learning-rate"),
  "calc-minima-saddles": () => import("./calc-minima-saddles"),
  "calc-convexity": () => import("./calc-convexity"),
  "calc-momentum-adam": () => import("./calc-momentum-adam"),
  // Phase 2 · Probability, Statistics, practice
  "prob-fundamentals": () => import("./prob-fundamentals"),
  "prob-random-variables": () => import("./prob-random-variables"),
  "prob-distributions": () => import("./prob-distributions"),
  "prob-limit-theorems": () => import("./prob-limit-theorems"),
  "ml-stats-descriptive": () => import("./ml-stats-descriptive"),
  "stats-correlation": () => import("./stats-correlation"),
  "stats-inference": () => import("./stats-inference"),
  "ml-ab-testing": () => import("./ml-ab-testing"),
  "math-practice": () => import("./math-practice"),
  // Phase 3 · DSA
  "dsa-arrays": () => import("./dsa-arrays"),
  "dsa-strings": () => import("./dsa-strings"),
  "dsa-hashmap-set": () => import("./dsa-hashmap-set"),
  "dsa-two-pointers": () => import("./dsa-two-pointers"),
  "dsa-sliding-window": () => import("./dsa-sliding-window"),
  "dsa-binary-search": () => import("./dsa-binary-search"),
  "dsa-linked-lists": () => import("./dsa-linked-lists"),
  "dsa-stack-queue": () => import("./dsa-stack-queue"),
  "dsa-trees": () => import("./dsa-trees"),
  "dsa-graphs": () => import("./dsa-graphs"),
  "dsa-dynamic-programming": () => import("./dsa-dynamic-programming"),
  "eda-project": () => import("./python-eda-project"),
  // Data Analyst path
  "analyst-role": () => import("./da-analyst-role"),
  "sql-basics": () => import("./da-sql-basics"),
  "sql-aggregation": () => import("./da-sql-aggregation"),
  "sql-joins": () => import("./da-sql-joins"),
  "sql-windows": () => import("./da-sql-windows"),
  "sql-dates": () => import("./da-sql-dates"),
  "sql-patterns": () => import("./da-sql-patterns"),
  "metrics-anatomy": () => import("./da-metrics-anatomy"),
  "product-metrics": () => import("./da-product-metrics"),
  "metric-diagnosis": () => import("./da-metric-diagnosis"),
  "stats-descriptive": () => import("./da-stats-descriptive"),
  "stats-uncertainty": () => import("./da-stats-uncertainty"),
  "ab-testing": () => import("./da-ab-testing"),
  "stats-bias": () => import("./da-stats-bias"),
};

export const hasLesson = (topicId) => topicId in LOADERS;
export const LESSON_IDS = Object.keys(LOADERS);

const lessonQuery = (topicId) => ({
  queryKey: ["lesson", topicId],
  queryFn: () => LOADERS[topicId]().then((m) => m.default),
  staleTime: Infinity, // content ships with the build — never refetch
  gcTime: Infinity,
});

/** React hook: { data: lesson, isPending, isError, refetch } */
export function useLesson(topicId, { enabled = true } = {}) {
  return useQuery({ ...lessonQuery(topicId), enabled: enabled && hasLesson(topicId) });
}

/** Warm the chunk ahead of navigation (link hover / focus). Safe to call repeatedly. */
export function prefetchLesson(topicId) {
  if (hasLesson(topicId)) queryClient.prefetchQuery(lessonQuery(topicId));
}

/** Load a lesson module directly (used by tooling / verification). */
export const loadLesson = (topicId) => LOADERS[topicId]().then((m) => m.default);
