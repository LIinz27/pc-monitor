"use client";

import { Wifi, Copy } from "lucide-react";
import { Panel } from "@/components/ui/primitives/Panel";
import { Badge } from "@/components/ui/primitives/Badge";
import { Button } from "@/components/ui/primitives/Button";
import { useThemeColors, fontSize, fontWeight, spacing } from "@/lib/tokens";

export function TailscaleCard({ status, ip }: { status: string | null; ip: string | null }) {
  const colors = useThemeColors();
  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {}
  };

  const active = status != null && status.toLowerCase() !== "stopped" && status !== "";

  return (
    <Panel
      title="Tailscale"
      style={{ height: "100%" }}
      actions={<Badge variant={active ? "success" : "neutral"}>{active ? "online" : "offline"}</Badge>}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: spacing.xs }}>
        <div style={{ display: "flex", alignItems: "center", gap: spacing.sm }}>
          <Wifi size={14} style={{ color: active ? colors.accent.success : colors.text.muted }} />
          <span
            style={{
              fontFamily: "var(--font-fira-code), ui-monospace, monospace",
              fontVariantNumeric: "tabular-nums",
              fontSize: fontSize.sm,
              fontWeight: fontWeight.medium,
              color: colors.text.primary,
            }}
          >
            {ip || "— offline —"}
          </span>
          {ip && (
            <Button variant="ghost" size="sm" aria-label="Copy IP" title="Copy IP" onClick={() => handleCopy(ip)} style={{ height: 22, padding: "0 4px", color: colors.text.secondary }}>
              <Copy size={13} />
            </Button>
          )}
        </div>
        {status && (
          <div style={{ fontSize: fontSize.xs, color: colors.text.secondary, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {status}
          </div>
        )}
      </div>
    </Panel>
  );
}
