import { Brain, ChartBar, Cloud, Stack } from "@phosphor-icons/react";
import { CURRICULA, allTopics, dashboardPath } from "./curriculum";

/** Live numbers for a path, straight from curriculum.js. */
const stats = (pathId) => {
  const phases = CURRICULA[pathId];
  return {
    phases: phases.filter((p) => p.number > 0 || p.groups.length).length,
    lessons: phases.flatMap((p) => allTopics(p)).filter((t) => t.status === "ready").length,
  };
};

/**
 * Learning paths shown on /paths and the landing page.
 * `status: "available"` paths open the app; others show "Under maintenance".
 */
export const PATHS = [
  {
    id: "ai-ml",
    title: "AI / ML Engineer",
    tagline: "From Python to training and shipping your own models",
    description:
      "Python, math, DSA, SQL, classical ML, deep learning with PyTorch, LLMs, MLOps and ML system design — with interview prep built into every lesson.",
    icon: Brain,
    status: "available",
    ...stats("ai-ml"),
    weeks: "~24 weeks",
    skills: ["Python", "NumPy & Pandas", "scikit-learn", "PyTorch", "LLMs", "MLOps"],
    roles: ["ML Engineer", "Applied ML", "Data Scientist"],
    start: dashboardPath("ai-ml"),
  },
  {
    id: "data-analyst",
    title: "Data Analyst",
    tagline: "Turn raw data into decisions",
    description:
      "SQL for analytics, Excel, pandas, statistics and A/B tests, metrics, visualization, BI dashboards and case interviews — the skills analyst interviews actually test.",
    icon: ChartBar,
    status: "available",
    ...stats("data-analyst"),
    weeks: "~16 weeks",
    skills: ["SQL", "Excel", "Pandas", "Statistics", "A/B testing", "Power BI"],
    roles: ["Data Analyst", "Product Analyst", "BI Analyst"],
    start: dashboardPath("data-analyst"),
  },
  {
    id: "mern",
    title: "MERN Stack Developer",
    tagline: "Build and ship full-stack web apps",
    description: "MongoDB, Express, React and Node — APIs, auth, state management, testing and deployment.",
    icon: Stack,
    status: "maintenance",
    skills: ["JavaScript", "React", "Node.js", "Express", "MongoDB"],
    roles: ["Full-stack Developer", "Frontend Developer"],
  },
  {
    id: "devops",
    title: "DevOps Engineer",
    tagline: "Automate, deploy and run software reliably",
    description: "Linux, Git, Docker, CI/CD, Kubernetes, cloud fundamentals, monitoring and infrastructure as code.",
    icon: Cloud,
    status: "maintenance",
    skills: ["Linux", "Docker", "CI/CD", "Kubernetes", "AWS", "Terraform"],
    roles: ["DevOps Engineer", "SRE", "Platform Engineer"],
  },
];

export const pathById = (id) => PATHS.find((p) => p.id === id);
