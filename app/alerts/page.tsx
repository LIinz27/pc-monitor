"use client";

import { useState } from "react";
import { useThemeColors, fontSize, fontWeight, layout, spacing, borderRadius, transition } from "@/lib/tokens";
import { Panel } from "@/components/ui/primitives/Panel";
import { Badge, BadgeVariant } from "@/components/ui/primitives/Badge";

interface AlertRule {
  id: string;
  name: string;
  metric: string;
  threshold: string;
  severity: "info" | "warning" | "critical";
  enabled: boolean;
}

const defaultRules: AlertRule[] = [
  { id: "high-cpu", name: "High CPU", metric: "cpu", threshold: "> 80%", severity: "warning", enabled: true },
  { id: "crit-cpu", name: "Critical CPU", metric: "cpu", threshold: "> 95%", severity: "critical", enabled: true },
  { id: "high-ram", name: "High RAM", metric: "ram", threshold: "> 90%", severity: "warning", enabled: false },
  { id: "high-disk", name: "High Disk", metric: "disk", threshold: "> 85%", severity: "critical", enabled: true },
  { id: "svc-down", name: "Service Down", metric: "service", threshold: "inactive", severity: "critical", enabled: true },
];

export default function AlertsPage() {
  const colors = useThemeColors();
  const [rules, setRules] = useState<AlertRule[]>(defaultRules);

  const toggleRule = (id: string) => {
    setRules(rules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
  };

  return (
    <div style={{ backgroundColor: colors.bg.base, minHeight: "100vh", padding: spacing.md }}>
      <Panel
        title="Alert Rules"
        actions={<Badge variant="neutral">{rules.filter((r) => r.enabled).length} enabled</Badge>}
        padded={false}
      >
        <p style={{ color: colors.text.secondary, fontSize: fontSize.xs, padding: `${spacing.sm} ${spacing.md}` }}>
          Configure thresholds that trigger notifications. Disabled rules are checked but don&apos;t alert.
        </p>
        <div>
          {rules.map((rule) => (
            <div
              key={rule.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: spacing.md,
                height: 44,
                padding: `0 ${spacing.md}`,
                borderTop: `1px solid ${colors.border.muted}`,
                opacity: rule.enabled ? 1 : 0.55,
                transition: `opacity ${transition.fast}`,
              }}
            >
              <Badge variant={rule.severity as BadgeVariant}>{rule.severity}</Badge>
              <div style={{ flex: 1, minWidth: 0 }}>
                <span
                  style={{
                    fontSize: fontSize.sm,
                    fontWeight: fontWeight.medium,
                    color: colors.text.primary,
                    marginRight: spacing.sm,
                  }}
                >
                  {rule.name}
                </span>
                <span
                  style={{
                    fontSize: fontSize.xs,
                    fontFamily: "var(--font-fira-code), monospace",
                    color: colors.text.secondary,
                  }}
                >
                  {rule.metric} {rule.threshold}
                </span>
              </div>
              <button
                onClick={() => toggleRule(rule.id)}
                style={{
                  width: 40,
                  height: 22,
                  background: rule.enabled ? colors.accent.success : colors.border.muted,
                  borderRadius: borderRadius.full,
                  position: "relative",
                  transition: `background-color ${transition.fast}`,
                  cursor: "pointer",
                  outline: "none",
                  border: "none",
                  flexShrink: 0,
                }}
                role="switch"
                aria-checked={rule.enabled}
                aria-label={`Toggle ${rule.name}`}
              >
                <span
                  style={{
                    width: 16,
                    height: 16,
                    background: colors.text.primary,
                    borderRadius: "50%",
                    position: "absolute",
                    top: 3,
                    left: rule.enabled ? "calc(100% - 19px)" : 3,
                    transition: `left ${transition.fast}`,
                  }}
                />
              </button>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
