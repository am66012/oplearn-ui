/**
 * Build-time prerender for SEO. Run after `vite build` (see package.json "build").
 *
 * For every public route it writes dist/<route>/index.html: the built app shell with
 *  - a route-specific <head> (title, description, canonical, robots, Open Graph, Twitter, JSON-LD)
 *  - readable, crawlable content inside #root (headings, outcomes, section text, internal links)
 * React replaces #root on load, so visitors get the normal app; crawlers and link previews get
 * real content without running JavaScript. Also writes sitemap.xml and robots.txt.
 *
 * Metadata comes from src/lib/seo.js — the same functions the app uses at runtime.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
// The untouched app shell. Saved once as app-shell.html: it's the template for every page and the
// right SPA fallback for routes that aren't prerendered (e.g. /login) — configure your host to
// serve it for unknown paths, not index.html (which becomes the landing page).
const shellFile = path.join(dist, "app-shell.html");
const built = fs.readFileSync(path.join(dist, "index.html"), "utf8");
if (built.includes("<!-- seo:start")) fs.writeFileSync(shellFile, built);
const template = fs.readFileSync(shellFile, "utf8");
if (!template.includes("<!-- seo:start")) throw new Error("app shell has no <!-- seo:start --> block — run vite build first");

const vite = await createServer({ root, logLevel: "error", server: { middlewareMode: true }, appType: "custom" });
const load = (p) => vite.ssrLoadModule(p);
const seo = await load("/src/lib/seo.js");
const { SITE, FAQ } = await load("/src/content/site.js");
const cur = await load("/src/content/curriculum.js");
const { PATHS } = await load("/src/content/paths.js");
const { loadLesson, hasLesson } = await load("/src/content/lessons/index.js");
const { isFreeTopic } = await load("/src/lib/access-rules.js");

// ---------- helpers ----------
const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const plain = (s = "") =>
  String(s).replace(/`([^`]+)`/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*([^*\s][^*]*)\*/g, "$1");
const a = (href, text) => `<a href="${esc(href)}">${esc(text)}</a>`;
const today = new Date().toISOString().slice(0, 10);

function head(meta) {
  const url = SITE.url + (meta.canonical || meta.path);
  const img = SITE.url + SITE.image;
  const tags = [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    `<meta name="robots" content="${esc(meta.robots || "index, follow, max-image-preview:large")}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta name="oplearn:prerendered" content="${esc(meta.path)}" />`,
    `<meta property="og:site_name" content="${esc(SITE.name)}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:type" content="${meta.path.startsWith("/learn/") ? "article" : "website"}" />`,
    `<meta property="og:image" content="${esc(img)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${esc(img)}" />`,
  ];
  if (meta.jsonLd) tags.push(`<script type="application/ld+json" id="seo-jsonld">${JSON.stringify(meta.jsonLd).replace(/</g, "\\u003c")}</script>`);
  return tags.map((t) => "    " + t).join("\n");
}

const SHELL_CSS = `<style>#seo-shell{max-width:860px;margin:0 auto;padding:32px 20px;font:16px/1.65 system-ui,sans-serif}#seo-shell h1{font-size:2rem;line-height:1.2;margin:.4em 0}#seo-shell h2{font-size:1.3rem;margin:1.4em 0 .4em}#seo-shell ul{padding-left:1.2em;list-style:disc}#seo-shell nav a{margin-right:1em}#seo-shell a{color:#0d9488}</style>`;

const siteNav = () =>
  `<nav aria-label="Site">${a("/", SITE.name)}${a("/paths", "Learning paths")}${PATHS.filter((p) => p.status === "available").map((p) => a(cur.dashboardPath(p.id), p.title)).join("")}</nav>`;

function page(meta, body) {
  const html = template
    .replace(/[ \t]*<!-- seo:start[\s\S]*?<!-- seo:end -->/, head(meta))
    .replace('<div id="root"></div>', `<div id="root">${SHELL_CSS}<div id="seo-shell">${siteNav()}<main>${body}</main></div></div>`);
  if (html === template) throw new Error("template replacement failed for " + meta.path);
  const file = meta.path === "/" ? path.join(dist, "index.html") : path.join(dist, meta.path, "index.html");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

// ---------- page bodies ----------
const lessonList = (pathId) =>
  cur.CURRICULA[pathId]
    .filter((p) => p.groups.length)
    .map(
      (p) =>
        `<h2>Phase ${p.number}: ${esc(p.title)}</h2><p>${esc(p.summary)}</p>` +
        p.groups
          .map((g) => `<h3>${esc(g.title)}</h3><ul>${g.topics.map((t) => `<li>${t.status === "ready" ? a(cur.topicPath(p.id, t.id), t.title) : esc(t.title) + " (coming soon)"}</li>`).join("")}</ul>`)
          .join(""),
    )
    .join("");

const sitemap = [];
const add = (meta, priority) => {
  if (!meta.robots?.includes("noindex") && !(meta.canonical && meta.canonical !== meta.path)) sitemap.push({ loc: SITE.url + meta.path, priority });
};

// landing
{
  const meta = seo.seoLanding();
  const body =
    `<h1>Learn AI/ML and data analytics by doing</h1><p>${esc(SITE.description)}</p>` +
    `<h2>Learning paths</h2><ul>${PATHS.map((p) => `<li>${p.status === "available" ? a(cur.dashboardPath(p.id), p.title) : esc(p.title) + " (coming soon)"} — ${esc(p.description)}</li>`).join("")}</ul>` +
    `<h2>Frequently asked questions</h2>${FAQ.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("")}`;
  page(meta, body);
  add(meta, "1.0");
}

// /paths
{
  const meta = seo.seoPaths();
  const body = `<h1>Choose your learning path</h1>${PATHS.map((p) => `<h2>${p.status === "available" ? a(cur.dashboardPath(p.id), p.title) : esc(p.title)}</h2><p>${esc(p.tagline)}. ${esc(p.description)}</p><p>Skills: ${esc(p.skills.join(", "))}. Roles: ${esc(p.roles.join(", "))}.</p>`).join("")}`;
  page(meta, body);
  add(meta, "0.9");
}

// path dashboards and roadmaps
for (const pathId of Object.keys(cur.CURRICULA)) {
  const info = seo.PATH_INFO[pathId];
  const dash = seo.seoPath(pathId);
  page(dash, `<h1>${esc(info.title)}</h1><p>${esc(info.description)}</p>${a(cur.roadmapPath(pathId), "See the full roadmap")}${lessonList(pathId)}`);
  add(dash, "0.9");

  const road = seo.seoRoadmap(pathId);
  const phases = cur.CURRICULA[pathId]
    .map((p) => `<h2 id="${esc(p.id)}">Phase ${p.number}: ${esc(p.title)}${p.weeks ? ` (weeks ${esc(p.weeks)})` : ""}</h2><p>${esc(p.summary)}</p>${p.groups.length ? `<ul>${cur.allTopics(p).map((t) => `<li>${t.status === "ready" ? a(cur.topicPath(p.id, t.id), t.title) : esc(t.title)}</li>`).join("")}</ul>` : ""}`)
    .join("");
  page(road, `<h1>${esc(info.name.replace(" path", ""))} roadmap</h1><p>${esc(road.description)}</p>${phases}`);
  add(road, "0.7");
}

// lessons (every URL, including duplicates of shared lessons, which canonicalize to one)
let lessonCount = 0;
for (const pathId of Object.keys(cur.CURRICULA)) {
  const entries = cur.pathTopics(pathId);
  for (const [i, { phase, topic }] of entries.entries()) {
    if (topic.status !== "ready" || !hasLesson(topic.id)) continue;
    const lesson = await loadLesson(topic.id);
    const meta = seo.seoLesson(phase.id, topic.id, lesson);
    const free = isFreeTopic(phase.id, topic.id);
    const sections = lesson.sections
      .map((s) => {
        const text = s.blocks
          .filter((b) => b.type === "p" || b.type === "list")
          .map((b) => (b.type === "p" ? `<p>${esc(plain(b.text))}</p>` : `<ul>${b.items.map((it) => `<li>${esc(plain(it))}</li>`).join("")}</ul>`))
          .join("");
        return `<h2>${esc(s.title)}</h2>${s.kicker ? `<p><em>${esc(s.kicker)}</em></p>` : ""}${text}`;
      })
      .join("");
    const prev = entries.slice(0, i).reverse().find((e) => e.topic.status === "ready");
    const next = entries.slice(i + 1).find((e) => e.topic.status === "ready");
    const body =
      `<nav aria-label="Breadcrumb">${a(cur.dashboardPath(pathId), seo.PATH_INFO[pathId].name)} › ${a(cur.roadmapPath(pathId, phase.id), `Phase ${phase.number}: ${phase.title}`)}</nav>` +
      `<article><h1>${esc(lesson.title)}</h1><p>${esc(plain(lesson.subtitle))}</p>` +
      `<p>${lesson.minutes} min · interactive lesson with runnable code${lesson.exercises.length ? ` and ${lesson.exercises.length} graded exercises` : ""}.</p>` +
      `<h2>What you'll be able to do</h2><ul>${lesson.outcomes.map((o) => `<li>${esc(plain(o))}</li>`).join("")}</ul>` +
      (free ? sections : `<div class="oplearn-gated"><p>The full lesson is free with an account.</p>${lesson.sections.map((s) => `<h2>${esc(s.title)}</h2>`).join("")}</div>`) +
      `</article><nav aria-label="Lessons">${prev ? `Previous: ${a(cur.topicPath(prev.phase.id, prev.topic.id), prev.topic.title)} ` : ""}${next ? `Next: ${a(cur.topicPath(next.phase.id, next.topic.id), next.topic.title)}` : ""}</nav>`;
    page(meta, body);
    add(meta, free ? "0.8" : "0.6");
    lessonCount++;
  }
}

// sitemap + robots
const xml =
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  sitemap.map((u) => `  <url><loc>${esc(u.loc)}</loc><lastmod>${today}</lastmod><priority>${u.priority}</priority></url>`).join("\n") +
  `\n</urlset>\n`;
fs.writeFileSync(path.join(dist, "sitemap.xml"), xml);
fs.writeFileSync(path.join(dist, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE.url}/sitemap.xml\n`);

await vite.close();
console.log(`prerendered ${lessonCount} lesson URLs + ${2 + 2 * Object.keys(cur.CURRICULA).length} other pages · sitemap: ${sitemap.length} canonical URLs`);
