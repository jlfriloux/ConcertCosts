"use client";

import { Palette } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

const THEMES = [
  "night",
  "dark",
  "synthwave",
  "luxury",
  "forest",
  "aqua",
  "business",
  "light",
];

type ThemeSelectorProps = {
  className?: string;
  compact?: boolean;
};

export function ThemeSelector({ className = "", compact = false }: ThemeSelectorProps) {
  const { theme, setTheme } = useTheme();

  return (
    <label className={`flex items-center gap-2 ${className}`}>
      {!compact && (
        <span className="flex items-center gap-1.5 text-sm opacity-80 whitespace-nowrap">
          <Palette className="h-4 w-4" aria-hidden />
          Theme
        </span>
      )}
      <select
        className="select select-bordered select-sm w-full max-w-[10rem] h-10"
        value={theme}
        onChange={(e) => setTheme(e.target.value)}
        aria-label="Choose app theme"
      >
        {THEMES.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>
    </label>
  );
}
