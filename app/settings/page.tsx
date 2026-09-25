"use client";

import { useState } from "react";
import { useThemeColors, fontSize, fontWeight, spacing, borderRadius, transition } from "@/lib/tokens";
import { Panel } from "@/components/ui/primitives/Panel";
import { Badge } from "@/components/ui/primitives/Badge";

export default function SettingsPage() {
  const colors = useThemeColors();
  const [autoRefresh, setAutoRefresh] = useState(true);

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
      <Panel title="Data Collection">
        <label className="flex items-center justify-between cursor-pointer">
          <span style={{ color: colors.text.primary, fontSize: fontSize.sm }}>Auto-refresh</span>
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            style={{
              width: 40,
              height: 22,
              background: autoRefresh ? colors.accent.success : colors.border.muted,
              borderRadius: borderRadius.full,
              position: "relative",
              transition: `background-color ${transition.fast}`,
              outline: "none",
              border: "none",
              cursor: "pointer",
            }}
            role="switch"
            aria-checked={autoRefresh}
          >
            <span
              style={{
                width: 16,
                height: 16,
                background: colors.text.primary,
                borderRadius: "50%",
                position: "absolute",
                top: 3,
                left: autoRefresh ? "calc(100% - 19px)" : 3,
                transition: `left ${transition.fast}`,
              }}
            />
          </button>
        </label>
        <p style={{ fontSize: fontSize.xs, color: colors.text.secondary, marginTop: spacing.sm }}>
          Automatically refresh data every 5 seconds when enabled
        </p>
      </Panel>

      <Panel title="Appearance">
        <div
          style={{
            padding: spacing.md,
            borderRadius: borderRadius.md,
            border: `1px solid ${colors.accent.primary}`,
            background: colors.bg.elevated,
          }}
        >
          <div className="flex items-center justify-between">
            <h3 style={{ fontWeight: fontWeight.semibold, fontSize: fontSize.sm, color: colors.text.primary }}>
              Snow Bengal Dark
            </h3>
            <Badge variant="success">Active</Badge>
          </div>
          <p style={{ fontSize: fontSize.xs, color: colors.text.secondary, marginTop: spacing.xs }}>
            Warm-neutral dark theme — ivory, taupe, cream, bronze
          </p>
        </div>
        <p style={{ fontSize: fontSize.xs, color: colors.text.muted, marginTop: spacing.sm }}>
          Dark mode is fixed. Light mode is not planned.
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
