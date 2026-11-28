import { useAuth } from "@/providers/auth-provider";
import { firstFreeLesson, freeModuleTitle, isFreeTopic } from "@/lib/access-rules";

/**
 * Guest access rule: each path's first module(s) (FREE_MODULES in curriculum.js) are open to
 * everyone; every other lesson unlocks after signing in. The pure rules live in access-rules.js.
 *
 * Note: this is a UX gate, not content protection — lesson content ships with the site bundle.
 * To truly protect content, lessons would need to be served by AMJ-CORE behind auth.
 */
export { firstFreeLesson, freeModuleTitle, isFreeTopic };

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
