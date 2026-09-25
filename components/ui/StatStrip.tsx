"use client";

import { ReactNode } from "react";
import { AreaChart, Area, ResponsiveContainer } from "recharts";
import { useThemeColors, fontSize, fontWeight, spacing } from "@/lib/tokens";

export interface StatStripItem {
  label: string;
  value: string;
  sub?: string;
  tone?: "default" | "success" | "warning" | "critical" | "info";
  spark?: number[];
  icon?: ReactNode;
}

const makeToneColor = (colors: ReturnType<typeof useThemeColors>): Record<NonNullable<StatStripItem["tone"]>, string> => ({
  default: colors.text.primary,
  success: colors.accent.success,
  warning: colors.accent.warning,
  critical: colors.accent.critical,
  info: colors.accent.info,
});

/**
 * Single thin row of compact stats: big mono tabular-nums value + tiny sparkline.
 * Grafana-style stat strip.
 */
export function StatStrip({ items }: { items: StatStripItem[] }) {
  const colors = useThemeColors();
  const toneColor = makeToneColor(colors);
  return (
    <div
      role="list"
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${items.length}, 1fr)`,
        backgroundColor: colors.bg.surface,
        border: `1px solid ${colors.border.default}`,
        borderRadius: 6,
        overflow: "hidden",
      }}
    >
      {items.map((it, i) => {
        const data = (it.spark ?? []).map((v, idx) => ({ idx, v }));
        return (
          <div
            key={it.label}
            role="listitem"
            aria-label={`${it.label}: ${it.value}`}
            style={{
              display: "flex",
              alignItems: "center",
              gap: spacing.sm,
              padding: `6px ${spacing.md}`,
              borderLeft: i === 0 ? "none" : `1px solid ${colors.border.default}`,
              minWidth: 0,
            }}
          >
            {it.icon && <span style={{ color: colors.text.muted, display: "inline-flex" }}>{it.icon}</span>}
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: fontSize.label,
                  color: colors.text.muted,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  lineHeight: "14px",
                }}
              >
                {it.label}
              </div>
              <div
                style={{
                  fontFamily: "var(--font-fira-code), ui-monospace, monospace",
                  fontVariantNumeric: "tabular-nums",
                  fontSize: fontSize.xl,
                  fontWeight: fontWeight.bold,
                  color: toneColor[it.tone ?? "default"],
                  lineHeight: "26px",
                  whiteSpace: "nowrap",
                }}
              >
                {it.value}
                {it.sub && (
                  <span style={{ fontSize: fontSize.xs, color: colors.text.muted, fontWeight: fontWeight.regular, marginLeft: 6 }}>
                    {it.sub}
                  </span>
                )}
              </div>
            </div>
            {data.length > 1 && (
              <div style={{ marginLeft: "auto", width: 64, height: 26, flexShrink: 0 }} aria-hidden>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data} margin={{ top: 2, bottom: 2, left: 0, right: 0 }}>
                    <Area
                      type="monotone"
                      dataKey="v"
                      stroke={toneColor[it.tone ?? "info"]}
                      strokeWidth={1}
                      fill={toneColor[it.tone ?? "info"]}
                      fillOpacity={0.15}
                      isAnimationActive={false}
                      dot={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
