import { CURRICULA, PHASES, allTopics, dashboardPath, findTopic, pathTopics, roadmapPath, topicPath } from "@/content/curriculum";
import { FAQ, SITE } from "@/content/site";
import { isFreeTopic } from "@/lib/access-rules";

/**
 * SEO metadata for every public route, as plain data.
 * Used in two places so they never disagree:
 *  - useSeo() (lib/use-seo.js) updates <head> as you navigate the app
 *  - scripts/prerender.mjs writes a static HTML file per route at build time, so crawlers and
 *    link previews see the right title, description, canonical URL and structured data without JS.
 *
 * No React in this file — the prerender imports it in Node.
 */

const PATH_INFO = {
  "ai-ml": {
    title: "AI/ML Engineer Course: Python, Math, Machine Learning",
    name: "AI / ML Engineer path",
    description:
      "A free, interactive AI/ML engineer roadmap: Python for ML, NumPy, pandas, scikit-learn, linear algebra and statistics — with code that runs in your browser, auto-graded exercises and interview prep.",
    skills: ["Python", "NumPy", "pandas", "scikit-learn", "Linear algebra", "Machine learning", "PyTorch", "LLMs"],
  },
  "data-analyst": {
    title: "Data Analyst Course: SQL, Statistics, A/B Testing",
    name: "Data Analyst path",
    description:
      "A free, interactive data analyst roadmap: SQL for analytics, metrics and KPIs, statistics and A/B testing, pandas and visualization — run queries and code in your browser and practise for interviews.",
    skills: ["SQL", "Statistics", "A/B testing", "Metrics & KPIs", "pandas", "Data visualization", "Excel", "Power BI"],
  },
};

const clip = (s, n = 158) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n - 1)).replace(/[,;:—-]\s*$/, "") + "…");
const abs = (path) => SITE.url + (path === "/" ? "/" : path);
const plain = (s = "") => String(s).replace(/`([^`]+)`/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*([^*]+)\*/g, "$1");

const ORG = { "@type": "Organization", "@id": `${SITE.url}/#org`, name: SITE.name, url: SITE.url, logo: abs("/logo.png") };

/** The one URL a lesson is indexed under, even if it appears in several paths (first occurrence wins). */
export function canonicalLessonPath(topicId) {
  const phase = PHASES.find((p) => allTopics(p).some((t) => t.id === topicId));
  return phase ? topicPath(phase.id, topicId) : null;
}

function breadcrumbs(items) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
  };
}

function course(pathId) {
  const info = PATH_INFO[pathId];
  const ready = pathTopics(pathId).filter((e) => e.topic.status === "ready");
  return {
    "@type": "Course",
    "@id": `${abs(dashboardPath(pathId))}#course`,
    name: info.name,
    description: info.description,
    url: abs(dashboardPath(pathId)),
    provider: ORG,
    inLanguage: "en",
    isAccessibleForFree: true,
    educationalLevel: "Beginner to intermediate",
    teaches: info.skills,
    offers: { "@type": "Offer", category: "Free", price: 0, priceCurrency: "USD" },
    hasCourseInstance: { "@type": "CourseInstance", courseMode: "Online", courseWorkload: `PT${Math.max(1, Math.round(ready.reduce((m, e) => m + (e.topic.minutes || 30), 0) / 60))}H` },
  };
}

const graph = (...nodes) => ({ "@context": "https://schema.org", "@graph": nodes.filter(Boolean) });

/** Metadata for the landing page. */
export function seoLanding() {
  return {
    path: "/",
    title: `${SITE.name} — Free Interactive AI/ML & Data Analyst Courses`,
    description: SITE.description,
    jsonLd: graph(
      ORG,
      { "@type": "WebSite", "@id": `${SITE.url}/#site`, name: SITE.name, url: SITE.url, publisher: { "@id": ORG["@id"] }, inLanguage: "en" },
      { "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ),
  };
}

/** Metadata for /paths. */
export function seoPaths() {
  return {
    path: "/paths",
    title: `Learning Paths: AI/ML Engineer & Data Analyst | ${SITE.name}`,
    description: "Choose a free learning path: AI/ML engineer (Python, math, machine learning) or data analyst (SQL, statistics, A/B testing). Code runs in your browser.",
    jsonLd: graph(
      { "@type": "ItemList", itemListElement: Object.keys(PATH_INFO).map((id, i) => ({ "@type": "ListItem", position: i + 1, url: abs(dashboardPath(id)), name: PATH_INFO[id].name })) },
      breadcrumbs([["Home", "/"], ["Learning paths", "/paths"]]),
    ),
  };
}

/** Metadata for a path dashboard (/path/:pathId). */
export function seoPath(pathId) {
  const info = PATH_INFO[pathId];
  if (!info) return null;
  return {
    path: dashboardPath(pathId),
    title: `${info.title} | ${SITE.name}`,
    description: clip(info.description),
    jsonLd: graph(course(pathId), breadcrumbs([["Home", "/"], ["Learning paths", "/paths"], [info.name, dashboardPath(pathId)]])),
  };
}

/** Metadata for a roadmap (/path/:pathId/roadmap). */
export function seoRoadmap(pathId) {
  const info = PATH_INFO[pathId];
  if (!info) return null;
  const phases = CURRICULA[pathId];
  return {
    path: roadmapPath(pathId),
    title: `${info.name.replace(" path", "")} Roadmap: ${phases.length} Phases | ${SITE.name}`,
    description: clip(`Step-by-step ${info.name.replace(" path", "").toLowerCase()} roadmap: ${phases.map((p) => p.title).join(", ")}. Free and interactive.`, 150),
    jsonLd: graph(
      { "@type": "ItemList", name: `${info.name} roadmap`, itemListElement: phases.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: `Phase ${p.number}: ${p.title}`, url: `${abs(roadmapPath(pathId))}#${p.id}` })) },
      breadcrumbs([["Home", "/"], [info.name, dashboardPath(pathId)], ["Roadmap", roadmapPath(pathId)]]),
    ),
  };
}

/**
 * Metadata for a lesson. `lesson` (the loaded lesson module) is optional — without it the
 * description falls back to curriculum data. Shared lessons point their canonical at one URL.
 */
export function seoLesson(phaseId, topicId, lesson) {
  const { phase, topic } = findTopic(phaseId, topicId);
  if (!phase || !topic) return null;
  const info = PATH_INFO[phase.pathId];
  const canonical = canonicalLessonPath(topicId) || topicPath(phaseId, topicId);
  const free = isFreeTopic(phaseId, topicId);
  const base = lesson
    ? `${plain(lesson.subtitle)}. ${lesson.outcomes.slice(0, 2).map(plain).join(". ")}.`
    : `${topic.title} — an interactive lesson in ${phase.title} (${info.name}).`;
  const description = clip(`${base.charAt(0).toUpperCase()}${base.slice(1)} Free interactive lesson with runnable code and exercises.`);
  const title = `${lesson?.title || topic.title} — ${phase.title} | ${SITE.name}`;
  const resource = {
    "@type": "LearningResource",
    name: lesson?.title || topic.title,
    description,
    url: abs(canonical),
    inLanguage: "en",
    learningResourceType: topic.status === "ready" ? "Interactive lesson" : "Lesson (coming soon)",
    educationalLevel: "Beginner to intermediate",
    timeRequired: `PT${lesson?.minutes || topic.minutes || 30}M`,
    teaches: lesson ? lesson.outcomes.map(plain) : undefined,
    isPartOf: { "@id": `${abs(dashboardPath(phase.pathId))}#course` },
    provider: { "@id": ORG["@id"] },
    // Lessons beyond the free module need a free account: mark the gated part for search engines.
    isAccessibleForFree: free,
    hasPart: free ? undefined : { "@type": "WebPageElement", isAccessibleForFree: false, cssSelector: ".oplearn-gated" },
  };
  return {
    path: topicPath(phaseId, topicId),
    canonical,
    title: clip(title, 70),
    description,
    robots: topic.status === "ready" ? undefined : "noindex, follow",
    jsonLd: graph(
      resource,
      breadcrumbs([
        ["Home", "/"],
        [info.name, dashboardPath(phase.pathId)],
        [`Phase ${phase.number}: ${phase.title}`, roadmapPath(phase.pathId)],
        [lesson?.title || topic.title, canonical],
      ]),
    ),
  };
}

/** Pages that should never be indexed (auth, 404). */
export function seoNoindex(path, title) {
  return { path, title: `${title} | ${SITE.name}`, description: SITE.description, robots: "noindex, follow" };
}

export { abs as absoluteUrl, PATH_INFO };
