import { useSyncExternalStore } from "react";
import { api } from "./api";

/** Store shape ({id:true} maps) ↔ API shape (id arrays). */
export function topicToApi(topicId, t = {}) {
  return {
    topicId,
    sections: Object.keys(t.sections || {}),
    exercises: Object.keys(t.exercises || {}),
    quizzes: Object.keys(t.quizzes || {}),
    ...(t.meta ? { meta: t.meta } : {}),
    ...(t.visitedAt ? { visitedAt: t.visitedAt } : {}),
  };
}

const toMap = (ids = []) => Object.fromEntries(ids.map((id) => [id, true]));

export function topicsFromApi(list = []) {
  return Object.fromEntries(
    list.map((t) => [
      t.topicId,
      {
        sections: toMap(t.sections),
        exercises: toMap(t.exercises),
        quizzes: toMap(t.quizzes),
        ...(t.meta ? { meta: t.meta } : {}),
        ...(t.visitedAt ? { visitedAt: t.visitedAt } : {}),
      },
    ])
  );
}

// ── sync status (for the header menu)
let status = "idle"; // idle | saving | error
const listeners = new Set();
const setStatus = (s) => {
  status = s;
  listeners.forEach((l) => l());
};
export function useSyncStatus() {
  return useSyncExternalStore(
    (cb) => (listeners.add(cb), () => listeners.delete(cb)),
    () => status
  );
}

/**
 * Debounced saver: batches rapid changes per topic, retries failures, and flushes when the tab hides.
 * Returns the sink object expected by setProgressSink().
 */
export function createProgressSaver() {
  const dirty = new Map(); // topicId → latest data
  let timer = null;

  const flush = async () => {
    clearTimeout(timer);
    timer = null;
    if (!dirty.size) return;
    const batch = [...dirty.entries()];
    dirty.clear();
    setStatus("saving");
    try {
      await Promise.all(batch.map(([id, data]) => api.put(`/progress/${id}`, withoutId(topicToApi(id, data)))));
      setStatus(dirty.size ? "saving" : "idle");
    } catch {
      // keep the newest version of each failed topic and retry later
      batch.forEach(([id, data]) => !dirty.has(id) && dirty.set(id, data));
      setStatus("error");
      timer = setTimeout(flush, 10000);
    }
  };

  const onHide = () => {
    if (document.visibilityState !== "hidden" || !dirty.size) return;
    // keepalive lets the request finish even if the tab is closing
    for (const [id, data] of dirty) {
      fetch(`${api.defaults.baseURL}/progress/${id}`, {
        method: "PUT",
        credentials: "include",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(withoutId(topicToApi(id, data))),
      }).catch(() => {});
    }
    dirty.clear();
  };
  document.addEventListener("visibilitychange", onHide);

  return {
    topic(topicId, data) {
      dirty.set(topicId, data);
      setStatus("saving");
      clearTimeout(timer);
      timer = setTimeout(flush, 800);
    },
    async reset() {
      dirty.clear();
      clearTimeout(timer);
      try {
        await api.delete("/progress");
        setStatus("idle");
      } catch {
        setStatus("error");
      }
    },
    dispose() {
      document.removeEventListener("visibilitychange", onHide);
      clearTimeout(timer);
      dirty.clear();
      setStatus("idle");
    },
  };
}

function withoutId({ topicId: _id, ...rest }) {
  return rest;
}
