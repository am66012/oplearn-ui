import {
  Atom,
  Brain,
  Briefcase,
  ChartBar,
  ChartLineUp,
  ChartPie,
  Code,
  Compass,
  Database,
  Eye,
  Flask,
  FolderSimpleStar,
  Function as FunctionIcon,
  Gauge,
  Graph,
  MagnifyingGlass,
  Presentation,
  RocketLaunch,
  Sparkle,
  Table,
  Target,
  TreeStructure,
  UserFocus,
  Wrench,
} from "@phosphor-icons/react";

/**
 * Curricula for every learning path.
 *  - AI/ML:        mirrored from AMJ/README.md and AMJ/docs/*
 *  - Data Analyst: mirrored from AMJ/data-analyst/README.md and AMJ/data-analyst/docs/*
 * Topic `status`: "ready" has an interactive lesson; "soon" is planned.
 * Phase ids are unique across paths (lesson URLs are /learn/:phaseId/:topicId).
 * A topic id may appear in several paths — it's the same lesson, with shared progress.
 */
const AI_PHASES = [
  {
    id: "ai-role",
    number: 0,
    title: "Role & Approach",
    weeks: "1",
    icon: Wrench,
    summary: "What an AI/ML engineer does, how ML projects run, and how to work through this path.",
    groups: [
      {
        title: "The role",
        topics: [
          { id: "ml-engineer-role", title: "What an AI/ML engineer does", short: "The role", status: "ready", minutes: 30 },
          { id: "ml-lifecycle", title: "How an ML project runs", short: "ML lifecycle", status: "ready", minutes: 40 },
          { id: "ml-essentials", title: "Core ideas every ML engineer knows", short: "Core ideas", status: "ready", minutes: 45 },
          { id: "ml-approach", title: "Your approach: plan, projects & interviews", short: "Your approach", status: "ready", minutes: 30 },
        ],
      },
    ],
  },
  {
    id: "python-for-ml",
    number: 1,
    title: "Python for ML",
    weeks: "1–4",
    icon: Code,
    summary: "Write clean, interview-ready Python for ML workflows.",
    groups: [
      {
        title: "Types & Collections",
        topics: [
          { id: "types", title: "Types: int, float, str, bool, None", short: "Types", status: "ready", minutes: 35 },
          { id: "lists", title: "Lists: append, extend, slicing, copies", short: "Lists", status: "ready", minutes: 40 },
          { id: "tuples", title: "Tuples: immutability, unpacking, namedtuple", short: "Tuples", status: "ready", minutes: 35 },
          { id: "dicts", title: "Dicts: get/set, defaultdict, merging", short: "Dicts", status: "ready", minutes: 40 },
          { id: "sets", title: "Sets: uniqueness and fast lookup", short: "Sets", status: "ready", minutes: 30 },
          { id: "time-complexity", title: "Time complexity (Big-O)", short: "Time complexity", status: "ready", minutes: 35 },
        ],
      },
      {
        title: "Functions & OOP",
        topics: [
          { id: "functions", title: "Functions: args, defaults, *args, **kwargs", short: "Functions", status: "ready", minutes: 35 },
          { id: "closures", title: "Closures & nonlocal", short: "Closures", status: "ready", minutes: 30 },
          { id: "classes", title: "Classes: __init__, staticmethod, classmethod", short: "Classes", status: "ready", minutes: 35 },
          { id: "inheritance", title: "Inheritance & super()", short: "Inheritance", status: "ready", minutes: 30 },
          { id: "dunder-methods", title: "Dunder methods: __repr__, __len__, __getitem__", short: "Dunder methods", status: "ready", minutes: 30 },
          { id: "exceptions", title: "Exceptions: try / except / else / finally", short: "Exceptions", status: "ready", minutes: 35 },
          { id: "context-managers", title: "Context managers: with, __enter__, __exit__", short: "Context managers", status: "ready", minutes: 30 },
          { id: "modules", title: 'Modules & packages: __name__ == "__main__"', short: "Modules", status: "ready", minutes: 30 },
        ],
      },
      {
        title: "Functional patterns",
        topics: [
          { id: "map-filter-zip", title: "map, filter, zip, enumerate", short: "map / filter / zip", status: "ready", minutes: 25 },
          { id: "reduce", title: "functools.reduce", short: "reduce", status: "ready", minutes: 20 },
          { id: "generators", title: "Generators & yield", short: "Generators", status: "ready", minutes: 30 },
          { id: "decorators", title: "Decorators", short: "Decorators", status: "ready", minutes: 35 },
          { id: "type-hints", title: "Type hints: Optional, Union, TypedDict", short: "Type hints", status: "ready", minutes: 25 },
          { id: "dataclasses", title: "Dataclasses", short: "Dataclasses", status: "ready", minutes: 25 },
        ],
      },
      {
        title: "Scientific stack",
        topics: [
          { id: "numpy", title: "NumPy: arrays, broadcasting, axis", short: "NumPy", status: "ready", minutes: 45 },
          { id: "pandas", title: "Pandas basics: loc/iloc, filtering, missing values", short: "Pandas basics", status: "ready", minutes: 45 },
          { id: "pandas-groupby", title: "Pandas: groupby, merge, reshape (+ SQL)", short: "Pandas: group & join", status: "ready", minutes: 45 },
        ],
      },
      {
        title: "Plotting: Matplotlib & Seaborn",
        topics: [
          { id: "mpl-plots", title: "Matplotlib: line, scatter, histogram, bar", short: "Matplotlib plots", status: "ready", minutes: 40 },
          { id: "mpl-subplots", title: "Matplotlib: subplots, labels, legends, saving", short: "Subplots & saving", status: "ready", minutes: 35 },
          { id: "seaborn-plots", title: "Seaborn: histplot, boxplot, heatmap, pairplot", short: "Seaborn", status: "ready", minutes: 40 },
        ],
      },
      {
        title: "scikit-learn API",
        topics: [
          { id: "sklearn-estimators", title: "fit, predict, transform", short: "Estimator API", status: "ready", minutes: 35 },
          { id: "sklearn-splitting", title: "train_test_split & StratifiedKFold", short: "Splitting & CV", status: "ready", minutes: 35 },
          { id: "sklearn-preprocessing", title: "SimpleImputer, StandardScaler, OneHotEncoder", short: "Preprocessing", status: "ready", minutes: 40 },
          { id: "sklearn-pipeline", title: "Pipeline", short: "Pipeline", status: "ready", minutes: 35 },
          { id: "sklearn-column-transformer", title: "ColumnTransformer", short: "ColumnTransformer", status: "ready", minutes: 40 },
          { id: "sklearn-metrics", title: "Metrics: accuracy, classification report, MSE", short: "Metrics", status: "ready", minutes: 40 },
        ],
      },
      {
        title: "Practice milestones",
        topics: [
          { id: "milestone-coding", title: "Milestone: 20 coding exercises + six classics", short: "Coding exercises", status: "ready", minutes: 20 },
          { id: "milestone-pandas-sql", title: "Milestone: pandas SQL equivalents", short: "Pandas ⇄ SQL", status: "ready", minutes: 20 },
          { id: "eda-project", title: "Mini EDA project (churn)", short: "Mini EDA (guided)", status: "ready", minutes: 50 },
          { id: "milestone-eda", title: "Milestone: your own Kaggle EDA", short: "Your Kaggle EDA", status: "ready", minutes: 25 },
        ],
      },
    ],
  },
  {
    id: "math-and-statistics",
    number: 2,
    title: "Math & Statistics",
    weeks: "2–6",
    icon: FunctionIcon,
    summary: "Linear algebra, calculus, probability and statistics for ML.",
    groups: [
      {
        title: "Linear algebra",
        topics: [
          { id: "la-vectors", title: "Vectors, magnitude & unit vectors", short: "Vectors", status: "ready", minutes: 30 },
          { id: "la-matrices", title: "Matrices: shape, transpose, identity", short: "Matrices", status: "ready", minutes: 30 },
          { id: "la-dot-product", title: "The dot product", short: "Dot product", status: "ready", minutes: 35 },
          { id: "la-matrix-multiplication", title: "Matrix multiplication & linear transformations", short: "Matrix multiplication", status: "ready", minutes: 40 },
          { id: "la-rank-inverse", title: "Rank, inverse & closed-form regression", short: "Rank & inverse", status: "ready", minutes: 40 },
          { id: "la-orthogonality", title: "Orthogonality & projections", short: "Orthogonality", status: "ready", minutes: 40 },
          { id: "la-eigen-pca", title: "Eigenvectors & PCA", short: "Eigenvectors & PCA", status: "ready", minutes: 45 },
          { id: "la-norms", title: "Norms: L1, L2 & regularization", short: "Norms & regularization", status: "ready", minutes: 40 },
        ],
      },
      {
        title: "Calculus",
        topics: [
          { id: "calc-derivatives", title: "Derivatives: slope & rate of change", short: "Derivatives", status: "ready", minutes: 30 },
          { id: "calc-partials", title: "Partial derivatives", short: "Partial derivatives", status: "ready", minutes: 30 },
          { id: "calc-gradient", title: "The gradient", short: "Gradient", status: "ready", minutes: 30 },
          { id: "calc-chain-rule", title: "The chain rule & backpropagation", short: "Chain rule", status: "ready", minutes: 35 },
          { id: "calc-gradient-descent", title: "Gradient descent", short: "Gradient descent", status: "ready", minutes: 35 },
          { id: "calc-learning-rate", title: "The learning rate", short: "Learning rate", status: "ready", minutes: 30 },
          { id: "calc-minima-saddles", title: "Local minima, saddles & the global minimum", short: "Minima & saddles", status: "ready", minutes: 35 },
          { id: "calc-convexity", title: "Convex vs non-convex losses", short: "Convexity", status: "ready", minutes: 30 },
          { id: "calc-momentum-adam", title: "Momentum & Adam", short: "Momentum & Adam", status: "ready", minutes: 40 },
        ],
      },
      {
        title: "Probability",
        topics: [
          { id: "prob-fundamentals", title: "Probability fundamentals & Bayes' theorem", short: "Bayes' theorem", status: "ready", minutes: 40 },
          { id: "prob-random-variables", title: "Random variables, expectation & variance", short: "Random variables", status: "ready", minutes: 35 },
          { id: "prob-distributions", title: "Common distributions", short: "Distributions", status: "ready", minutes: 40 },
          { id: "prob-limit-theorems", title: "Law of large numbers & CLT", short: "LLN & CLT", status: "ready", minutes: 35 },
        ],
      },
      {
        title: "Statistics",
        topics: [
          { id: "ml-stats-descriptive", title: "Descriptive statistics & outliers", short: "Descriptive stats", status: "ready", minutes: 35 },
          { id: "stats-correlation", title: "Correlation & causation", short: "Correlation", status: "ready", minutes: 35 },
          { id: "stats-inference", title: "Hypothesis tests, p-values & CIs", short: "Inference", status: "ready", minutes: 45 },
          { id: "ml-ab-testing", title: "A/B testing & experiment design", short: "A/B testing", status: "ready", minutes: 40 },
        ],
      },
      {
        title: "Practice milestones",
        topics: [
          { id: "math-practice", title: "Math practice: derive, compute, explain", short: "Math practice", status: "ready", minutes: 30 },
        ],
      },
    ],
  },
  {
    id: "dsa",
    number: 3,
    title: "DSA",
    weeks: "1–8",
    icon: TreeStructure,
    summary: "Patterns and problems for coding rounds.",
    groups: [
      {
        title: "Arrays & hashing",
        topics: [
          { id: "dsa-arrays", title: "Arrays: prefix sums, Kadane & intervals", short: "Arrays", status: "ready", minutes: 45 },
          { id: "dsa-strings", title: "Strings: anagrams, palindromes & encoding", short: "Strings", status: "ready", minutes: 40 },
          { id: "dsa-hashmap-set", title: "Hash maps & sets", short: "Hash map / set", status: "ready", minutes: 40 },
        ],
      },
      {
        title: "Two pointers & sliding window",
        topics: [
          { id: "dsa-two-pointers", title: "Two pointers", short: "Two pointers", status: "ready", minutes: 45 },
          { id: "dsa-sliding-window", title: "Sliding window", short: "Sliding window", status: "ready", minutes: 50 },
        ],
      },
      {
        title: "Binary search",
        topics: [
          { id: "dsa-binary-search", title: "Binary search", short: "Binary search", status: "ready", minutes: 45 },
        ],
      },
      {
        title: "Linked lists, stacks & queues",
        topics: [
          { id: "dsa-linked-lists", title: "Linked lists", short: "Linked lists", status: "ready", minutes: 40 },
          { id: "dsa-stack-queue", title: "Stacks & queues", short: "Stack / queue", status: "ready", minutes: 40 },
        ],
      },
      {
        title: "Trees & graphs",
        topics: [
          { id: "dsa-trees", title: "Trees & binary search trees", short: "Trees", status: "ready", minutes: 50 },
          { id: "dsa-graphs", title: "Graphs: BFS, DFS, topo sort & Dijkstra", short: "Graphs", status: "ready", minutes: 55 },
        ],
      },
      {
        title: "Dynamic programming",
        topics: [
          { id: "dsa-dynamic-programming", title: "Dynamic programming", short: "Dynamic programming", status: "ready", minutes: 60 },
        ],
      },
    ],
  },
  { id: "sql", number: 4, title: "SQL", weeks: "3–6", icon: Database, summary: "Joins, aggregations and window functions.", groups: [] },
  { id: "classical-ml", number: 5, title: "Classical ML", weeks: "5–8", icon: ChartLineUp, summary: "Regression, trees, ensembles and evaluation.", groups: [] },
  { id: "deep-learning", number: 6, title: "Deep Learning (PyTorch)", weeks: "9–14", icon: Brain, summary: "Tensors, autograd and training loops.", groups: [] },
  { id: "nlp-cv", number: 7, title: "NLP or CV Track", weeks: "13–16", icon: Eye, summary: "Pick a specialization and go deep.", groups: [] },
  { id: "llms", number: 8, title: "LLMs & GenAI", weeks: "15–18", icon: Sparkle, summary: "Transformers, fine-tuning and RAG.", groups: [] },
  { id: "mlops", number: 9, title: "MLOps & Deployment", weeks: "17–20", icon: RocketLaunch, summary: "Serve, track and monitor models.", groups: [] },
  { id: "ml-system-design", number: 10, title: "ML System Design", weeks: "19–24", icon: Graph, summary: "Design end-to-end ML systems.", groups: [] },
  { id: "behavioral", number: 11, title: "Behavioral & Resume", weeks: "19–24", icon: UserFocus, summary: "STAR stories and a sharp resume.", groups: [] },
  { id: "react-refresh", number: 12, title: "React/JS Refresh", weeks: "Ongoing", icon: Atom, summary: "Keep frontend skills interview-ready.", groups: [] },
];

const soon = (id, title, short) => ({ id, title, short: short ?? title, status: "soon" });

const DA_PHASES = [
  {
    id: "da-role",
    number: 0,
    title: "Role & Setup",
    weeks: "1",
    icon: Compass,
    summary: "Know the job you're interviewing for and the analyst loop.",
    groups: [{ title: "The job", topics: [{ id: "analyst-role", title: "What a data analyst does", short: "The analyst role", status: "ready", minutes: 20 }] }],
  },
  {
    id: "da-excel",
    number: 1,
    title: "Excel & Sheets",
    weeks: "1–3",
    icon: Table,
    summary: "Functions and pivot tables that show up in spreadsheet screens.",
    groups: [
      {
        title: "Spreadsheets",
        topics: [soon("excel-basics", "Cells, references & tables", "References & tables"), soon("excel-functions", "Functions: SUMIFS, XLOOKUP, IF", "Functions"), soon("excel-pivots", "Pivot tables")],
      },
    ],
  },
  {
    id: "da-sql",
    number: 2,
    title: "SQL for Analytics",
    weeks: "1–8",
    icon: Database,
    summary: "Pass a live SQL screen: joins, windows, funnels and retention.",
    groups: [
      {
        title: "SQL fundamentals",
        topics: [
          { id: "sql-basics", title: "SELECT, WHERE, ORDER BY", short: "Query basics", status: "ready", minutes: 30 },
          { id: "sql-aggregation", title: "GROUP BY, HAVING, NULL & CASE", short: "Aggregation", status: "ready", minutes: 40 },
          { id: "sql-joins", title: "Joins, anti-joins & fan-out", short: "Joins", status: "ready", minutes: 40 },
        ],
      },
      {
        title: "Analytics SQL",
        topics: [
          { id: "sql-windows", title: "Window functions", short: "Window functions", status: "ready", minutes: 45 },
          { id: "sql-dates", title: "Dates & time series", short: "Dates", status: "ready", minutes: 30 },
          { id: "sql-patterns", title: "Funnels, retention & repeat rate", short: "Analyst patterns", status: "ready", minutes: 45 },
        ],
      },
    ],
  },
  {
    id: "da-python",
    number: 3,
    title: "Python & Pandas",
    weeks: "2–6",
    icon: ChartBar,
    summary: "Open an unfamiliar CSV and produce a trustworthy summary. Python basics come from the AI/ML path, Phase 1.",
    groups: [
      {
        title: "Pandas for analysis",
        topics: [
          { id: "pandas", title: "Pandas basics: loc/iloc, filtering, missing values", short: "Pandas basics", status: "ready", minutes: 45 },
          { id: "pandas-groupby", title: "Pandas: groupby, merge, reshape (+ SQL)", short: "Pandas: group & join", status: "ready", minutes: 45 },
          soon("da-cleaning", "Cleaning messy data", "Cleaning patterns"),
        ],
      },
    ],
  },
  {
    id: "da-stats",
    number: 4,
    title: "Statistics & Experiments",
    weeks: "3–7",
    icon: Flask,
    summary: "Descriptive stats, uncertainty and A/B tests without the classic mistakes.",
    groups: [
      {
        title: "Statistics",
        topics: [
          { id: "stats-descriptive", title: "Mean, median, percentiles, spread", short: "Descriptive stats", status: "ready", minutes: 45 },
          { id: "stats-uncertainty", title: "Samples, confidence & noise", short: "Uncertainty", status: "ready", minutes: 45 },
          { id: "ab-testing", title: "A/B tests: significance vs impact", short: "A/B testing", status: "ready", minutes: 55 },
          { id: "stats-bias", title: "Simpson's paradox & bias", short: "Segments & bias", status: "ready", minutes: 40 },
        ],
      },
    ],
  },
  {
    id: "da-viz",
    number: 5,
    title: "Visualization",
    weeks: "4–8",
    icon: ChartPie,
    summary: "Pick the right chart and title it with the takeaway.",
    groups: [
      {
        title: "Charts",
        topics: [
          { id: "mpl-plots", title: "Matplotlib: line, scatter, histogram, bar", short: "Matplotlib plots", status: "ready", minutes: 40 },
          { id: "mpl-subplots", title: "Matplotlib: subplots, labels, legends, saving", short: "Subplots & saving", status: "ready", minutes: 35 },
          { id: "seaborn-plots", title: "Seaborn: histplot, boxplot, heatmap, pairplot", short: "Seaborn", status: "ready", minutes: 40 },
          soon("charts-for-stakeholders", "Charts you'd actually send", "Stakeholder charts"),
        ],
      },
    ],
  },
  {
    id: "da-metrics",
    number: 6,
    title: "Metrics & KPIs",
    weeks: "5–8",
    icon: Gauge,
    summary: "Define a metric in two minutes — and diagnose when it moves.",
    groups: [
      {
        title: "Metrics",
        topics: [
          { id: "metrics-anatomy", title: "Anatomy of a metric", short: "Metric anatomy", status: "ready", minutes: 40 },
          { id: "product-metrics", title: "Product, SaaS & commerce metrics", short: "Product metrics", status: "ready", minutes: 50 },
          { id: "metric-diagnosis", title: "Diagnosing a metric move", short: "Metric diagnosis", status: "ready", minutes: 50 },
        ],
      },
    ],
  },
  {
    id: "da-eda",
    number: 7,
    title: "EDA & Data Quality",
    weeks: "6–9",
    icon: MagnifyingGlass,
    summary: "Grain and coverage first; know when a number is unsafe to ship.",
    groups: [
      {
        title: "Exploration",
        topics: [{ id: "eda-project", title: "Mini EDA project (churn)", short: "Mini EDA project", status: "ready", minutes: 50 }, soon("data-quality", "The first-hour data-quality checklist", "Data quality")],
      },
    ],
  },
  {
    id: "da-dashboards",
    number: 8,
    title: "BI Dashboards",
    weeks: "8–12",
    icon: Presentation,
    summary: "Star schemas, measures and one-question dashboards in Power BI.",
    groups: [{ title: "Power BI", topics: [soon("bi-modeling", "Star schema, measures & DAX", "Modeling & DAX"), soon("dashboard-design", "Dashboard design")] }],
  },
  {
    id: "da-cases",
    number: 9,
    title: "Case Interviews",
    weeks: "10–14",
    icon: Target,
    summary: "Structure a metric-move, metric-design or experiment case out loud.",
    groups: [{ title: "Cases", topics: [soon("case-structure", "Structuring a case answer", "Case structure"), soon("metric-drop-case", "Root-causing a metric drop", "Metric drop case")] }],
  },
  {
    id: "da-portfolio",
    number: 10,
    title: "Portfolio",
    weeks: "6–16",
    icon: FolderSimpleStar,
    summary: "Three projects with a written “so what”: SQL, Pandas EDA, dashboard.",
    groups: [{ title: "Projects", topics: [soon("da-portfolio-projects", "The three portfolio projects", "Portfolio projects")] }],
  },
  {
    id: "da-resume",
    number: 11,
    title: "Resume & Behavioral",
    weeks: "12–16",
    icon: Briefcase,
    summary: "A one-page resume and six data stories from your engineering work.",
    groups: [{ title: "Interview prep", topics: [soon("da-resume-stories", "Resume and data stories", "Resume & stories")] }],
  },
];

export const CURRICULA = {
  "ai-ml": AI_PHASES.map((p) => ({ ...p, pathId: "ai-ml" })),
  "data-analyst": DA_PHASES.map((p) => ({ ...p, pathId: "data-analyst" })),
};

/** Every phase of every path (each carries `pathId`). */
export const PHASES = Object.values(CURRICULA).flat();

/**
 * Lessons open to guests, per path: the first module(s). Everything else unlocks after sign-in.
 * Each entry is [phaseId, groupIndex].
 */
export const FREE_MODULES = {
  "ai-ml": [["ai-role", 0], ["python-for-ml", 0]],
  "data-analyst": [
    ["da-role", 0],
    ["da-sql", 0],
  ],
};

export const DEFAULT_PATH = "ai-ml";
export const phasesFor = (pathId) => CURRICULA[pathId] ?? CURRICULA[DEFAULT_PATH];
export const pathOfPhase = (phaseId) => PHASES.find((p) => p.id === phaseId)?.pathId ?? null;
export const dashboardPath = (pathId) => `/path/${pathId}`;
export const roadmapPath = (pathId, phaseId) => `/path/${pathId}/roadmap${phaseId ? "#" + phaseId : ""}`;

export function allTopics(phase) {
  return phase.groups.flatMap((g) => g.topics);
}

/** Ordered [{ phase, group, topic }] for a path — drives "next lesson" and progress. */
export function pathTopics(pathId) {
  return phasesFor(pathId).flatMap((phase) => phase.groups.flatMap((group) => group.topics.map((topic) => ({ phase, group, topic }))));
}

export function findTopic(phaseId, topicId) {
  const phase = PHASES.find((p) => p.id === phaseId);
  if (!phase) return {};
  const topic = allTopics(phase).find((t) => t.id === topicId);
  const group = phase.groups.find((g) => g.topics.some((t) => t.id === topicId));
  return { phase, topic, group };
}

export function topicPath(phaseId, topicId) {
  return `/learn/${phaseId}/${topicId}`;
}

const PATH_LABEL = { "ai-ml": "AI/ML", "data-analyst": "Data Analyst" };

/** Flat searchable index for the header search (all paths). */
export const SEARCH_INDEX = PHASES.flatMap((phase) => [
  { kind: "phase", label: phase.title, hint: `${PATH_LABEL[phase.pathId]} · Phase ${phase.number}`, to: roadmapPath(phase.pathId, phase.id), status: "ready" },
  ...allTopics(phase).map((t) => ({
    kind: "topic",
    label: t.title,
    hint: `${PATH_LABEL[phase.pathId]} · ${phase.title}`,
    to: topicPath(phase.id, t.id),
    status: t.status,
  })),
]);
