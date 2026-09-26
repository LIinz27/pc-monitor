"use client";

import { useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { Panel } from "@/components/ui/primitives/Panel";
import { useThemeColors, fontSize, spacing } from "@/lib/tokens";

export interface TrendSample {
  t: number;
  cpu: number | null;
  mem: number | null;
}

function fmtTime(t: number): string {
  const d = new Date(t);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

interface TooltipEntry {
  dataKey?: string | number;
  value?: number | string;
}

function TrendTooltip({
  active,
  label,
  payload,
}: {
  active?: boolean;
  label?: number | string;
  payload?: TooltipEntry[];
}) {
  const colors = useThemeColors();
  if (!active || !payload || payload.length === 0) return null;
  const t = typeof label === "number" ? label : Number(label);
  const cpu = payload.find((p) => p.dataKey === "cpu")?.value;
  const mem = payload.find((p) => p.dataKey === "mem")?.value;
  return (
    <div
      style={{
        backgroundColor: colors.bg.elevated,
        border: `1px solid ${colors.border.default}`,
        borderRadius: 4,
        padding: "6px 10px",
        fontSize: fontSize.xs,
        fontVariantNumeric: "tabular-nums",
        color: colors.text.primary,
      }}
    >
      <div style={{ color: colors.text.secondary, marginBottom: 2 }}>
        {Number.isNaN(t) ? label : fmtTime(t)}
      </div>
      {typeof cpu === "number" && <div>CPU {cpu.toFixed(1)}%</div>}
      {typeof mem === "number" && <div>Mem {mem.toFixed(1)}%</div>}
    </div>
  );
}

function LegendDot({ color, text }: { color: string; text: string }) {
  const colors = useThemeColors();
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        fontSize: fontSize.xs,
        color: colors.text.secondary,
      }}
    >
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: 2,
          backgroundColor: color,
          flexShrink: 0,
        }}
      />
      {text}
    </span>
  );
}

export function TrendChart({ samples }: { samples: TrendSample[] }) {
  const colors = useThemeColors();
  const data = useMemo(
    () =>
      samples
        .filter((s) => typeof s.t === "number")
        .map((s) => ({
          t: s.t,
          cpu: typeof s.cpu === "number" ? s.cpu : null,
          mem: typeof s.mem === "number" ? s.mem : null,
        })),
    [samples]
  );

  return (
    <Panel
      title="Trend"
      ariaLabel="Global CPU and memory trend"
      actions={
        <>
          <LegendDot color={colors.accent.secondary} text="CPU" />
          <LegendDot color={colors.accent.info} text="Memory" />
        </>
      }
    >
      {data.length === 0 ? (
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
        <div style={{ height: "clamp(120px, 22vh, 200px)", width: "100%" }}>
          <ResponsiveContainer>
            <AreaChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: -18 }}>
              <CartesianGrid stroke={colors.border.muted} strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="t"
                tickFormatter={(v: number) => fmtTime(v)}
                stroke={colors.text.muted}
                tick={{ fontSize: 10, fill: colors.text.muted }}
                tickLine={false}
                axisLine={{ stroke: colors.border.muted }}
                minTickGap={40}
              />
              <YAxis
                domain={[0, 100]}
                stroke={colors.text.muted}
                tick={{ fontSize: 10, fill: colors.text.muted }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v: number) => `${v}`}
              />
              <Tooltip content={<TrendTooltip />} />
              <Area
                type="monotone"
                dataKey="cpu"
                stroke={colors.accent.secondary}
                fill={colors.accent.secondary}
                fillOpacity={0.12}
                strokeWidth={1}
                dot={false}
                isAnimationActive={false}
                connectNulls={false}
              />
              <Area
                type="monotone"
                dataKey="mem"
                stroke={colors.accent.info}
                fill={colors.accent.info}
                fillOpacity={0.12}
                strokeWidth={1}
                dot={false}
                isAnimationActive={false}
                connectNulls={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </Panel>
  );
}
