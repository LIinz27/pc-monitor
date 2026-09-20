"use client";

// lib/tokens.ts — "Snow Bengal Dark" design system
// Warm-neutral dark palette: ivory, taupe, cream, bronze.
// Flat colors only — no glow, no gradients.

export const colors = {
  bg: {
    base: "#1a1714", // warm charcoal — main content background
    surface: "#242019", // card / panel background
    elevated: "#2e2921", // hover / elevated card
    sidebar: "#15120f", // sidebar, darker than content
    /** @deprecated legacy aliases kept for old pages — use base/surface/elevated */
    primary: "#1a1714",
    secondary: "#242019",
    tertiary: "#2e2921",
  },
  border: {
    default: "#3a342b",
    muted: "#2a251f",
  },
  text: {
    primary: "#ece7dd", // ivory
    secondary: "#a89f8d", // taupe
    muted: "#6e675a",
  },
  accent: {
    cream: "#d6c9a8", // brand highlight / active selector
    bronze: "#b08d57", // primary action, logo, links
    success: "#6fbf73",
    warning: "#d9a441",
    critical: "#d95d51",
    info: "#6a9fb5",
    purple: "#a488c4", // disk / storage
    cyan: "#5ab8bd", // network
  },
} as const;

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
