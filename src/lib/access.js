import { FREE_MODULES, PHASES, topicPath } from "@/content/curriculum";
import { useAuth } from "@/providers/auth-provider";

/**
 * Guest access rule: each path's first module(s) (FREE_MODULES in curriculum.js) are open to
 * everyone; every other lesson unlocks after signing in. Checked per (phase, topic), because a
 * shared lesson can be free in one path and locked in another.
 *
 * Note: this is a UX gate, not content protection — lesson content ships with the site bundle.
 * To truly protect content, lessons would need to be served by AMJ-CORE behind auth.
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

/** { locked, checking } for a lesson, for the current visitor. */
export function useTopicAccess(phaseId, topicId) {
  const { user, isLoading } = useAuth();
  if (isFreeTopic(phaseId, topicId) || user) return { locked: false, checking: false };
  return { locked: !isLoading, checking: isLoading };
}

/** True when the current visitor is a guest (and auth has finished loading). */
export function useIsGuest() {
  const { user, isLoading } = useAuth();
  return !isLoading && !user;
}
