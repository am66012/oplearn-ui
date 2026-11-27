import { useCallback, useSyncExternalStore } from "react";

/**
 * Learner progress store.
 * Shape: { [topicId]: { sections: {id:true}, exercises: {id:true}, quizzes: {id:true}, meta, visitedAt } }
 *
 * Each owner has its own copy, so progress is never mixed between people on one browser:
 *   - guest:        sessionStorage "amj-progress-v1" — survives reloads, cleared when the tab closes
 *                   (GuestUnloadGuard warns before that happens; signing in saves it to the account)
 *   - signed in:    localStorage "amj-progress-v1:u:<userId>" (a cache) + the server (source of truth)
 * When signed in, every change is handed to a "sink" (see progress-sync.js) that saves it to the API.
 */
const GUEST_KEY = "amj-progress-v1";
const userKey = (id) => `${GUEST_KEY}:u:${id}`;

const store = (key) => (key === GUEST_KEY ? sessionStorage : localStorage);

// One-time move: guest progress used to live in localStorage.
try {
  const legacy = localStorage.getItem(GUEST_KEY);
  if (legacy) {
    if (!sessionStorage.getItem(GUEST_KEY)) sessionStorage.setItem(GUEST_KEY, legacy);
    localStorage.removeItem(GUEST_KEY);
  }
} catch {
  /* storage unavailable */
}

const listeners = new Set();
let owner = null; // null = guest, otherwise user id
let cache = read(GUEST_KEY);
let sink = null; // { topic(topicId, data), reset() }

function read(key) {
  try {
    return JSON.parse(store(key).getItem(key)) || {};
  } catch {
    return {};
  }
}

function persist(next) {
  const key = owner ? userKey(owner) : GUEST_KEY;
  try {
    store(key).setItem(key, JSON.stringify(next));
  } catch {
    /* storage unavailable — keep in memory */
  }
}

function write(next, changedTopic) {
  cache = next;
  persist(next);
  listeners.forEach((l) => l());
  if (owner && sink && changedTopic) sink.topic(changedTopic, next[changedTopic]);
}

const subscribe = (cb) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

/** Switch whose progress is shown. `data` (from the server) replaces the local copy when given. */
export function setProgressOwner(userId, data) {
  owner = userId || null;
  cache = data ?? read(owner ? userKey(owner) : GUEST_KEY);
  persist(cache);
  listeners.forEach((l) => l());
}

export function getProgressOwner() {
  return owner;
}

/** Guest progress, read directly (used to merge it into an account at sign-in). */
export function readGuestProgress() {
  return read(GUEST_KEY);
}

/** True when a guest has done anything worth warning about before the tab closes. */
export function hasGuestProgress() {
  const p = read(GUEST_KEY);
  return Object.values(p).some(
    (t) => Object.keys(t.sections || {}).length || Object.keys(t.exercises || {}).length || Object.keys(t.quizzes || {}).length
  );
}

export function clearGuestProgress() {
  try {
    sessionStorage.removeItem(GUEST_KEY);
  } catch {
    /* ignore */
  }
}

export function forgetUserCache(userId) {
  try {
    localStorage.removeItem(userKey(userId));
  } catch {
    /* ignore */
  }
}

export function setProgressSink(next) {
  sink = next;
}

export function useProgress() {
  return useSyncExternalStore(subscribe, () => cache);
}

export function useTopicProgress(topicId) {
  const all = useProgress();
  const topic = all[topicId] || {};

  const mark = useCallback(
    (kind, id, value = true) => {
      const current = cache[topicId] || {};
      const bucket = { ...(current[kind] || {}) };
      if (value) bucket[id] = true;
      else delete bucket[id];
      write({ ...cache, [topicId]: { ...current, [kind]: bucket, visitedAt: Date.now() } }, topicId);
    },
    [topicId]
  );

  /**
   * Record a visit. Also stores the lesson's section/exercise ids (`meta`) so the sidebar,
   * home and roadmap can show completion WITHOUT downloading every lesson's content.
   */
  const touch = useCallback(
    (lesson) => {
      const current = cache[topicId] || {};
      const meta = lesson ? { sections: lesson.sections.map((s) => s.id), exercises: lesson.exercises.map((e) => e.id) } : current.meta;
      write({ ...cache, [topicId]: { ...current, meta, visitedAt: Date.now() } }, topicId);
    },
    [topicId]
  );

  return { topic, mark, touch };
}

/** Clears the current owner's progress (and the server copy when signed in). */
export function resetProgress() {
  write({});
  if (owner && sink) sink.reset();
}

/** Percentage of trackable items done for a loaded lesson definition. */
export function lessonCompletion(lesson, topic = {}) {
  return completion(lesson.sections.map((s) => s.id), lesson.exercises.map((e) => e.id), topic);
}

/** Same percentage from stored progress alone (uses ids saved on the last visit; 0 if never visited). */
export function topicCompletion(topic = {}) {
  if (!topic.meta) return 0;
  return completion(topic.meta.sections, topic.meta.exercises, topic);
}

/** Exercises solved / known for a topic, from stored progress. */
export function topicExercises(topic = {}) {
  const ids = topic.meta?.exercises || [];
  return { solved: ids.filter((id) => topic.exercises?.[id]).length, total: ids.length };
}

function completion(sections, exercises, topic) {
  const total = sections.length + exercises.length;
  if (!total) return 0;
  const done =
    sections.filter((id) => topic.sections?.[id]).length + exercises.filter((id) => topic.exercises?.[id]).length;
  return Math.round((done / total) * 100);
}
