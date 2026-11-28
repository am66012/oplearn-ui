import { FREE_MODULES, PHASES, topicPath } from "@/content/curriculum";

/**
 * Guest access rule, without React: each path's FREE_MODULES (curriculum.js) are open to everyone;
 * every other lesson needs a (free) account. Shared by the app (lib/access.js) and the SEO
 * metadata / build-time prerender (lib/seo.js).
 */
const FREE = new Set(
  Object.values(FREE_MODULES)
    .flat()
    .flatMap(([phaseId, groupIndex]) => {
      const group = PHASES.find((p) => p.id === phaseId)?.groups[groupIndex];
      return (group?.topics ?? []).map((t) => `${phaseId}/${t.id}`);
    })
);

export const isFreeTopic = (phaseId, topicId) => FREE.has(`${phaseId}/${topicId}`);

/** Titles of a path's free module(s), e.g. "Types & Collections". */
export function freeModuleTitle(pathId) {
  return (FREE_MODULES[pathId] ?? []).map(([phaseId, gi]) => PHASES.find((p) => p.id === phaseId)?.groups[gi]?.title).filter(Boolean).join(" and ");
}

/** Link to the first free lesson of a path. */
export function firstFreeLesson(pathId) {
  const [phaseId, gi] = (FREE_MODULES[pathId] ?? [])[0] ?? [];
  const topic = PHASES.find((p) => p.id === phaseId)?.groups[gi]?.topics.find((t) => t.status === "ready");
  return topic ? topicPath(phaseId, topic.id) : "/paths";
}

