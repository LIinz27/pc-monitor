"use client";

import { CSSProperties, ReactNode } from "react";
import { useThemeColors, borderRadius, fontSize, fontWeight, spacing } from "@/lib/tokens";

interface PanelProps {
  children: ReactNode;
  title?: string;
  actions?: ReactNode;
  ariaLabel?: string;
  style?: CSSProperties;
  padded?: boolean;
}

/**
 * Grafana-style panel: thin header with uppercase tracking-wide title
 * and a bottom border; dense 12px body padding.
 */
export function Panel({ children, title, actions, ariaLabel, style, padded = true }: PanelProps) {
  const colors = useThemeColors();
  return (
    <section
      aria-label={ariaLabel ?? title}
      style={{
        backgroundColor: colors.bg.surface,
        border: `1px solid ${colors.border.default}`,
        borderRadius: borderRadius.sm,
        // ponytail: visible overflow so dropdown menus (kebab/SSH) can escape the panel;
        // border-radius clipping is traded away — restore "hidden" if a panel ever visual-bleeds.
        overflow: "visible",
        minWidth: 0, // allow shrink inside flex parents — prevents horizontal overflow
        ...style,
      }}
    >
      {(title || actions) && (
        <header
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: spacing.xs,
            padding: `6px ${spacing.md}`,
            borderBottom: `1px solid ${colors.border.muted}`,
          }}
        >
          {title && (
            <h3
              style={{
                margin: 0,
                fontSize: fontSize.label,
                fontWeight: fontWeight.semibold,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: colors.text.secondary,
              }}
            >
              {title}
            </h3>
          )}
          {actions && <div style={{ display: "flex", alignItems: "center", gap: spacing.sm }}>{actions}</div>}
        </header>
      )}
      <div style={{ padding: padded ? spacing.md : 0 }}>{children}</div>
    </section>
  );
}
