import { useEffect } from "react";
import { matchPath, useLocation } from "react-router-dom";
import { CURRICULA, DEFAULT_PATH, pathOfPhase } from "@/content/curriculum";

const KEY = "amj-active-path";

function remembered() {
  try {
    const v = localStorage.getItem(KEY);
    return v && CURRICULA[v] ? v : DEFAULT_PATH;
  } catch {
    return DEFAULT_PATH;
  }
}

/**
 * Which learning path the app shell is showing:
 *  /path/:pathId/...           → that path
 *  /learn/:phaseId/:topicId    → the path that owns the phase
 *  anything else (login, …)    → the last path you used
 */
export function useActivePathId() {
  const { pathname } = useLocation();
  const byPath = matchPath("/path/:pathId/*", pathname)?.params.pathId;
  const byLesson = matchPath("/learn/:phaseId/:topicId", pathname)?.params.phaseId;
  const id = (byPath && CURRICULA[byPath] && byPath) || (byLesson && pathOfPhase(byLesson)) || remembered();

  useEffect(() => {
    try {
      localStorage.setItem(KEY, id);
    } catch {
      /* ignore */
    }
  }, [id]);

  return id;
}

/** Last-used path outside of React (e.g. for redirects). */
export const lastPathId = remembered;
