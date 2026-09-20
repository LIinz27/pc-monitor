"use client";

import { useEffect, useRef, useState } from "react";
import {
  Play,
  Square,
  RotateCw,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Link,
  LucideIcon,
} from "lucide-react";
import { borderRadius, colors, fontSize, fontWeight, layout, spacing } from "@/lib/tokens";
import { Button } from "@/components/ui/primitives/Button";

export interface ServiceRow {
  name: string;
  status: "active" | "inactive" | "unknown";
  lastAction?: string | null;
  /** External URL to open in a new tab. undefined/null hides the link button. */
  link?: string | null;
}

const statusColor = {
  active: colors.accent.success,
  inactive: colors.accent.critical,
  unknown: colors.text.muted,
} as const;

function IconBtn({
  label,
  icon: Icon,
  onClick,
  busy,
  danger,
}: {
  label: string;
  icon: LucideIcon;
  onClick?: () => void;
  busy?: boolean;
  danger?: boolean;
}) {
  return (
    <Button
      variant="ghost"
      size="sm"
      aria-label={label}
      title={label}
      disabled={busy}
      onClick={onClick}
      style={{ color: danger ? colors.accent.critical : colors.text.secondary, padding: "0 4px", height: 22 }}
    >
      <Icon size={14} />
    </Button>
  );
}

const SSH_TARGETS = [
  {
    label: "Connect to WSL",
    hint: "ssh pc",
    command: "ssh liinz@liinz-pc.tail5b605b.ts.net -p 2222",
  },
  {
    label: "Connect to Windows",
    hint: "ssh win",
    command: "ssh micha@liinz-pc.tail5b605b.ts.net -p 2224",
  },
] as const;

function SshDropdown({ serviceName }: { serviceName: string }) {
  const [open, setOpen] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const wrapRef = useRef<HTMLSpanElement>(null);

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

  const copy = async (command: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(command);
    } catch {
      /* clipboard unavailable */
    }
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx((prev) => (prev === idx ? null : prev)), 1500);
  };

  return (
    <span ref={wrapRef} style={{ position: "relative", display: "inline-flex" }}>
      <IconBtn
        label={`SSH options for ${serviceName}`}
        icon={Link}
        onClick={() => setOpen((v) => !v)}
      />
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
          {SSH_TARGETS.map((t, idx) => (
            <div
              key={t.label}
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
              <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
                <span style={{ fontSize: fontSize.xs, fontWeight: fontWeight.medium, color: colors.text.primary }}>
                  {t.label}
                </span>
                <span
                  style={{
                    fontSize: fontSize.label,
                    color: colors.text.muted,
                    fontFamily: "var(--font-fira-code), ui-monospace, monospace",
                  }}
                >
                  {t.hint}
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Copy command: ${t.command}`}
                title={copiedIdx === idx ? "Copied ✓" : `Copy: ${t.command}`}
                onClick={() => copy(t.command, idx)}
                style={{
                  color: copiedIdx === idx ? colors.accent.success : colors.text.secondary,
                  padding: "0 4px",
                  height: 22,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  whiteSpace: "nowrap",
                }}
              >
                {copiedIdx === idx ? <Check size={14} /> : <Copy size={14} />}
                {copiedIdx === idx && (
                  <span style={{ fontSize: fontSize.label }}>Copied ✓</span>
                )}
              </Button>
            </div>
          ))}
        </div>
      )}
    </span>
  );
}

/**
 * Dense Grafana-style service rows — replaces ServiceCard grid.
 * Rows of layout.rowHeight with status dot, mono name, inline icon actions.
 */
export function ServiceList({
  services,
  onAction,
  onLogs,
  compact = false,
}: {
  services: ServiceRow[];
  onAction?: (name: string, action: "start" | "stop" | "restart") => Promise<void>;
  onLogs?: (name: string) => void;
  compact?: boolean;
}) {
  const [busy, setBusy] = useState<string | null>(null);

  const run = async (name: string, action: "start" | "stop" | "restart") => {
    if (!onAction) return;
    setBusy(`${name}:${action}`);
    try {
      await onAction(name, action);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div role="table" aria-label="Services" style={{ display: "flex", flexDirection: "column" }}>
      {/* header */}
      <div
        role="row"
        style={{
          display: "grid",
          gridTemplateColumns: "12px minmax(0,1fr) auto auto",
          gap: spacing.sm,
          alignItems: "center",
          padding: `0 ${spacing.xs}`,
          height: 22,
          fontSize: fontSize.label,
          color: colors.text.muted,
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          borderBottom: `1px solid ${colors.border.default}`,
        }}
      >
        <span />
        <span>Service</span>
        <span style={{ textAlign: "right" }}>Last action</span>
        <span style={{ width: 116, textAlign: "right" }}>Actions</span>
      </div>
      {services.map((s) => {
        const busyAny = busy?.startsWith(`${s.name}:`) ?? false;
        return (
          <div
            key={s.name}
            role="row"
            style={{
              display: "grid",
              gridTemplateColumns: "12px minmax(0,1fr) auto auto",
              gap: spacing.sm,
              alignItems: "center",
              padding: `0 ${spacing.xs}`,
              height: compact ? 26 : layout.rowHeight,
              borderBottom: `1px solid ${colors.border.default}`,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.bg.elevated)}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          >
            <span
              aria-label={`status: ${s.status}`}
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                backgroundColor: statusColor[s.status],
                justifySelf: "center",
              }}
            />
            <span
              style={{
                fontFamily: "var(--font-fira-code), ui-monospace, monospace",
                fontSize: fontSize.sm,
                fontWeight: fontWeight.medium,
                color: colors.text.primary,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {s.name}
              <span
                style={{
                  marginLeft: spacing.sm,
                  fontSize: fontSize.label,
                  color: statusColor[s.status],
                  fontWeight: fontWeight.regular,
                }}
              >
                {s.status}
              </span>
            </span>
            <span
              style={{
                fontSize: fontSize.label,
                color: colors.text.muted,
                textAlign: "right",
                whiteSpace: "nowrap",
              }}
            >
              {s.lastAction ?? "—"}
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 2, justifySelf: "end" }}>
              <IconBtn label={`Start ${s.name}`} icon={Play} busy={busyAny} onClick={() => run(s.name, "start")} />
              <IconBtn label={`Stop ${s.name}`} icon={Square} busy={busyAny} danger onClick={() => run(s.name, "stop")} />
              <IconBtn label={`Restart ${s.name}`} icon={RotateCw} busy={busyAny} onClick={() => run(s.name, "restart")} />
              {onLogs && <IconBtn label={`Logs ${s.name}`} icon={FileText} onClick={() => onLogs(s.name)} />}
              <SshDropdown serviceName={s.name} />
              {s.link && (
                <IconBtn
                  label={`Open ${s.name}`}
                  icon={ExternalLink}
                  onClick={() => window.open(s.link as string, "_blank", "noopener,noreferrer")}
                />
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
}
