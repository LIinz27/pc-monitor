"use client";

import { useState, useEffect, useCallback } from "react";
import { Power, RotateCcw, AlertTriangle, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/primitives/Button";
import { useThemeColors, borderRadius, fontSize, fontWeight, spacing } from "@/lib/tokens";

export function PowerPanel({ onArmed }: { onArmed?: (armed: boolean) => void }) {
  const colors = useThemeColors();
  const [armed, setArmed] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const setArmedState = useCallback((value: boolean) => {
    setArmed(value);
    if (onArmed) onArmed(value);
  }, [onArmed]);

  const handlePower = async (action: "shutdown" | "restart") => {
    setArmedState(true);
    setError(null);
    try {
      const res = await fetch("/api/power", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error ?? "Failed");
      setCountdown(60);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Command failed");
      setArmedState(false);
    }
  };

  const cancelAction = async () => {
    try {
      const res = await fetch("/api/power/cancel", { method: "POST" });
      const data = await res.json();
      if (data.cancelled) {
        setCountdown(null);
        setArmedState(false);
      } else {
        setCountdown(null);
        setArmedState(false);
      }
    } catch {}
  };

  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      const t = setTimeout(() => setArmedState(false), 0);
      return () => clearTimeout(t);
    }
    const id = setInterval(() => setCountdown((c) => (c ?? 0) - 1), 1000);
    return () => clearInterval(id);
  }, [countdown, setArmedState]);

  return (
    <div
      style={{
        backgroundColor: colors.bg.surface,
        border: `1px solid ${colors.border.default}`,
        borderRadius: borderRadius.lg,
        padding: spacing.md,
      }}
    >
      <h3 style={{ fontSize: fontSize.base, fontWeight: fontWeight.semibold, marginBottom: spacing.sm, display: "flex", alignItems: "center", gap: spacing.xs, color: colors.text.primary }}>
        <Power size={20} color={colors.accent.info} />
        Shutdown / Restart
      </h3>
      <p style={{ fontSize: fontSize.sm, color: colors.text.secondary, marginBottom: spacing.md }}>
        Schedule a system shutdown or restart. Actions are confirmable within 60 seconds.
      </p>

      {/* Banner */}
      {(countdown !== null && countdown > 0) && (
        <div style={{ marginBottom: spacing.md, padding: `${spacing.sm} ${spacing.md}`, backgroundColor: `${colors.accent.warning}15`, border: `1px solid ${colors.accent.warning}`, borderRadius: borderRadius.lg, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: spacing.xs, color: colors.accent.warning }}>
            <RotateCcw size={18} />
            <span style={{ fontWeight: fontWeight.semibold }}>Scheduled in {countdown}s</span>
          </div>
          <Button variant="warning" size="sm" onClick={cancelAction}>CANCEL</Button>
        </div>
      )}

      {/* Buttons */}
      {!armed && !countdown && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: spacing.sm }}>
          <Button variant="danger" size="lg" onClick={() => handlePower("shutdown")} aria-label="Shutdown PC">
            Shutdown PC
          </Button>
          <Button variant="warning" size="lg" onClick={() => handlePower("restart")} aria-label="Restart PC">
            Restart PC
          </Button>
        </div>
      )}

      {/* Armed state message */}
      {armed && (
        <div style={{ marginTop: spacing.md, padding: `${spacing.md} ${spacing.sm}`, backgroundColor: `${colors.accent.critical}15`, border: `1px solid ${colors.accent.critical}`, borderRadius: borderRadius.lg, display: "flex", alignItems: "start", gap: spacing.sm }}>
          <ShieldAlert className="text-red-500 shrink-0 mt-0.5" size={20} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: fontWeight.semibold, color: colors.accent.critical }}>Pending Action!</div>
            <p style={{ fontSize: fontSize.sm, color: colors.text.muted, marginTop: spacing.xs }}>
              A power action has been scheduled but not yet executed. Cancel it now if needed.
            </p>
          </div>
        </div>
      )}

      {/* Error display */}
      {error && (
        <div style={{ marginTop: spacing.sm, padding: `${spacing.xs} ${spacing.sm}`, backgroundColor: `${colors.accent.critical}15`, border: `1px solid ${colors.accent.critical}`, borderRadius: borderRadius.lg, display: "flex", alignItems: "center", gap: spacing.xs, color: colors.accent.critical }}>
          <AlertTriangle size={16} />
          {error}
        </div>
      )}
    </div>
  );
}
