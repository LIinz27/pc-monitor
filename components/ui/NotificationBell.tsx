"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, Check, RefreshCw } from "lucide-react";
import { borderRadius, useThemeColors, fontSize, fontWeight, spacing } from "@/lib/tokens";

const POLL_MS = 60_000;
const SEEN_KEY = "pcm.notif.seen";

interface TargetInfo {
  updateAvailable: boolean;
  latest: string | null;
}

interface UpdatePayload {
  versions?: Record<string, string | null>;
  updates?: Record<string, TargetInfo>;
}

function loadSeen(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(SEEN_KEY) ?? "{}");
  } catch {
    return {};
  }
}

export function NotificationBell() {
  const colors = useThemeColors();
  const [open, setOpen] = useState(false);
  const [updates, setUpdates] = useState<Record<string, TargetInfo>>({});
  const [versions, setVersions] = useState<Record<string, string | null>>({});
  const [unread, setUnread] = useState(0);
  const wrapRef = useRef<HTMLSpanElement>(null);

  const poll = useCallback(async (refresh = false) => {
    try {
      const res = await fetch(refresh ? "/api/update?refresh=1" : "/api/update");
      if (!res.ok) throw new Error("bad status");
      const data: UpdatePayload = await res.json();
      const ups = data.updates ?? {};
      setUpdates(ups);
      setVersions(data.versions ?? {});
      const seen = loadSeen();
      const count = Object.entries(ups).filter(
        ([k, v]) => v?.updateAvailable && v.latest != null && seen[k] !== v.latest,
      ).length;
      setUnread(count);
    } catch {
      /* network error — keep previous state */
    }
  }, []);

  useEffect(() => {
    const start = setTimeout(() => poll(), 0);
    const id = setInterval(poll, POLL_MS);
    return () => {
      clearTimeout(start);
      clearInterval(id);
    };
  }, [poll]);

  // Close on outside click / Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = () => {
    if (!open) {
      // Opening marks current versions as seen
      const seen = loadSeen();
      for (const [k, v] of Object.entries(updates)) {
        if (v?.updateAvailable && v.latest) seen[k] = v.latest;
      }
      localStorage.setItem(SEEN_KEY, JSON.stringify(seen));
      setUnread(0);
    }
    setOpen(!open);
  };

  const available = Object.entries(updates).filter(([, v]) => v?.updateAvailable);

  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await poll(true);
    } finally {
      setRefreshing(false);
    }
  }, [poll]);

  return (
    <span ref={wrapRef} style={{ position: "relative", display: "inline-flex" }}>
      <button
        onClick={toggle}
        aria-label="Update notifications"
        aria-expanded={open}
        style={{
          position: "relative",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: 26,
          height: 26,
          color: available.length > 0 ? colors.accent.warning : colors.text.muted,
          backgroundColor: colors.bg.elevated,
          border: `1px solid ${colors.border.default}`,
          borderRadius: borderRadius.sm,
          cursor: "pointer",
        }}
      >
        <Bell size={13} />
        {unread > 0 && (
          <span
            aria-hidden
            style={{
              position: "absolute",
              top: -4,
              right: -4,
              width: 8,
              height: 8,
              borderRadius: borderRadius.full,
              backgroundColor: colors.accent.critical,
              border: `1px solid ${colors.bg.surface}`,
            }}
          />
        )}
      </button>

      {open && (
        <div
          role="menu"
          style={{
            position: "absolute",
            top: "100%",
            right: 0,
            marginTop: 4,
            zIndex: 1000,
            minWidth: 260,
            backgroundColor: colors.bg.surface,
            border: `1px solid ${colors.border.default}`,
            borderRadius: borderRadius.sm,
            padding: spacing.xs,
            boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
            display: "flex",
            flexDirection: "column",
            gap: spacing.xs,
          }}
        >
          <span
            style={{
              display: "flex",
              alignItems: "center",
              gap: spacing.xs,
              fontSize: fontSize.label,
              fontWeight: fontWeight.semibold,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              color: colors.text.muted,
              padding: `${spacing.xs} ${spacing.sm}`,
            }}
          >
            Updates
            <button
              type="button"
              onClick={refresh}
              disabled={refreshing}
              title="Refresh update check"
              aria-label="Refresh update check"
              style={{
                display: "inline-flex",
                alignItems: "center",
                padding: 2,
                background: "none",
                border: "none",
                cursor: refreshing ? "default" : "pointer",
                color: "inherit",
                opacity: refreshing ? 0.6 : 1,
              }}
            >
              <RefreshCw
                size={12}
                style={refreshing ? { animation: "pcm-spin 1s linear infinite" } : undefined}
              />
            </button>
          </span>
          {refreshing && (
            <style>{"@keyframes pcm-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }"}</style>
          )}
          {available.length === 0 ? (
            <span
              style={{
                display: "flex",
                alignItems: "center",
                gap: spacing.sm,
                padding: `${spacing.xs} ${spacing.sm}`,
                fontSize: fontSize.xs,
                color: colors.text.secondary,
              }}
            >
              <Check size={12} style={{ color: colors.accent.success }} />
              All up to date
            </span>
          ) : (
            available.map(([target, info]) => (
              <div
                key={target}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: spacing.sm,
                  padding: `${spacing.xs} ${spacing.sm}`,
                  borderRadius: borderRadius.sm,
                  backgroundColor: colors.bg.elevated,
                }}
              >
                <span
                  style={{
                    fontSize: fontSize.xs,
                    fontWeight: fontWeight.medium,
                    color: colors.text.primary,
                  }}
                >
                  {target}
                </span>
                <span
                  className="data"
                  style={{
                    fontSize: fontSize.xs,
                    color: colors.text.secondary,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {versions[target] ?? "?"} →{" "}
                  <span style={{ color: colors.accent.warning }}>{info.latest ?? "?"}</span>
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </span>
  );
}
