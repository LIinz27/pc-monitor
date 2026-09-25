"use client";

import { ReactNode } from "react";
import { useThemeColors, borderRadius, fontSize, fontWeight } from "@/lib/tokens";

export type BadgeVariant =
  | "success"
  | "warning"
  | "critical"
  | "info"
  | "neutral"
  | "purple"
  | "cyan";

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
}

const makeVariantStyles = (colors: ReturnType<typeof useThemeColors>): Record<BadgeVariant, { text: string; border: string }> => ({
  success: { text: colors.accent.success, border: colors.accent.success },
  warning: { text: colors.accent.warning, border: colors.accent.warning },
  critical: { text: colors.accent.critical, border: colors.accent.critical },
  info: { text: colors.accent.info, border: colors.accent.info },
  purple: { text: colors.accent.purple, border: colors.accent.purple },
  cyan: { text: colors.accent.cyan, border: colors.accent.cyan },
  neutral: { text: colors.text.secondary, border: colors.border.default },
});

export function Badge({ variant = "neutral", children }: BadgeProps) {
  const colors = useThemeColors();
  const v = makeVariantStyles(colors)[variant];

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        backgroundColor: colors.bg.elevated,
        color: v.text,
        border: `1px solid ${v.border}`,
        borderRadius: borderRadius.sm,
        padding: "1px 8px",
        fontSize: fontSize.label,
        fontWeight: fontWeight.medium,
        lineHeight: "18px",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
}
