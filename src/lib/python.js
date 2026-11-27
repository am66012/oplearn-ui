import { useEffect, useSyncExternalStore } from "react";

/**
 * Single shared Python runtime (Pyodide in a Web Worker).
 * - Lazy: the ~10MB runtime downloads the first time a lesson needs it.
 * - Packages (numpy, pandas, matplotlib, scikit-learn…) install automatically on first import.
 * - Safe: a run that exceeds the timeout (e.g. an infinite loop) kills and restarts the worker.
 *   Time spent installing packages doesn't count toward the timeout.
 */
let worker = null;
let status = "idle"; // idle | loading | ready | error
let installing = null; // e.g. ["pandas"] while packages download
let seq = 0;
const pending = new Map();
const listeners = new Set();

const emit = () => listeners.forEach((l) => l());

function setStatus(next) {
  status = next;
  emit();
}

function armTimer(id) {
  const p = pending.get(id);
  if (!p) return;
  clearTimeout(p.timer);
  p.timer = setTimeout(() => {
    pending.delete(id);
    restart();
    p.resolve({
      ok: false,
      output: [],
      error: `TimeoutError: code ran longer than ${p.timeout / 1000}s and was stopped.\nCheck for an infinite loop.`,
    });
  }, p.timeout);
}

function spawn() {
  setStatus("loading");
  worker = new Worker("/pyodide-worker.js");
  worker.onmessage = (event) => {
    const msg = event.data;
    if (msg.type === "ready") {
      setStatus("ready");
      // start the clocks of runs that were queued while Python loaded
      pending.forEach((_, id) => armTimer(id));
    } else if (msg.type === "load-error") setStatus("error");
    else if (msg.type === "phase") {
      const p = pending.get(msg.id);
      if (msg.phase === "packages") {
        if (p) clearTimeout(p.timer); // downloads don't count toward the run timeout
        installing = msg.names;
        emit();
      } else {
        installing = null;
        emit();
        armTimer(msg.id);
      }
    } else if (msg.type === "result") {
      const p = pending.get(msg.id);
      installing = null;
      emit();
      if (p) {
        clearTimeout(p.timer);
        pending.delete(msg.id);
        p.resolve(msg);
      }
    }
  };
  worker.onerror = () => setStatus("error");
}

export function ensurePython() {
  if (!worker) spawn();
}

function restart() {
  worker?.terminate();
  worker = null;
  installing = null;
  spawn();
}

/** Run Python source. Resolves to { ok, output: [{stream,text}|{stream:"image",src}], error?, ms }. */
export function runPython(code, { timeout = 15000 } = {}) {
  ensurePython();
  const id = ++seq;
  return new Promise((resolve) => {
    pending.set(id, { resolve, timer: null, timeout });
    if (status === "ready") armTimer(id); // otherwise armed once the runtime is ready
    worker.postMessage({ id, code });
  });
}

/** Run code and parse a JSON payload it prints after a marker line. */
export async function runPythonJSON(code, opts) {
  const res = await runPython(code, opts);
  const marker = "__AMJ_JSON__";
  const line = res.output.find((o) => o.stream === "stdout" && o.text.startsWith(marker));
  let data = null;
  if (line) {
    try {
      data = JSON.parse(line.text.slice(marker.length));
    } catch {
      data = null;
    }
  }
  return { ...res, data, output: res.output.filter((o) => o !== line) };
}

const subscribe = (cb) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

/** React hook: current runtime status; warms the runtime when `warm` is true. */
export function usePythonStatus(warm = false) {
  useEffect(() => {
    if (warm) ensurePython();
  }, [warm]);
  return useSyncExternalStore(subscribe, () => status);
}

/** React hook: package names currently being installed, or null. */
export function usePythonInstalling() {
  return useSyncExternalStore(subscribe, () => installing);
}
