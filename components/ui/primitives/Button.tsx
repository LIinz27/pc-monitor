"use client";

import { ButtonHTMLAttributes, ReactNode } from "react";
import { useThemeColors, borderRadius, fontSize, fontWeight } from "@/lib/tokens";

export type ButtonVariant = "primary" | "secondary" | "danger" | "warning" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const makeVariantStyles = (colors: ReturnType<typeof useThemeColors>): Record<
  ButtonVariant,
  { bg: string; hoverBg: string; text: string; border?: string }
> => ({
  primary: {
    bg: colors.accent.secondary,
    hoverBg: colors.accent.primary,
    text: colors.bg.sidebar,
  },
  secondary: {
    bg: colors.bg.elevated,
    hoverBg: colors.border.default,
    text: colors.text.primary,
    border: colors.border.default,
  },
  danger: {
    bg: "transparent",
    hoverBg: colors.bg.elevated,
    text: colors.accent.critical,
    border: colors.accent.critical,
  },
  warning: {
    bg: "transparent",
    hoverBg: colors.bg.elevated,
    text: colors.accent.warning,
    border: colors.accent.warning,
  },
  ghost: {
    bg: "transparent",
    hoverBg: colors.bg.elevated,
    text: colors.text.secondary,
  },
});

const sizeStyles: Record<ButtonSize, { padding: string; fontSize: string }> = {
  sm: { padding: "3px 8px", fontSize: fontSize.xs },
  md: { padding: "5px 12px", fontSize: fontSize.sm },
  lg: { padding: "7px 16px", fontSize: fontSize.base },
};

export function Button({
  variant = "primary",
  size = "md",
  children,
  disabled,
  style,
  ...rest
}: ButtonProps) {
  const colors = useThemeColors();
  const v = makeVariantStyles(colors)[variant];
  const s = sizeStyles[size];

  return (
    <button
      {...rest}
      disabled={disabled}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        backgroundColor: v.bg,
        color: v.text,
        border: v.border ? `1px solid ${v.border}` : "1px solid transparent",
        borderRadius: borderRadius.sm,
        padding: s.padding,
        fontSize: s.fontSize,
        fontWeight: fontWeight.medium,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1,
        transition: "background-color 150ms, color 150ms",
        whiteSpace: "nowrap",
        ...style,
      }}
      onMouseEnter={(e) => {
        if (!disabled) e.currentTarget.style.backgroundColor = v.hoverBg;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = v.bg;
      }}
    >
      {children}
    </button>
  );
}
