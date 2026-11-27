import { Briefcase, Code, IdentificationBadge, Path, Stack, UserSound } from "@phosphor-icons/react";

/**
 * Lesson: What an AI/ML engineer does — titles, day-to-day, deliverables, skill layers, the interview loop
 * Source: AMJ/README.md (target roles, success criteria) + AMJ/docs/*.md (phase checklists)
 */
const ROLES = `ROLES = {\n    "ML Engineer": {"python", "ml", "deployment", "sql", "dsa"},\n    "Data Scientist": {"python", "statistics", "sql", "ml", "communication"},\n    "AI Engineer": {"python", "llms", "apis", "deployment", "evaluation"},\n    "MLOps Engineer": {"deployment", "docker", "monitoring", "python", "cloud"},\n}\n`;

const lesson = {
  id: "ml-engineer-role",
  phaseId: "ai-role",
  title: "What an AI/ML Engineer Does",
  subtitle: "Titles, day-to-day work, skills and what interviews test",
  minutes: 30,
  source: "AMJ/README.md",
  why: ["choosing which job posts to target", "answering “why ML?”", "knowing what to study and what to skip", "the rest of this path"],
  outcomes: [
    "Tell apart ML Engineer, Data Scientist, AI Engineer, MLOps and Research roles",
    "Describe what an ML engineer ships week to week",
    "Map the skill layers: software, data, ML, math, deployment, communication",
    "Know the rounds of a typical ML interview loop",
  ],

  sections: [
    {
      id: "job",
      title: "The job in one paragraph",
      kicker: "Models that work in production",
      icon: Briefcase,
      blocks: [
        { type: "p", text: "An **AI/ML engineer** turns data into models that make predictions or decisions — and gets those models working reliably inside real products. That means framing the problem, preparing data, training and evaluating models, and then deploying, monitoring and improving them." },
        { type: "p", text: "The modeling is often the smaller part. Most of the time goes into **data** (finding it, cleaning it, labeling it), **evaluation** (is it actually better?), and **engineering** (APIs, pipelines, latency, monitoring). Strong ML engineers are strong software engineers first." },
        { type: "callout", tone: "info", text: "This path focuses on **training your own models** — classical ML, deep learning with PyTorch, and LLMs — plus the engineering to ship them. It's built for people moving in from software or web development." },
      ],
    },
    {
      id: "titles",
      title: "Titles you will see",
      kicker: "Same words, different jobs",
      icon: IdentificationBadge,
      blocks: [
        {
          type: "table",
          head: ["Title", "Focus", "Typical work"],
          rows: [
            ["**ML Engineer**", "building and shipping models", "training pipelines, feature engineering, model serving, monitoring"],
            ["**Applied Scientist / Applied ML**", "the model itself, close to product", "new architectures for a product problem, experiments, offline evaluation"],
            ["**Data Scientist**", "answers and decisions from data", "analysis, A/B tests, forecasting, some modeling; less production code"],
            ["**AI Engineer**", "products built on LLMs and foundation models", "RAG, prompt and tool design, fine-tuning, evaluation of LLM apps"],
            ["**MLOps / ML Platform**", "infrastructure for ML", "training infra, model registry, CI/CD for models, GPU scheduling"],
            ["**Research Scientist**", "new methods", "papers, novel models; usually needs a research background"],
          ],
        },
        { type: "callout", tone: "tip", text: "Read 10 job posts for the role you want and tally the repeated skills. Titles vary between companies; the **responsibilities** section tells you which job it really is." },
      ],
    },
    {
      id: "day",
      title: "What you actually ship",
      kicker: "A typical month",
      icon: Path,
      blocks: [
        {
          type: "list",
          items: [
            "**A problem framed as an ML task** — “reduce churn” becomes “predict which customers cancel in the next 30 days”.",
            "**A dataset and features** — joined, cleaned and versioned, with no leakage from the future.",
            "**A baseline and a better model** — with an honest evaluation on held-out data.",
            "**A deployed model** — an API or batch job with tests, logging and latency budgets.",
            "**Monitoring** — alerts when inputs drift or quality drops, and a plan to retrain.",
            "**A write-up** — what was tried, what worked, and the business impact.",
          ],
        },
        { type: "callout", tone: "interview", text: "“What does an ML engineer do that a data scientist doesn't?” → Owns the model **in production**: pipelines, serving, scaling, monitoring and retraining — not only the analysis or the notebook." },
      ],
    },
    {
      id: "skills",
      title: "The skill layers",
      kicker: "What to know, and how deep",
      icon: Stack,
      blocks: [
        {
          type: "table",
          head: ["Layer", "What it includes", "Phase in this path"],
          rows: [
            ["Software engineering", "clean Python, data structures, testing, Git", "1 · Python, 3 · DSA"],
            ["Data", "pandas, SQL, joins, window functions, data quality", "1 · Pandas, 4 · SQL"],
            ["Math & statistics", "linear algebra, probability, gradients, hypothesis tests", "2 · Math & Statistics"],
            ["Machine learning", "regression, trees, boosting, validation, metrics", "5 · Classical ML"],
            ["Deep learning", "PyTorch, training loops, CNNs, transformers", "6 · Deep Learning, 7 · NLP/CV"],
            ["LLMs & GenAI", "embeddings, RAG, fine-tuning, evaluation", "8 · LLMs"],
            ["Deployment", "FastAPI, Docker, MLflow, monitoring", "9 · MLOps"],
            ["Design & communication", "ML system design, trade-offs, STAR stories", "10 · System design, 11 · Behavioral"],
          ],
        },
        { type: "p", text: "Try the matcher below: change `my_skills` and see which role you're closest to today." },
        { type: "code", code: `${ROLES}\nmy_skills = {"python", "sql", "apis", "deployment"}\n\nfor role, needed in sorted(ROLES.items(), key=lambda kv: -len(kv[1] & my_skills)):\n    have = needed & my_skills\n    print(f"{role:15} {len(have)}/{len(needed)}   missing: {', '.join(sorted(needed - my_skills))}")` },
      ],
    },
    {
      id: "background",
      title: "Coming from web development",
      kicker: "What carries over",
      icon: Code,
      blocks: [
        {
          type: "table",
          head: ["You already have", "It helps with"],
          rows: [
            ["APIs, auth, deployment", "model serving, AI-engineer product work"],
            ["Debugging and testing habits", "data pipelines and training bugs"],
            ["UI skills", "demos and internal tools that get your models adopted"],
            ["Product sense", "framing the right problem and metric"],
          ],
        },
        { type: "p", text: "What's usually new: **statistics and linear algebra**, thinking in **datasets and distributions** instead of single requests, and **evaluation** — deciding whether a model is actually better is harder than checking that code runs." },
      ],
    },
    {
      id: "interviews",
      title: "The interview loop",
      kicker: "What each round checks",
      icon: UserSound,
      blocks: [
        {
          type: "table",
          head: ["Round", "What they check"],
          rows: [
            ["Coding / DSA", "arrays, hashing, trees, graphs — mediums in 35–45 minutes"],
            ["ML fundamentals", "bias–variance, metrics, regularization, how algorithms work"],
            ["ML coding", "implement logistic regression or a PyTorch training loop; pandas/SQL tasks"],
            ["ML system design", "design a recommender, fraud or search system end to end"],
            ["Projects deep dive", "your portfolio: decisions, trade-offs, results"],
            ["Behavioral", "STAR stories: ownership, conflict, failure, impact"],
          ],
        },
        {
          type: "predict",
          id: "round",
          prompt: "An interviewer asks: *“Your fraud model has 99% accuracy. Is it good?”* Which round is this?",
          options: ["Coding / DSA", "ML fundamentals", "Behavioral", "System design only"],
          answer: 1,
          explain: "It's an **ML fundamentals** question: with 1% fraud, predicting “not fraud” every time already scores 99%. The right answer talks about class imbalance, precision/recall and the cost of each error.",
        },
      ],
    },
  ],

  exercises: [
    {
      id: "skill_gaps",
      title: "skill_gaps",
      level: "Easy",
      prompt: "Write `skill_gaps(have, need)` returning a **sorted list** of skills in `need` that aren't in `have` (both are sets).",
      hint: "`sorted(need - have)`",
      starter: `def skill_gaps(have, need):\n    pass`,
      solution: `def skill_gaps(have, need):\n    return sorted(need - have)`,
      tests: [
        { call: "skill_gaps({'python', 'sql'}, {'python', 'ml', 'docker'})", expected: "['docker', 'ml']" },
        { call: "skill_gaps({'a', 'b'}, {'a'})", expected: "[]" },
      ],
    },
    {
      id: "closest_role",
      title: "closest_role",
      level: "Medium",
      prompt: "Using the `ROLES` dict in the starter, write `closest_role(skills)` returning the role whose skill set overlaps most with `skills`. Break ties by role name, alphabetically.",
      hint: "`max(ROLES, key=lambda r: (len(ROLES[r] & skills), ...))` — or sort by `(-overlap, name)` and take the first.",
      starter: `${ROLES}\ndef closest_role(skills):\n    pass`,
      solution: `${ROLES}\ndef closest_role(skills):\n    return sorted(ROLES, key=lambda r: (-len(ROLES[r] & skills), r))[0]`,
      tests: [
        { call: "closest_role({'llms', 'apis', 'evaluation'})", expected: "'AI Engineer'" },
        { call: "closest_role({'docker', 'monitoring', 'cloud'})", expected: "'MLOps Engineer'" },
        { call: "closest_role({'python'})", expected: "'AI Engineer'", label: "a 4-way tie → alphabetical" },
      ],
    },
    {
      id: "keyword_counts",
      title: "keyword_counts",
      level: "Medium",
      prompt: "Write `keyword_counts(posts, keywords)` returning `{keyword: number of posts that mention it}`, case-insensitive. Count each post at most once per keyword.",
      hint: "For each keyword: `sum(kw.lower() in post.lower() for post in posts)`.",
      starter: `def keyword_counts(posts, keywords):\n    pass`,
      solution: `def keyword_counts(posts, keywords):\n    return {kw: sum(kw.lower() in p.lower() for p in posts) for kw in keywords}`,
      tests: [
        { call: "keyword_counts(['Python and SQL', 'PyTorch, python, Docker', 'sql sql sql'], ['python', 'SQL', 'docker'])", expected: "{'python': 2, 'SQL': 2, 'docker': 1}" },
      ],
    },
    {
      id: "top_skills",
      title: "top_skills",
      level: "Interview",
      prompt: "Write `top_skills(posts, keywords, n)` returning the `n` keywords mentioned in the most posts, most frequent first; break ties alphabetically.",
      hint: "Build the counts like before, then `sorted(counts, key=lambda k: (-counts[k], k))[:n]`.",
      starter: `def top_skills(posts, keywords, n):\n    pass`,
      solution: `def top_skills(posts, keywords, n):\n    counts = {kw: sum(kw.lower() in p.lower() for p in posts) for kw in keywords}\n    return sorted(counts, key=lambda k: (-counts[k], k))[:n]`,
      tests: [
        { call: "top_skills(['python sql', 'python docker', 'python sql aws'], ['aws', 'docker', 'python', 'sql'], 2)", expected: "['python', 'sql']" },
        { call: "top_skills(['aws', 'docker'], ['docker', 'aws'], 2)", expected: "['aws', 'docker']" },
      ],
    },
  ],

  flashcards: [
    { q: "What does an ML engineer do that a data scientist doesn't?", a: "Owns models in production — pipelines, serving, scaling, monitoring and retraining — rather than mainly analysis and experiments." },
    { q: "ML Engineer vs AI Engineer?", a: "ML engineers train and ship their own models on company data; AI engineers mostly build products on top of foundation models (RAG, prompting, fine-tuning, LLM evaluation)." },
    { q: "Why are strong ML engineers strong software engineers?", a: "Most of the work is data pipelines, APIs, testing and monitoring; a model only creates value once it runs reliably in a product." },
    { q: "What rounds are in an ML interview loop?", a: "Coding/DSA, ML fundamentals, ML coding, ML system design, a project deep dive, and behavioral." },
    { q: "Why ML (if you come from web dev)?", a: "Tie it to impact: you've shipped products, and want to build the models that make them smarter — and you bring deployment and product skills many ML candidates lack." },
  ],

  cheatsheet: `ROLES = {
    "ML Engineer":    {"python", "ml", "deployment", "sql", "dsa"},
    "Data Scientist": {"python", "statistics", "sql", "ml", "communication"},
    "AI Engineer":    {"python", "llms", "apis", "deployment", "evaluation"},
    "MLOps Engineer": {"deployment", "docker", "monitoring", "python", "cloud"},
}
me = {"python", "sql", "apis", "deployment"}
for role, need in ROLES.items():
    print(f"{role:15} match {len(need & me)}/{len(need)}  learn next: {sorted(need - me)}")`,

  resources: [
    { group: "Reading", label: "Chip Huyen — Machine Learning Interviews (free book)", href: "https://huyenchip.com/ml-interviews-book/" },
    { group: "Reading", label: "Google — Rules of Machine Learning", href: "https://developers.google.com/machine-learning/guides/rules-of-ml" },
    { group: "Course", label: "Andrew Ng — ML Specialization", href: "https://www.coursera.org/specializations/machine-learning-introduction" },
  ],
};

export default lesson;
