"use client";

import { useState, useEffect, useRef } from "react";
import { X, Copy, Square, Play } from "lucide-react";
import { Button } from "@/components/ui/primitives/Button";
import { useThemeColors, borderRadius, fontSize, fontWeight, spacing, transition } from "@/lib/tokens";

export function LogsPanel({
  open,
  onClose,
  serviceName,
}: {
  open: boolean;
  onClose: () => void;
  serviceName?: string;
}) {
  const colors = useThemeColors();
  const [logs, setLogs] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [follow, setFollow] = useState(true);
  const endRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastLenRef = useRef<number>(0);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const loadLogs = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/logs?service=${encodeURIComponent(serviceName || "ssh")}&lines=200`);
        const text = await res.text();
        setLogs(text);
      } catch (err) {
        setLogs("Failed to load logs");
      } finally {
        setLoading(false);
      }
    };
    loadLogs();
    let interval: ReturnType<typeof setInterval> | undefined;
    if (follow) {
      interval = setInterval(() => {
        loadLogs();
      }, 2000);
    }
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [open, follow, serviceName]);

  useEffect(() => {
    if (follow && scrollRef.current) {
      const el = scrollRef.current as HTMLDivElement;
      const len = logs.length;
      if (len > lastLenRef.current + 100) {
        el.scrollTop = el.scrollHeight;
      }
      lastLenRef.current = len;
    }
  }, [logs, follow]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(logs);
    } catch {}
  };

  useEffect(() => {
    if (open && endRef.current) {
      endRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [open, logs]);

  if (!open) return null;

  return (
    <div role="dialog" aria-label={`Logs for ${serviceName}`} style={{ position: "fixed", inset: 0, zIndex: 50 }}>
      <div onClick={onClose} aria-hidden="true" style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.6)" }} />
      <div
        className="relative w-full max-w-3xl h-full flex flex-col"
        style={{
          marginLeft: "auto",
          backgroundColor: colors.bg.surface,
          borderLeft: `1px solid ${colors.border.default}`,
          height: "100%",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div style={{ padding: `${spacing.md}`, borderBottom: `1px solid ${colors.border.default}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h2 style={{ fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.text.primary }}>
            Logs: {serviceName}
          </h2>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close logs panel">
            <X size={20} />
          </Button>
        </div>
        {/* Controls */}
        <div style={{ padding: `${spacing.sm} ${spacing.md}`, borderBottom: `1px solid ${colors.border.default}`, display: "flex", alignItems: "center", gap: spacing.xs }}>
          <Button
            variant={follow ? "primary" : "warning"}
            size="sm"
            onClick={() => setFollow((f) => !f)}
            aria-pressed={follow}
          >
            {follow ? (
              <>
                <Square size={16} />
                Following
              </>
            ) : (
              <>
                <Play size={16} />
                Follow
              </>
            )}
          </Button>
          <Button variant="primary" size="sm" onClick={handleCopy}>
            <Copy size={14} style={{ marginRight: spacing.xs }} />
            Copy
          </Button>
          <div style={{ marginLeft: "auto", color: colors.text.secondary, fontSize: fontSize.xs }}>
            {new Date().toLocaleTimeString()}
          </div>
        </div>
        {/* Log content */}
        <div ref={scrollRef} style={{ flex: 1, overflow: "auto", padding: spacing.md, backgroundColor: `${colors.bg.base}` }}>
          {loading && <div style={{ color: colors.accent.warning, marginBottom: spacing.xs }}>Loading...</div>}
          <pre className="whitespace-pre-wrap break-all" style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace", fontSize: fontSize.xs, lineHeight: lineHeight.relaxed, color: colors.text.primary }}>
            {logs}
          </pre>
          <div ref={endRef} />
        </div>
      </div>
    </div>
  );
}

const lineHeight = { tight: 1.25, normal: 1.5, relaxed: 1.625 };
