import { useCallback, useEffect, useSyncExternalStore } from "react";

/**
 * Focus mode — a frontend-only flag (saved in this browser).
 *
 * Turning it on focuses the card in view; after that, clicking a lesson card focuses it: the card stays bright and everything else is tinted by
 * <FocusOverlay />. Clicking the focused card again (or the tint, or pressing Esc) clears the focus, and
 * another card can then be clicked.
 */
const KEY = "oplearn-focus-mode";

let state = { enabled: readEnabled(), focusedId: null, cards: 0 }; // cards = focusable cards on the page
const listeners = new Set();

function readEnabled() {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

function set(patch) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const getState = () => state;

export function setFocusMode(enabled) {
  try {
    localStorage.setItem(KEY, enabled ? "1" : "0");
  } catch {
    /* ignore — the flag just won't persist */
  }
  set({ enabled, focusedId: enabled ? cardInView() : null });
}

/** The card the reader is looking at: the first one whose body crosses the upper third of the screen. */
function cardInView() {
  if (typeof document === "undefined") return null;
  const line = window.innerHeight / 3;
  for (const el of document.querySelectorAll("[data-focus-card]")) {
    const r = el.getBoundingClientRect();
    if (r.height && r.bottom > line && r.top < window.innerHeight) return el.dataset.focusCard;
  }
  return null;
}

export const toggleFocusMode = () => setFocusMode(!state.enabled);
export function clearFocus() {
  if (state.focusedId) set({ focusedId: null });
}

export function useFocusMode() {
  return useSyncExternalStore(subscribe, getState, getState);
}

// Clicks on these never toggle focus off — they're for using the card, not for leaving it.
const INTERACTIVE = "button, a, input, textarea, select, label, summary, [role='button'], [role='tab'], [contenteditable='true'], .cm-editor";

/**
 * Makes a card focusable. Spread `props` on the card's root element and add `className`.
 *   const { props, className } = useFocusCard(`section-${id}`);
 */
export function useFocusCard(id) {
  const { enabled, focusedId } = useFocusMode();
  const focused = enabled && focusedId === id;

  // if the focused card unmounts (tab switch, navigation), drop the tint too
  useEffect(() => {
    set({ cards: state.cards + 1 });
    return () => set({ cards: state.cards - 1, focusedId: state.focusedId === id ? null : state.focusedId });
  }, [id]);

  const onClick = useCallback(
    (e) => {
      if (!state.enabled) return;
      if (state.focusedId !== id) {
        set({ focusedId: id }); // focus it — and let the click do whatever it was doing
        return;
      }
      // already focused: a click on plain card space (not a control, not a text selection) unfocuses
      if (e.target.closest(INTERACTIVE)) return;
      if (String(window.getSelection?.() ?? "").length > 0) return;
      set({ focusedId: null });
    },
    [id]
  );

  return {
    focused,
    props: { "data-focus-card": id, "data-focused": focused || undefined, onClick },
    className: enabled
      ? focused
        ? "relative z-50 ring-2 ring-primary/70 shadow-2xl transition-shadow"
        : "transition-shadow hover:ring-1 hover:ring-primary/40"
      : "",
  };
}
