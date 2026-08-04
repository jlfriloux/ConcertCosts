"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

const THEME_KEY = "concert-costs-theme";
const DEFAULT_THEME = "night";
const ALLOWED_THEMES = new Set([
  "night",
  "dark",
  "synthwave",
  "luxury",
  "forest",
  "aqua",
  "business",
  "light",
]);

type ThemeContextValue = {
  theme: string;
  setTheme: (theme: string) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState(DEFAULT_THEME);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved && ALLOWED_THEMES.has(saved)) {
      setThemeState(saved);
    } else if (saved) {
      localStorage.setItem(THEME_KEY, DEFAULT_THEME);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme, ready]);

  function setTheme(next: string) {
    if (!ALLOWED_THEMES.has(next)) return;
    setThemeState(next);
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
