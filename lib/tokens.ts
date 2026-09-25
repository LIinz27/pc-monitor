"use client";

// lib/tokens.ts — theme registry for pc-monitor.
// Three flat-color themes: "bengal" (Snow Bengal Dark), "sakura-night", "sakura-blossom".
// Bengal values are the original palette and MUST NOT change.
// JS reads `colors` (the active theme's palette); CSS mirrors it via
// [data-theme] blocks in globals.css. No glow, no gradients.

import { useEffect, useState } from "react";

export interface ThemePalette {
  bg: { base: string; surface: string; elevated: string; sidebar: string };
  border: { default: string; muted: string };
  text: { primary: string; secondary: string; muted: string };
  accent: {
    primary: string;
    secondary: string;
    success: string;
    warning: string;
    critical: string;
    info: string;
    purple: string;
    cyan: string;
  };
}

export const themes = {
  bengal: {
    label: "Bengal",
    palette: {
      bg: { base: "#1a1714", surface: "#242019", elevated: "#2e2921", sidebar: "#15120f" },
      border: { default: "#3a342b", muted: "#2a251f" },
      text: { primary: "#ece7dd", secondary: "#a89f8d", muted: "#6e675a" },
      accent: {
        primary: "#d6c9a8",
        secondary: "#b08d57",
        success: "#6fbf73",
        warning: "#d9a441",
        critical: "#d95d51",
        info: "#6a9fb5",
        purple: "#a488c4",
        cyan: "#5ab8bd",
      },
    },
  },
  "sakura-night": {
    label: "Sakura Night",
    palette: {
      bg: { base: "#1d1517", surface: "#261b1e", elevated: "#302226", sidebar: "#160f11" },
      border: { default: "#3d2c31", muted: "#2b1f22" },
      text: { primary: "#f2e6e9", secondary: "#b3a0a6", muted: "#7a6a70" },
      accent: {
        primary: "#e58aa8",
        secondary: "#c9a0c0",
        success: "#7fbc8a",
        warning: "#d9a05b",
        critical: "#d96a6a",
        info: "#7fa8c9",
        purple: "#b18ccf",
        cyan: "#6fb5bd",
      },
    },
  },
  "sakura-blossom": {
    label: "Sakura Blossom",
    palette: {
      bg: { base: "#f4e9ec", surface: "#fbf4f6", elevated: "#ffffff", sidebar: "#efdee3" },
      border: { default: "#e0ccd2", muted: "#ecdee2" },
      text: { primary: "#3d2b30", secondary: "#7a6069", muted: "#a8949b" },
      accent: {
        primary: "#d76a8e",
        secondary: "#c98aa6",
        success: "#5f9f6e",
        warning: "#c98a3b",
        critical: "#c95656",
        info: "#5a8caf",
        purple: "#9672b8",
        cyan: "#4f9ba3",
      },
    },
  },
} as const;

export type ThemeKey = keyof typeof themes;

export const themeOrder: ThemeKey[] = ["bengal", "sakura-night", "sakura-blossom"];

export function isThemeKey(v: unknown): v is ThemeKey {
  return typeof v === "string" && v in themes;
}

const THEME_KEY = "pcm.theme";
const DEFAULT_THEME: ThemeKey = "bengal";

/** Read persisted theme key (SSR-safe, falls back to bengal). */
export function getThemeKey(): ThemeKey {
  if (typeof window === "undefined") return DEFAULT_THEME;
  const attr = document.documentElement.getAttribute("data-theme");
  if (isThemeKey(attr)) return attr;
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (isThemeKey(stored)) return stored;
  } catch {
    /* ignore */
  }
  return DEFAULT_THEME;
}

export function setTheme(key: ThemeKey): void {
  document.documentElement.setAttribute("data-theme", key);
  try {
    localStorage.setItem(THEME_KEY, key);
  } catch {
    /* ignore */
  }
}

/** Returns the active theme key; re-renders when the theme changes. */
export function useThemeKey(): ThemeKey {
  const [key, setKey] = useState<ThemeKey>(DEFAULT_THEME);

  useEffect(() => {
    const apply = () => setKey(getThemeKey());
    apply();
    // The layout script sets data-theme before hydration; catch up on first paint.
    const raf = requestAnimationFrame(apply);
    const obs = new MutationObserver(apply);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => {
      cancelAnimationFrame(raf);
      obs.disconnect();
    };
  }, []);

  return key;
}

/** Active theme palette — components keep importing `colors` as before. */
export function useThemeColors(): ThemePalette {
  return themes[useThemeKey()].palette;
}

export const spacing = {
  xs: "4px",
  sm: "8px",
  md: "12px", // card padding (dense)
  lg: "16px",
  xl: "24px",
  "2xl": "32px",
} as const;

export const borderRadius = {
  none: "0",
  sm: "4px",
  md: "6px",
  lg: "6px",
  xl: "6px",
  full: "9999px",
} as const;

export const transition = {
  fast: "150ms",
  normal: "200ms",
  slow: "300ms",
} as const;

export const fontSize = {
  label: "11px", // uppercase labels, tracking-wide
  xs: "12px", // base data
  sm: "13px", // base data
  base: "14px",
  lg: "16px",
  xl: "20px",
} as const;

export const lineHeight = {
  tight: "1.25",
  normal: "1.5",
  relaxed: "1.625",
} as const;

export const fontWeight = {
  regular: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
} as const;

export const layout = {
  sidebarWidth: 220,
  sidebarCollapsedWidth: 56,
  topbarHeight: 44,
  rowHeight: 30, // dense list/table rows (28–32px)
} as const;

// Navigation structure
export const routes = {
  home: "/",
  services: "/services",
  logs: "/logs",
  alerts: "/alerts",
  settings: "/settings",
} as const;
