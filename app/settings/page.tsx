"use client";

import { useState } from "react";
import { useThemeColors, useThemeKey, themes, themeOrder, setTheme, fontSize, fontWeight, spacing, borderRadius, transition } from "@/lib/tokens";
import { Panel } from "@/components/ui/primitives/Panel";
import { Check } from "lucide-react";

const THEME_DESC: Record<string, string> = {
  bengal: "Warm-neutral dark theme — ivory, taupe, cream, bronze",
  "sakura-night": "Dark plum-charcoal theme — tender rose & sakura pink accents",
  "sakura-blossom": "Light pastel theme — papaya whip, baby pink, deep plum text",
};

export default function SettingsPage() {
  const colors = useThemeColors();
  const active = useThemeKey();
  const [saving, setSaving] = useState<string | null>(null);

  const pick = async (key: (typeof themeOrder)[number]) => {
    if (key === active) return;
    setSaving(key);
    setTheme(key);
    try {
      await fetch("/api/theme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: key }),
      });
    } catch {
      /* theme already applied locally; server sync failed silently */
    }
    setSaving(null);
  };

  return (
    <div
      style={{
        backgroundColor: colors.bg.base,
        minHeight: "100vh",
        padding: spacing.md,
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
        gap: spacing.md,
        alignItems: "start",
      }}
    >
      <Panel title="Appearance">
        <div style={{ display: "flex", flexDirection: "column", gap: spacing.sm }}>
          {themeOrder.map((key) => {
            const th = themes[key];
            const isActive = key === active;
            return (
              <button
                key={key}
                onClick={() => pick(key)}
                disabled={saving !== null}
                role="radio"
                aria-checked={isActive}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: spacing.sm,
                  padding: spacing.sm,
                  borderRadius: borderRadius.md,
                  border: `1px solid ${isActive ? colors.accent.primary : colors.border.default}`,
                  background: isActive ? colors.bg.elevated : "transparent",
                  cursor: saving !== null ? "wait" : "pointer",
                  textAlign: "left",
                  transition: `border-color ${transition.fast}`,
                }}
              >
                {/* swatch */}
                <span
                  style={{
                    display: "inline-flex",
                    gap: 3,
                    flexShrink: 0,
                    padding: 4,
                    borderRadius: borderRadius.sm,
                    background: th.palette.bg.base,
                    border: `1px solid ${colors.border.muted}`,
                  }}
                >
                  {[th.palette.bg.surface, th.palette.accent.primary, th.palette.accent.secondary].map(
                    (c) => (
                      <span
                        key={c}
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: "50%",
                          backgroundColor: c,
                          display: "inline-block",
                        }}
                      />
                    )
                  )}
                </span>
                <span style={{ flex: 1 }}>
                  <span
                    style={{
                      display: "block",
                      fontWeight: fontWeight.semibold,
                      fontSize: fontSize.sm,
                      color: colors.text.primary,
                    }}
                  >
                    {th.label}
                  </span>
                  <span style={{ display: "block", fontSize: fontSize.xs, color: colors.text.secondary }}>
                    {THEME_DESC[key]}
                  </span>
                </span>
                {isActive && <Check size={15} color={colors.accent.success} />}
              </button>
            );
          })}
        </div>
        <p style={{ fontSize: fontSize.xs, color: colors.text.muted, marginTop: spacing.sm }}>
          Theme is saved globally — every visitor sees the same choice.
        </p>
      </Panel>

      <Panel title="About">
        <p style={{ fontSize: fontSize.xs, color: colors.text.secondary }}>
          pc-monitor v1.0 • Windows PC &amp; WSL2 monitoring
        </p>
        <p style={{ fontSize: fontSize.xs, color: colors.text.secondary, marginTop: spacing.xs }}>
          Flat design philosophy • No decorative effects • Information only
        </p>
      </Panel>
    </div>
  );
}
