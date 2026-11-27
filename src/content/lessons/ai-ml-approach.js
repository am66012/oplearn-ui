import { CalendarCheck, CheckSquare, Folders, MapTrifold, Repeat, Wrench } from "@phosphor-icons/react";

/**
 * Lesson: Your approach — the 12-phase roadmap, weekly time split, how to study, portfolio projects,
 * interview-readiness criteria, setup checklist and timelines
 * Source: AMJ/README.md
 */
const SPLIT = `SPLIT = {"ML / model work": 0.40, "DSA": 0.25, "Python + SQL": 0.15, "Math / stats": 0.10, "Portfolio": 0.10}\n`;

const lesson = {
  id: "ml-approach",
  phaseId: "ai-role",
  title: "Your Approach: Plan, Projects & Interviews",
  subtitle: "How to work through this path and know when you're ready",
  minutes: 30,
  source: "AMJ/README.md",
  why: ["planning your weeks", "staying consistent for months", "building a portfolio that gets interviews", "knowing when you're interview-ready"],
  outcomes: [
    "See the whole roadmap and how the phases connect",
    "Plan a realistic week with the recommended time split",
    "Use a study loop that turns reading into skill",
    "Track the success criteria that mean “interview-ready”",
  ],

  sections: [
    {
      id: "roadmap",
      title: "The roadmap",
      kicker: "12 phases, ~6 months balanced",
      icon: MapTrifold,
      blocks: [
        {
          type: "table",
          head: ["Phase", "Topic", "Weeks"],
          rows: [
            ["0", "Role & approach (you are here)", "1"],
            ["1", "Python for ML", "1–4"],
            ["2", "Math & statistics", "2–6"],
            ["3", "Data structures & algorithms", "1–8"],
            ["4", "SQL", "3–6"],
            ["5", "Classical ML", "5–8"],
            ["6", "Deep learning (PyTorch)", "9–14"],
            ["7", "NLP or computer-vision track", "13–16"],
            ["8", "LLMs & GenAI", "15–18"],
            ["9", "MLOps & deployment", "17–20"],
            ["10", "ML system design", "19–24"],
            ["11", "Behavioral & resume", "19–24"],
          ],
        },
        { type: "callout", tone: "info", text: "Phases **overlap on purpose**: DSA runs alongside everything from week 1, and math is learned while you start ML — not as a gate before it." },
      ],
    },
    {
      id: "week",
      title: "A realistic week",
      kicker: "12–15 hours, split deliberately",
      icon: CalendarCheck,
      blocks: [
        { type: "table", head: ["Area", "Share", "Hours (12–15/wk)"], rows: [["ML / model work", "40%", "5–6"], ["DSA", "25%", "3–4"], ["Python + SQL", "15%", "2"], ["Math / stats", "10%", "1–1.5"], ["Portfolio building", "10%", "1–1.5"]] },
        { type: "p", text: "Plug in your own hours:" },
        { type: "code", code: `${SPLIT}\nhours_per_week = 12\nfor area, share in SPLIT.items():\n    print(f"{area:16} {hours_per_week * share:4.1f} h")` },
        {
          type: "table",
          head: ["Pace", "Duration", "Hours/week"],
          rows: [["Intensive", "3 months", "20"], ["Balanced", "6 months", "12–15"], ["Steady", "12 months", "6–8"]],
        },
      ],
    },
    {
      id: "loop",
      title: "The study loop",
      kicker: "Read → run → practice → explain",
      icon: Repeat,
      blocks: [
        {
          type: "list",
          ordered: true,
          items: [
            "**Read** a short section — every lesson here is split into small pieces.",
            "**Run and tweak** the code. Change a number, break it, see what happens.",
            "**Practice** with the graded exercises without looking at the solution first.",
            "**Explain** it out loud with the Interview tab's flashcards — if you can't say it simply, revisit it.",
            "**Revisit** after a few days (spaced repetition); the cheat sheet is built for that.",
          ],
        },
        { type: "callout", tone: "tip", text: "Build before you feel ready. A small, finished project teaches more than another week of tutorials." },
      ],
    },
    {
      id: "portfolio",
      title: "Portfolio projects",
      kicker: "Three that cover the job",
      icon: Folders,
      blocks: [
        {
          type: "table",
          head: ["#", "Project", "Shows"],
          rows: [
            ["1", "Tabular ML: churn, loan default or fraud", "framing, features, validation, gradient boosting, metric choice"],
            ["2", "Deep learning classifier (image or text)", "PyTorch training loop, augmentation, transfer learning"],
            ["3", "NLP fine-tune or RAG app with a UI", "LLMs, evaluation, and your web skills to ship a demo"],
          ],
        },
        { type: "p", text: "Each project gets a README with the problem, data, baseline, what you tried, results with honest metrics, and how to run it. Deploy at least one behind an API (FastAPI + Docker)." },
      ],
    },
    {
      id: "ready",
      title: "When you're interview-ready",
      kicker: "The success criteria",
      icon: CheckSquare,
      blocks: [
        {
          type: "list",
          items: [
            "150+ DSA problems; comfortable with mediums in 35–45 minutes.",
            "Implement logistic regression and gradient descent from scratch.",
            "Write a PyTorch training loop without copy-paste.",
            "3 portfolio projects with trained models and READMEs.",
            "Explain 5 algorithms deeply and compare them.",
            "Whiteboard one ML system design end to end.",
            "SQL joins and window functions under time pressure.",
            "10 STAR behavioral stories ready.",
          ],
        },
      ],
    },
    {
      id: "setup",
      title: "Setup checklist",
      kicker: "Tools for working offline too",
      icon: Wrench,
      blocks: [
        { type: "p", text: "Everything in these lessons runs in your browser. For projects you'll also want a local setup:" },
        { type: "list", items: ["Python 3.11+ and a virtual environment (`python -m venv .venv`).", "`pip install -r requirements.txt` and Jupyter Lab.", "A LeetCode or HackerRank account for DSA.", "A Kaggle account for datasets and notebooks.", "MLflow or Weights & Biases for experiment tracking (pick one).", "Git and GitHub for every project."] },
        { type: "callout", tone: "warn", title: "Also watch out for", items: ["Tutorial loops without building anything.", "Skipping DSA until the end.", "Waiting to “finish math” before starting ML.", "Projects without a baseline, metrics or README.", "Studying in bursts instead of a steady weekly rhythm."] },
      ],
    },
  ],

  exercises: [
    {
      id: "weekly_plan",
      title: "weekly_plan",
      level: "Easy",
      prompt: "Using `SPLIT` from the starter, write `weekly_plan(hours)` returning `{area: hours}` with each value rounded to 1 decimal.",
      hint: "`{area: round(hours * share, 1) for area, share in SPLIT.items()}`",
      starter: `${SPLIT}\ndef weekly_plan(hours):\n    pass`,
      solution: `${SPLIT}\ndef weekly_plan(hours):\n    return {area: round(hours * share, 1) for area, share in SPLIT.items()}`,
      tests: [
        { call: "weekly_plan(12)", expected: "{'ML / model work': 4.8, 'DSA': 3.0, 'Python + SQL': 1.8, 'Math / stats': 1.2, 'Portfolio': 1.2}" },
        { call: "weekly_plan(20)['DSA']", expected: "5.0" },
      ],
    },
    {
      id: "weeks_needed",
      title: "weeks_needed",
      level: "Easy",
      prompt: "Write `weeks_needed(total_hours, hours_per_week)` returning the number of whole weeks needed (round **up**).",
      hint: "`math.ceil(total_hours / hours_per_week)`",
      starter: `import math\n\ndef weeks_needed(total_hours, hours_per_week):\n    pass`,
      solution: `import math\n\ndef weeks_needed(total_hours, hours_per_week):\n    return math.ceil(total_hours / hours_per_week)`,
      tests: [
        { call: "weeks_needed(300, 12)", expected: "25" },
        { call: "weeks_needed(300, 15)", expected: "20" },
      ],
    },
    {
      id: "readiness",
      title: "readiness",
      level: "Medium",
      prompt: "`checks` maps each success criterion to `True`/`False`. Write `readiness(checks)` returning the percentage done as an **int** (rounded), and `0` for an empty dict.",
      hint: "`round(100 * sum(checks.values()) / len(checks))` — guard the empty case.",
      starter: `def readiness(checks):\n    pass`,
      solution: `def readiness(checks):\n    if not checks:\n        return 0\n    return round(100 * sum(checks.values()) / len(checks))`,
      tests: [
        { call: "readiness({'dsa': True, 'pytorch': False, 'projects': True})", expected: "67" },
        { call: "readiness({})", expected: "0" },
      ],
    },
    {
      id: "next_phase",
      title: "next_phase",
      level: "Interview",
      prompt: "Phases are numbered 0–11. Write `next_phase(completed)` returning the **lowest** phase number not in `completed`, or `None` if all are done.",
      hint: "`next((p for p in range(12) if p not in done), None)` — turn `completed` into a set first.",
      starter: `def next_phase(completed):\n    pass`,
      solution: `def next_phase(completed):\n    done = set(completed)\n    return next((p for p in range(12) if p not in done), None)`,
      tests: [
        { call: "next_phase([0, 1, 3])", expected: "2" },
        { call: "next_phase([])", expected: "0" },
        { call: "next_phase(list(range(12)))", expected: "None" },
      ],
    },
  ],

  flashcards: [
    { q: "How long does this path take?", a: "About 6 months at 12–15 hours/week; 3 months intensive (20 h) or 12 months steady (6–8 h)." },
    { q: "How should a week be split?", a: "~40% ML/model work, 25% DSA, 15% Python + SQL, 10% math/stats, 10% portfolio." },
    { q: "What are the three portfolio projects?", a: "A tabular ML project, a deep-learning classifier, and an NLP fine-tune or RAG app with a UI — each with a baseline, honest metrics and a README." },
    { q: "What does interview-ready mean here?", a: "150+ DSA problems, ML algorithms from scratch, a PyTorch loop by heart, 3 projects, 5 algorithms explained deeply, one system design, fluent SQL, and 10 STAR stories." },
    { q: "What's the study loop?", a: "Read a short section, run and tweak the code, practice without the solution, explain it out loud, and revisit after a few days." },
  ],

  cheatsheet: `SPLIT = {"ML / model work": 0.40, "DSA": 0.25, "Python + SQL": 0.15, "Math / stats": 0.10, "Portfolio": 0.10}
hours = 12
plan = {area: round(hours * share, 1) for area, share in SPLIT.items()}
print(plan)

checks = {"150 DSA": False, "LogReg from scratch": False, "PyTorch loop": False, "3 projects": False,
          "5 algorithms": False, "1 system design": False, "SQL windows": False, "10 STAR stories": False}
print(f"ready: {round(100 * sum(checks.values()) / len(checks))}%")`,

  resources: [
    { group: "DSA", label: "NeetCode 150", href: "https://neetcode.io/practice" },
    { group: "Book", label: "Hands-On Machine Learning (Géron)", href: "https://www.oreilly.com/library/view/hands-on-machine-learning/9781098125967/" },
    { group: "Course", label: "fast.ai — Practical Deep Learning", href: "https://course.fast.ai/" },
  ],
};

export default lesson;
