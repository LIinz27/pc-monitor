"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { SERVICE_WHITELIST } from "@/lib/shared/constants";
import { Panel } from "@/components/ui/primitives/Panel";
import { Badge, BadgeVariant } from "@/components/ui/primitives/Badge";
import { Button } from "@/components/ui/primitives/Button";
import { useThemeColors, fontSize, fontWeight, layout, spacing } from "@/lib/tokens";

function levelOf(line: string): BadgeVariant | null {
  const l = line.toLowerCase();
  if (/(error|err\b|failed|critical)/.test(l)) return "critical";
  if (/(warn|warning)/.test(l)) return "warning";
  if (/(info|started|listening|ready)/.test(l)) return "info";
  return null;
}

export default function LogsPage() {
  const colors = useThemeColors();
  const [service, setService] = useState<string>(SERVICE_WHITELIST[0]);
  const [logs, setLogs] = useState<string>("");
  const [follow, setFollow] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch(`/api/logs?service=${encodeURIComponent(service)}&lines=200`);
        const text = await res.text();
        if (!cancelled) setLogs(text);
      } catch {
        if (!cancelled) setLogs("Failed to load logs");
      }
    };
    load();
    let interval: ReturnType<typeof setInterval> | undefined;
    if (follow) interval = setInterval(load, 2000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [service, follow]);

  useEffect(() => {
    if (follow && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, follow]);

  const lines = logs ? logs.split("\n").filter((l) => l.length > 0).slice(-200) : [];

  return (
    <div
      style={{
        backgroundColor: colors.bg.base,
        minHeight: "100vh",
        padding: spacing.md,
        display: "grid",
        gridTemplateColumns: "200px 1fr",
        gap: spacing.md,
        alignItems: "start",
      }}
    >
      <Panel title="Services" padded={false}>
        <div>
          {SERVICE_WHITELIST.map((name) => {
            const selected = name === service;
            return (
              <button
                key={name}
                onClick={() => setService(name)}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "left",
                  padding: `0 ${spacing.md}`,
                  height: layout.rowHeight,
                  lineHeight: `${layout.rowHeight}px`,
                  fontSize: fontSize.xs,
                  fontFamily: "var(--font-fira-code), monospace",
                  color: selected ? colors.text.primary : colors.text.secondary,
                  backgroundColor: selected ? colors.bg.elevated : "transparent",
                  borderLeft: selected ? `2px solid ${colors.accent.primary}` : "2px solid transparent",
                  borderTop: "none",
                  borderRight: "none",
                  borderBottom: "none",
                  cursor: "pointer",
                }}
              >
                {name}
              </button>
            );
          })}
        </div>
      </Panel>

      <Panel
        title={`Logs · ${service}`}
        actions={
          <>
            <Badge variant="neutral">tail 200</Badge>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setFollow((f) => !f)}
              aria-label={follow ? "Pause log stream" : "Resume log stream"}
            >
              {follow ? <Pause size={14} /> : <Play size={14} />}
              <span style={{ fontSize: fontSize.xs }}>{follow ? "Pause" : "Follow"}</span>
            </Button>
          </>
        }
        padded={false}
      >
        <div
          ref={scrollRef}
          style={{
            height: "calc(100vh - 120px)",
            overflowY: "auto",
            padding: spacing.md,
          }}
        >
          {lines.length === 0 ? (
            <p style={{ color: colors.text.muted, fontSize: fontSize.xs }}>No logs.</p>
          ) : (
            lines.map((line, i) => {
              const level = levelOf(line);
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    gap: spacing.sm,
                    fontFamily: "var(--font-fira-code), monospace",
                    fontSize: fontSize.xs,
                    lineHeight: "1.5",
                    color: level === "critical" ? colors.accent.critical : colors.text.primary,
                  }}
                >
                  <span style={{ width: 52, flexShrink: 0 }}>
                    {level && <Badge variant={level}>{level.toUpperCase()}</Badge>}
                  </span>
                  <span style={{ whiteSpace: "pre-wrap", wordBreak: "break-all" }}>{line}</span>
                </div>
              );
            })
          )}
        </div>
      </Panel>
    </div>
  );
}
