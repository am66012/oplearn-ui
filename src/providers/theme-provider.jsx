import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export const THEME_PACKS = [
  { id: "theme-1", name: "Medical Teal", swatch: "#0EA5A4" },
  { id: "theme-2", name: "Modern Indigo", swatch: "#4F46E5" },
  { id: "theme-3", name: "Hybrid Teal-Indigo", swatch: "#0EA5A4" },
  { id: "theme-4", name: "Coral Flame", swatch: "#E94F37" },
  { id: "theme-5", name: "Olive Grove", swatch: "#606C38" },
  { id: "theme-6", name: "Sunset Orange", swatch: "#F79256" },
];

const ThemeContext = createContext(null);

function readStored(key, fallback) {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function store(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
}

export function ThemeProvider({ children }) {
  const [pack, setPackState] = useState(() => readStored("amj-theme-pack", "theme-1"));
  const [mode, setModeState] = useState(() => {
    const stored = readStored("amj-color-mode", null);
    if (stored) return stored;
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", pack);
    root.classList.toggle("dark", mode === "dark");
  }, [pack, mode]);

  const setPack = useCallback((p) => {
    store("amj-theme-pack", p);
    setPackState(p);
  }, []);

  const toggleMode = useCallback(() => {
    setModeState((m) => {
      const next = m === "dark" ? "light" : "dark";
      store("amj-color-mode", next);
      return next;
    });
  }, []);

  const value = useMemo(() => ({ pack, setPack, mode, toggleMode }), [pack, setPack, mode, toggleMode]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
