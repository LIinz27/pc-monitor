"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useThemeColors, borderRadius, fontSize, fontWeight, spacing, transition, routes } from "@/lib/tokens";
import { Menu, BarChart2, Bell, Settings } from "lucide-react";

const navItems = [
  { label: "Services", path: routes.services, icon: Menu },
  { label: "Logs", path: routes.logs, icon: BarChart2 },
  { label: "Alerts", path: routes.alerts, icon: Bell },
  { label: "Settings", path: routes.settings, icon: Settings }
];

export function Navigation() {
  const colors = useThemeColors();
  const pathname = usePathname();

  return (
    <nav
      role="navigation"
      style={{
        backgroundColor: colors.bg.base,
        borderBottom: `1px solid ${colors.border.default}`,
        padding: `${spacing.sm} ${spacing.md}`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          maxWidth: "1400px",
          margin: "0 auto",
        }}
      >
        <div
          style={{
            fontSize: fontSize.lg,
            fontWeight: fontWeight.bold,
            color: colors.text.primary,
          }}
        >
          pc-monitor
        </div>
        <div style={{ display: "flex", gap: spacing.xs }}>
          {navItems.map(({ label, path, icon: Icon }) => {
            const isActive = pathname === path;
            return (
              <Link
                key={path}
                href={path}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: spacing.xs,
                  backgroundColor: isActive ? colors.bg.elevated : colors.bg.surface,
                  color: isActive ? colors.accent.info : colors.text.secondary,
                  border: `1px solid ${isActive ? colors.accent.info : colors.border.default}`,
                  borderRadius: borderRadius.md,
                  padding: `${spacing.xs} ${spacing.sm}`,
                  fontSize: fontSize.sm,
                  fontWeight: isActive ? fontWeight.semibold : fontWeight.regular,
                  transition: `background-color ${transition.fast}, color ${transition.fast}`,
                  textDecoration: "none",
                }}
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.backgroundColor = colors.bg.elevated;
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.backgroundColor = colors.bg.surface;
                }}
              >
                <Icon size={16} />
                <span>{label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
