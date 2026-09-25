"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpCircle,
  Play,
  Square,
  RotateCw,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Loader2,
  LucideIcon,
  MoreVertical,
} from "lucide-react";
import { borderRadius, useThemeColors, fontSize, fontWeight, layout, spacing } from "@/lib/tokens";
import { Button } from "@/components/ui/primitives/Button";

export interface ServiceRow {
  name: string;
  status: "active" | "inactive" | "unknown";
  lastAction?: string | null;
  /** External URL to open in a new tab. undefined/null hides the link button. */
  link?: string | null;
}

const statusColor = (colors: ReturnType<typeof useThemeColors>) => ({
  active: colors.accent.success,
  inactive: colors.accent.critical,
  unknown: colors.text.muted,
} as const);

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

/** Copy `command` to clipboard and mark `idx` as copied for 1.5s. */
function makeCopyHandler(
  setCopiedIdx: React.Dispatch<React.SetStateAction<number | null>>,
) {
  return async (command: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(command);
    } catch {
      /* clipboard unavailable */
    }
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx((prev) => (prev === idx ? null : prev)), 1500);
  };
}

function MenuItem({
  label,
  icon: Icon,
  onClick,
  danger,
  trailing,
}: {
  label: string;
  icon: LucideIcon;
  onClick?: () => void;
  danger?: boolean;
  trailing?: React.ReactNode;
}) {
  const colors = useThemeColors();
  return (
    <Button
      variant="ghost"
      size="sm"
      role="menuitem"
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: spacing.sm,
        width: "100%",
        justifyContent: "flex-start",
        padding: `${spacing.xs} ${spacing.sm}`,
        height: "auto",
        color: danger ? colors.accent.critical : colors.text.primary,
        fontSize: fontSize.xs,
        fontWeight: fontWeight.medium,
        whiteSpace: "nowrap",
      }}
    >
      <Icon size={14} />
      <span style={{ flex: 1, textAlign: "left" }}>{label}</span>
      {trailing}
    </Button>
  );
}

function MenuSeparator() {
  const colors = useThemeColors();
  return (
    <div
      role="separator"
      style={{ height: 1, backgroundColor: colors.border.default, margin: `0 ${spacing.xs}` }}
    />
  );
}

const HERMES_SERVICES = ["hermes-gateway", "hermes-dashboard"];

function KebabMenu({
  service: s,
  busy,
  onRun,
  onLogs,
  onUpdate,
}: {
  service: ServiceRow;
  busy: boolean;
  onRun: (name: string, action: "start" | "stop" | "restart") => void;
  onLogs?: (name: string) => void;
  onUpdate?: (target: "hermes" | "9router") => void;
}) {
  const colors = useThemeColors();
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

  const copy = makeCopyHandler(setCopiedIdx);
  const close = () => setOpen(false);

  return (
    <span ref={wrapRef} style={{ position: "relative", display: "inline-flex" }}>
      <Button
        variant="ghost"
        size="sm"
        aria-label={`Actions for ${s.name}`}
        title={`Actions for ${s.name}`}
        disabled={busy}
        onClick={() => setOpen((v) => !v)}
        style={{ color: colors.text.secondary, padding: "0 4px", height: 22 }}
      >
        {busy ? <Loader2 size={14} className="animate-spin" /> : <MoreVertical size={14} />}
      </Button>
      {open && (
        <div
          role="menu"
          style={{
            position: "absolute",
            top: "100%",
            right: 0,
            marginTop: 4,
            zIndex: 1000,
            minWidth: 200,
            backgroundColor: colors.bg.surface,
            border: `1px solid ${colors.border.default}`,
            borderRadius: borderRadius.sm,
            padding: spacing.xs,
            boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          <MenuItem
            label="Start"
            icon={Play}
            onClick={() => {
              close();
              onRun(s.name, "start");
            }}
          />
          <MenuItem
            label="Stop"
            icon={Square}
            danger
            onClick={() => {
              close();
              onRun(s.name, "stop");
            }}
          />
          <MenuItem
            label="Restart"
            icon={RotateCw}
            onClick={() => {
              close();
              onRun(s.name, "restart");
            }}
          />
        {onLogs && (
          <MenuItem
            label="Logs"
            icon={FileText}
            onClick={() => {
              close();
              onLogs(s.name);
            }}
          />
        )}
        {onUpdate && HERMES_SERVICES.includes(s.name) && (
          <MenuItem
            label="Update Hermes"
            icon={ArrowUpCircle}
            onClick={() => {
              close();
              onUpdate("hermes");
            }}
          />
        )}
        {onUpdate && s.name === "9router" && (
          <MenuItem
            label="Update 9router"
            icon={ArrowUpCircle}
            onClick={() => {
              close();
              onUpdate("9router");
            }}
          />
        )}
        {s.name === "ssh" && (
          <>
            <MenuSeparator />
            {SSH_TARGETS.map((t, idx) => (
              <MenuItem
                key={t.label}
                label={t.label}
                icon={Copy}
                onClick={() => copy(t.command, idx)}
                trailing={
                  copiedIdx === idx ? (
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                        color: colors.accent.success,
                        fontSize: fontSize.label,
                      }}
                    >
                      <Check size={12} />
                      Copied ✓
                    </span>
                  ) : undefined
                }
              />
            ))}
          </>
        )}
          {s.link && (
            <>
              <MenuSeparator />
              <MenuItem
                label={`Open ${s.name}`}
                icon={ExternalLink}
                onClick={() => {
                  close();
                  window.open(s.link as string, "_blank", "noopener,noreferrer");
                }}
              />
            </>
          )}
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
  onUpdate,
  compact = false,
}: {
  services: ServiceRow[];
  onAction?: (name: string, action: "start" | "stop" | "restart") => Promise<void>;
  onLogs?: (name: string) => void;
  onUpdate?: (target: "hermes" | "9router") => void;
  compact?: boolean;
}) {
  const colors = useThemeColors();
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
        <span style={{ width: 32, textAlign: "right" }} aria-label="Actions" />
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
                backgroundColor: statusColor(colors)[s.status],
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
                  color: statusColor(colors)[s.status],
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
            <span style={{ justifySelf: "end" }}>
              <KebabMenu service={s} busy={busyAny} onRun={run} onLogs={onLogs} onUpdate={onUpdate} />
            </span>
          </div>
        );
      })}
    </div>
  );
}
