"use client";

import { ReactNode, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { RefreshCw } from "lucide-react";
import { useThemeColors, fontSize, fontWeight, layout, spacing } from "@/lib/tokens";
import { Sidebar } from "./primitives/Sidebar";
import { NotificationBell } from "./NotificationBell";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { Badge, BadgeVariant } from "./primitives/Badge";
import { PetalLayer } from "./PetalLayer";

const SIDEBAR_KEY = "pcm.sidebar.collapsed";
const POLL_MS = 5000;

type Overall = "ok" | "warn" | "down" | "unknown";

interface StatusPayload {
  timestamp?: string;
  services?: Record<string, string>;
  [key: string]: unknown;
}

function deriveOverall(data: StatusPayload | null): Overall {
  if (!data?.services) return "unknown";
  const states = Object.values(data.services);
  if (states.length === 0) return "unknown";
  if (states.some((s) => s !== "active")) return "down";
  return "ok";
}

const overallMeta: Record<Overall, { label: string; variant: BadgeVariant }> = {
  ok: { label: "All Systems Normal", variant: "success" },
  warn: { label: "Degraded", variant: "warning" },
  down: { label: "Service Down", variant: "critical" },
  unknown: { label: "Status Unknown", variant: "neutral" },
};

function fmtTime(d: Date): string {
  return d.toLocaleTimeString("en-GB", { hour12: false });
}

export function AppShell({ children }: { children: ReactNode }) {
  const colors = useThemeColors();
  // Render petal/sidebar only after hydration (client-only)
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  // Restore sidebar state from localStorage via lazy initializer.
  // Safe: `collapsed` only affects Sidebar, which renders only when mounted.
  const [collapsed, setCollapsed] = useState(
    () => typeof window !== "undefined" && localStorage.getItem(SIDEBAR_KEY) === "1",
  );
  const [clock, setClock] = useState<Date | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [overall, setOverall] = useState<Overall>("unknown");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const autoRef = useRef(autoRefresh);
  useEffect(() => {
    autoRef.current = autoRefresh;
  }, [autoRefresh]);

  const toggleSidebar = useCallback(() => {
    setCollapsed((c) => {
      localStorage.setItem(SIDEBAR_KEY, c ? "0" : "1");
      return !c;
    });
  }, []);

  // Live clock
  useEffect(() => {
    const tick = () => setClock(new Date());
    const start = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(start);
      clearInterval(id);
    };
  }, []);

  // Status polling for the overall pill + last-update timestamp
  const poll = useCallback(async () => {
    try {
      const res = await fetch("/api/status");
      if (!res.ok) throw new Error("bad status");
      const data: StatusPayload = await res.json();
      setOverall(deriveOverall(data));
      setLastUpdate(new Date());
    } catch {
      setOverall("unknown");
    }
  }, []);

  useEffect(() => {
    const start = setTimeout(() => poll(), 0);
    const id = setInterval(() => {
      if (autoRef.current) poll();
    }, POLL_MS);
    return () => {
      clearTimeout(start);
      clearInterval(id);
    };
  }, [poll]);

  const meta = overallMeta[overall];

  return (
    <div style={{ display: "flex", minHeight: "100vh", backgroundColor: colors.bg.base }}>
      {mounted && <PetalLayer />}
      {mounted && <Sidebar collapsed={collapsed} onToggle={toggleSidebar} />}

      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        {/* Topbar */}
        <header
          style={{
            height: layout.topbarHeight,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            gap: spacing.md,
            padding: `0 ${spacing.md}`,
            backgroundColor: colors.bg.surface,
            borderBottom: `1px solid ${colors.border.muted}`,
          }}
        >
          <Badge variant={meta.variant}>{meta.label}</Badge>

          <div style={{ flex: 1 }} />

          <span
            className="data"
            style={{
              fontSize: fontSize.xs,
              color: colors.text.secondary,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {lastUpdate ? `Updated ${fmtTime(lastUpdate)}` : "Updating…"}
          </span>

          <span
            className="data"
            style={{
              fontSize: fontSize.sm,
              fontWeight: fontWeight.medium,
              color: colors.text.primary,
              fontVariantNumeric: "tabular-nums",
            }}
            aria-label="Current time"
          >
            {clock ? fmtTime(clock) : "--:--:--"}
          </span>

          <ThemeSwitcher />

          <NotificationBell />

          <button
            onClick={() => setAutoRefresh((a) => !a)}
            aria-pressed={autoRefresh}
            title={autoRefresh ? "Auto-refresh on" : "Auto-refresh off"}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "3px 10px",
              fontSize: fontSize.label,
              fontWeight: fontWeight.medium,
              color: autoRefresh ? colors.accent.success : colors.text.muted,
              backgroundColor: colors.bg.elevated,
              border: `1px solid ${colors.border.default}`,
              borderRadius: 4,
              cursor: "pointer",
            }}
          >
            <RefreshCw
              size={12}
              style={autoRefresh ? { animation: "spin 4s linear infinite" } : undefined}
            />
            AUTO
          </button>
        </header>

        <main style={{ flex: 1, padding: spacing.md }}>{children}</main>
      </div>
    </div>
  );
}
