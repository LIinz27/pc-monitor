"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Menu,
  BarChart2,
  Bell,
  Settings as SettingsIcon,
  ChevronsLeft,
  ChevronsRight,
  Cpu,
} from "lucide-react";
import { useThemeColors, fontSize, fontWeight, layout, routes } from "@/lib/tokens";

const navItems = [
  { label: "Dashboard", path: routes.home, icon: LayoutDashboard },
  { label: "Services", path: routes.services, icon: Menu },
  { label: "Logs", path: routes.logs, icon: BarChart2 },
  { label: "Alerts", path: routes.alerts, icon: Bell },
  { label: "Settings", path: routes.settings, icon: SettingsIcon },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const colors = useThemeColors();
  const pathname = usePathname();
  const width = collapsed ? layout.sidebarCollapsedWidth : layout.sidebarWidth;

  return (
    <aside
      style={{
        width,
        flexShrink: 0,
        height: "100vh",
        position: "sticky",
        top: 0,
        display: "flex",
        flexDirection: "column",
        backgroundColor: colors.bg.sidebar,
        borderRight: `1px solid ${colors.border.muted}`,
        transition: "width 200ms",
        overflow: "hidden",
      }}
    >
      {/* Logo */}
      <div
        style={{
          height: layout.topbarHeight,
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: collapsed ? "0 16px" : "0 12px",
          borderBottom: `1px solid ${colors.border.muted}`,
        }}
      >
        <Cpu size={18} color={colors.accent.secondary} style={{ flexShrink: 0 }} />
        {!collapsed && (
          <span
            style={{
              fontSize: fontSize.sm,
              fontWeight: fontWeight.semibold,
              color: colors.text.primary,
              whiteSpace: "nowrap",
              letterSpacing: "0.04em",
            }}
          >
            PC Monitor
          </span>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "8px 6px", display: "flex", flexDirection: "column", gap: 2 }}>
        {navItems.map(({ label, path, icon: Icon }) => {
          const active = path === "/" ? pathname === "/" : pathname.startsWith(path);
          return (
            <Link
              key={path}
              href={path}
              title={collapsed ? label : undefined}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: collapsed ? "7px 0" : "7px 10px",
                justifyContent: collapsed ? "center" : "flex-start",
                borderRadius: 4,
                fontSize: fontSize.xs,
                fontWeight: active ? fontWeight.semibold : fontWeight.regular,
                textDecoration: "none",
                whiteSpace: "nowrap",
                color: active ? colors.accent.primary : colors.text.secondary,
                backgroundColor: active ? colors.bg.elevated : "transparent",
                borderLeft: active
                  ? `2px solid ${colors.accent.secondary}`
                  : "2px solid transparent",
              }}
            >
              <Icon size={16} style={{ flexShrink: 0 }} />
              {!collapsed && <span>{label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <div style={{ padding: 6, borderTop: `1px solid ${colors.border.muted}` }}>
        <button
          onClick={onToggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "6px 0",
            background: "transparent",
            border: "none",
            borderRadius: 4,
            color: colors.text.muted,
            cursor: "pointer",
          }}
        >
          {collapsed ? <ChevronsRight size={16} /> : <ChevronsLeft size={16} />}
        </button>
      </div>
    </aside>
  );
}
