"use client";

import React, { useCallback, useEffect } from "react";
import { useThemeColors, borderRadius, fontSize, fontWeight, spacing } from "@/lib/tokens";

interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

export function useToast() {
  const [toasts, setToasts] = React.useState<Toast[]>([]);

  const addToast = useCallback((message: string, type: Toast["type"] = "info") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  return { toasts, addToast };
}

export function ToastContainer({ toasts }: { toasts: Toast[] }) {
  const colors = useThemeColors();
  return (
    <div style={{ position: "fixed", top: spacing.md, right: spacing.md, zIndex: 50, display: "flex", flexDirection: "column", gap: spacing.xs, pointerEvents: "none" }}>
      {toasts.map((t) => (
        <div
          key={t.id}
          role="alert"
          aria-live="polite"
          style={{
            padding: `${spacing.xs} ${spacing.md}`,
            borderRadius: borderRadius.md,
            fontSize: fontSize.sm,
            fontWeight: fontWeight.medium,
            minWidth: 200,
            color: "#ffffff",
            backgroundColor:
              t.type === "success"
                ? colors.accent.success
                : t.type === "error"
                  ? colors.accent.critical
                  : colors.accent.info,
            border: `1px solid ${colors.border.default}`,
            pointerEvents: "auto",
          }}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
