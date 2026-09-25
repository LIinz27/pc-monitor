"use client";

import { useMemo } from "react";
import { Panel } from "@/components/ui/primitives/Panel";
import {
  useThemeColors,
  borderRadius,
  fontSize,
  fontWeight,
  spacing,
} from "@/lib/tokens";

export interface ServiceResource {
  cpuPercent: number | null;
  memBytes: number | null;
}

function formatBytes(bytes: number): string {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
  if (bytes >= 1024 ** 2) return `${Math.round(bytes / 1024 ** 2)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

export function HistoryChart({
  serviceResources,
  serviceStatuses,
}: {
  serviceResources: Record<string, ServiceResource> | null | undefined;
  serviceStatuses?: Record<string, string> | null;
}) {
  const colors = useThemeColors();
  const names = Object.keys(serviceResources ?? {});
  const hasData = names.some(
    (n) =>
      serviceResources?.[n]?.cpuPercent != null ||
      serviceResources?.[n]?.memBytes != null
  );

  const maxMem = useMemo(() => {
    let m = 0;
    for (const n of names) {
      const v = serviceResources?.[n]?.memBytes ?? 0;
      if (v && v > m) m = v;
    }
    return m;
  }, [names, serviceResources]);

  const labelStyle: React.CSSProperties = {
    fontSize: fontSize.xs,
    fontFamily: "monospace",
    color: colors.text.secondary,
    fontVariantNumeric: "tabular-nums",
    flexShrink: 0,
  };

  return (
    <Panel title="Resources" ariaLabel="Service resource usage">
      <div
        style={{
          fontSize: fontSize.label,
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          color: colors.text.muted,
          marginBottom: spacing.sm,
        }}
      >
        CPU % · Memory (relative to largest)
      </div>
      {!hasData ? (
        <div
          style={{
            padding: spacing.lg,
            textAlign: "center",
            color: colors.text.muted,
            fontSize: fontSize.sm,
          }}
        >
          Waiting for data…
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          {names.map((name) => {
            const res = serviceResources?.[name];
            const cpu = res?.cpuPercent ?? null;
            const mem = res?.memBytes ?? null;
            const active = serviceStatuses?.[name] === "active";
            const cpuPct = cpu == null ? 0 : Math.min(100, cpu);
            const memPct = mem == null || maxMem === 0 ? 0 : (mem / maxMem) * 100;
            const cpuLabel = cpu == null ? "--" : `${cpu.toFixed(1)}%`;
            const memLabel = mem == null ? "--" : formatBytes(mem);
            return (
              <div
                key={name}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "3px",
                  minHeight: "24px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: spacing.sm,
                  }}
                >
                  <span
                    style={{
                      ...labelStyle,
                      color: colors.text.primary,
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    <span
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: borderRadius.full,
                        background: active
                          ? colors.accent.success
                          : colors.accent.critical,
                        flexShrink: 0,
                      }}
                    />
                    {name}
                  </span>
                  <span style={labelStyle}>
                    {cpuLabel} · {memLabel}
                  </span>
                </div>
                {/* CPU bar */}
                <div
                  style={{
                    height: 6,
                    background: colors.bg.elevated,
                    borderRadius: borderRadius.sm,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${cpuPct}%`,
                      background: colors.accent.secondary,
                      transition: "width 0.4s ease",
                    }}
                  />
                </div>
                {/* Memory bar */}
                <div
                  style={{
                    height: 6,
                    background: colors.bg.elevated,
                    borderRadius: borderRadius.sm,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${memPct}%`,
                      background: colors.accent.info,
                      transition: "width 0.4s ease",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Panel>
  );
}
