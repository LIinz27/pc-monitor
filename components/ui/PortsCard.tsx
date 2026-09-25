"use client";

import { Check, X } from "lucide-react";
import { PORT_LABELS } from "@/lib/shared/constants";
import { Panel } from "@/components/ui/primitives/Panel";
import { useThemeColors, fontSize, fontWeight, layout, spacing } from "@/lib/tokens";

export function PortsCard({ ports }: { ports: Record<number, boolean> }) {
  const colors = useThemeColors();
  return (
    <Panel title="Listening Ports" padded={false} style={{ height: "100%" }}>
      <div style={{ display: "flex", flexDirection: "column" }}>
        {Object.keys(PORT_LABELS).map((portStr) => {
          const port = Number(portStr);
          const open = ports[port] ?? false;
          return (
            <div
              key={port}
              style={{
                display: "flex",
                alignItems: "center",
                gap: spacing.sm,
                height: layout.rowHeight,
                padding: `0 ${spacing.md}`,
                borderBottom: `1px solid ${colors.border.default}`,
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  backgroundColor: open ? colors.accent.success : colors.accent.critical,
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  fontFamily: "var(--font-fira-code), ui-monospace, monospace",
                  fontVariantNumeric: "tabular-nums",
                  fontSize: fontSize.sm,
                  fontWeight: fontWeight.medium,
                  color: colors.text.primary,
                }}
              >
                {port}
              </span>
              <span style={{ fontSize: fontSize.xs, color: colors.text.secondary, flex: 1 }}>
                {PORT_LABELS[port]}
              </span>
              <span
                aria-label={open ? "open" : "closed"}
                style={{ color: open ? colors.accent.success : colors.text.muted, display: "inline-flex" }}
              >
                {open ? <Check size={14} /> : <X size={14} />}
              </span>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}
