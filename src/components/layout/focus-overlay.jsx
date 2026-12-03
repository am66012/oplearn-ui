import { useEffect } from "react";
import { clearFocus, useFocusMode } from "@/lib/focus-mode";

/**
 * The tint behind a focused card (see lib/focus-mode.js). It covers the whole app — sidebar and header
 * included — while the focused card sits above it. Clicking the tint or pressing Esc clears the focus;
 * the mouse wheel still scrolls the lesson underneath.
 */
export function FocusOverlay() {
  const { enabled, focusedId } = useFocusMode();
  const active = enabled && !!focusedId;

  useEffect(() => {
    if (!active) return;
    const onKey = (e) => e.key === "Escape" && clearFocus();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  if (!active) return null;
  return (
    <div
      aria-hidden="true"
      data-testid="focus-overlay"
      className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[1.5px] duration-200 animate-in fade-in-0 motion-reduce:animate-none"
      onClick={clearFocus}
      onWheel={(e) => document.getElementById("main-scroll")?.scrollBy({ top: e.deltaY })}
    />
  );
}
