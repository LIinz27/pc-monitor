"use client";

// Theme switcher — dropdown: bengal / sakura-night / sakura-blossom.
// Global persistence: POST /api/theme (server-side data/theme.json) so all
// visitors share the theme. localStorage kept as instant-apply fallback.

import { useEffect, useRef, useState } from "react";
import { Check, Palette } from "lucide-react";
import {
  borderRadius,
  fontSize,
  fontWeight,
  spacing,
  themeOrder,
  themes,
  useThemeColors,
  useThemeKey,
  setTheme,
} from "@/lib/tokens";

export function ThemeSwitcher() {
  const colors = useThemeColors();
  const key = useThemeKey();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLSpanElement>(null);

  // Sync from server once on mount — global theme wins over stale localStorage.
  useEffect(() => {
    fetch("/api/theme")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { theme?: string } | null) => {
        if (d?.theme && themeOrder.includes(d.theme as never)) setTheme(d.theme as never);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const pick = (next: string) => {
    setTheme(next as never);
    setOpen(false);
    fetch("/api/theme", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ theme: next }),
    }).catch(() => {});
  };

  return (
    <span ref={wrapRef} style={{ position: "relative", display: "inline-flex" }}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={`Theme: ${themes[key].label} — click to switch`}
        title={`Theme: ${themes[key].label}`}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: spacing.xs,
          padding: `4px ${spacing.sm}px`,
          background: "transparent",
          border: `1px solid ${colors.border.default}`,
          borderRadius: borderRadius.md,
          color: colors.text.secondary,
          fontSize: fontSize.xs,
          fontWeight: fontWeight.medium,
          cursor: "pointer",
        }}
      >
        <Palette size={14} />
        {themes[key].label}
      </button>
      {open && (
        <div
          role="menu"
          style={{
            position: "absolute",
            top: "calc(100% + 6px)",
            right: 0,
            zIndex: 1000,
            minWidth: 180,
            backgroundColor: colors.bg.elevated,
            border: `1px solid ${colors.border.default}`,
            borderRadius: borderRadius.md,
            boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
            padding: `${spacing.xs}px 0`,
            display: "flex",
            flexDirection: "column",
          }}
        >
          {themeOrder.map((t) => {
            const th = themes[t];
            const active = t === key;
            return (
              <button
                key={t}
                role="menuitem"
                onClick={() => pick(t)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: spacing.sm,
                  padding: `6px ${spacing.md}px`,
                  background: "transparent",
                  border: "none",
                  color: active ? colors.accent.primary : colors.text.primary,
                  fontSize: fontSize.sm,
                  fontWeight: active ? fontWeight.semibold : fontWeight.regular,
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <span style={{ display: "inline-flex", gap: 3 }}>
                  {[th.palette.bg.base, th.palette.accent.primary, th.palette.accent.secondary].map(
                    (c) => (
                      <span
                        key={c}
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          backgroundColor: c,
                          display: "inline-block",
                        }}
                      />
                    )
                  )}
                </span>
                {th.label}
                {active && <Check size={13} style={{ marginLeft: "auto" }} />}
              </button>
            );
          })}
        </div>
      )}
    </span>
  );
}
