"use client";

import { useEffect, useState } from "react";
import { RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/primitives/Button";
import { ToastContainer, useToast } from "@/components/ui/Toast";
import { colors, borderRadius, fontSize, fontWeight, spacing } from "@/lib/tokens";

interface UpdateStep {
  label: string;
  command: string;
  status: "ok" | "failed";
  output: string | null;
}

interface UpdateResult {
  target: "hermes" | "9router";
  ok: boolean;
  steps: UpdateStep[];
}

type Phase = "idle" | "confirm" | "running" | "done";

export function UpdatePanel({ onUpdated }: { onUpdated?: () => void }) {
  const [versions, setVersions] = useState<{ hermes: string | null; "9router": string | null }>({
    hermes: null,
    "9router": null,
  });
  const [target, setTarget] = useState<"hermes" | "9router" | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState<UpdateResult | null>(null);
  const [netError, setNetError] = useState<string | null>(null);
  const { toasts, addToast } = useToast();

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/update", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (data?.versions) setVersions(data.versions);
      } catch {}
    })();
  }, []);

  const startUpdate = (t: "hermes" | "9router") => {
    setTarget(t);
    setPhase("confirm");
    setResult(null);
    setNetError(null);
  };

  const closeModal = () => {
    setPhase("idle");
    setTarget(null);
    setResult(null);
    setNetError(null);
  };

  const runUpdate = async () => {
    if (!target) return;
    setPhase("running");
    setNetError(null);
    try {
      const res = await fetch("/api/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target }),
      });
      const data = (await res.json()) as UpdateResult;
      setResult(data);
      if (data.ok) {
        addToast(`Update ${target} selesai`, "success");
      } else {
        addToast(`Update ${target} gagal — lihat log`, "error");
      }
    } catch {
      setNetError("Gagal menghubungi server");
      addToast(`Update ${target} gagal — network error`, "error");
    } finally {
      setPhase("done");
      onUpdated?.();
    }
  };

  const modalOpen = phase !== "idle";

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: spacing.md,
        flexWrap: "wrap",
        padding: `${spacing.sm} ${spacing.md}`,
        border: `1px solid ${colors.border.default}`,
        borderRadius: borderRadius.md,
        backgroundColor: colors.bg.elevated,
      }}
    >
      <span style={{ fontSize: fontSize.sm, fontWeight: fontWeight.medium, color: colors.text.primary }}>
        Updates
      </span>
      <div style={{ display: "flex", alignItems: "center", gap: spacing.sm }}>
        <span style={{ fontSize: fontSize.xs, color: colors.text.secondary }}>
          hermes {versions.hermes ? `v${versions.hermes}` : "—"}
        </span>
        <Button size="sm" variant="secondary" onClick={() => startUpdate("hermes")}>
          <RefreshCw size={12} /> Update
        </Button>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: spacing.sm }}>
        <span style={{ fontSize: fontSize.xs, color: colors.text.secondary }}>
          9router {versions["9router"] ? `v${versions["9router"]}` : "—"}
        </span>
        <Button size="sm" variant="secondary" onClick={() => startUpdate("9router")}>
          <RefreshCw size={12} /> Update
        </Button>
      </div>

      {modalOpen && (
        <div role="dialog" aria-label={`Update ${target}`} style={{ position: "fixed", inset: 0, zIndex: 60 }}>
          <div
            onClick={phase === "running" ? undefined : closeModal}
            aria-hidden="true"
            style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.6)" }}
          />
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: "min(640px, 90vw)",
              maxHeight: "80vh",
              display: "flex",
              flexDirection: "column",
              backgroundColor: colors.bg.elevated,
              border: `1px solid ${colors.border.default}`,
              borderRadius: borderRadius.md,
              padding: spacing.md,
              gap: spacing.md,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.text.primary }}>
                Update {target}
              </span>
              <Button variant="ghost" size="sm" onClick={closeModal} disabled={phase === "running"} aria-label="Close">
                <X size={14} />
              </Button>
            </div>

            {phase === "confirm" && (
              <>
                <p style={{ fontSize: fontSize.sm, color: colors.text.secondary, margin: 0 }}>
                  {target === "hermes"
                    ? "Menjalankan `hermes update --yes`, lalu restart hermes-gateway & hermes-dashboard. Lanjutkan?"
                    : "Menjalankan `npm install -g 9router@latest`, lalu restart service 9router. Lanjutkan?"}
                </p>
                <div style={{ display: "flex", gap: spacing.sm, justifyContent: "flex-end" }}>
                  <Button variant="ghost" size="sm" onClick={closeModal}>
                    Batal
                  </Button>
                  <Button variant="warning" size="sm" onClick={runUpdate}>
                    <RefreshCw size={12} /> Update sekarang
                  </Button>
                </div>
              </>
            )}

            {phase === "running" && (
              <div style={{ display: "flex", alignItems: "center", gap: spacing.sm, color: colors.text.secondary, fontSize: fontSize.sm }}>
                <RefreshCw size={14} className="animate-spin" /> Menjalankan update… (bisa memakan waktu beberapa menit)
              </div>
            )}

            {phase === "done" && (
              <>
                {netError && (
                  <p style={{ fontSize: fontSize.sm, color: colors.accent.critical, margin: 0 }}>{netError}</p>
                )}
                {result && (
                  <div style={{ display: "flex", flexDirection: "column", gap: spacing.sm, overflowY: "auto" }}>
                    {result.steps.map((s, i) => (
                      <div key={i} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                        <span
                          style={{
                            fontSize: fontSize.sm,
                            fontWeight: fontWeight.medium,
                            color: s.status === "ok" ? colors.accent.success : colors.accent.critical,
                          }}
                        >
                          {s.status === "ok" ? "✓" : "✗"} {s.label}
                        </span>
                        {s.output && (
                          <pre
                            style={{
                              margin: 0,
                              padding: spacing.sm,
                              backgroundColor: colors.bg.sidebar,
                              borderRadius: borderRadius.sm,
                              fontSize: fontSize.xs,
                              color: colors.text.secondary,
                              whiteSpace: "pre-wrap",
                              wordBreak: "break-word",
                              maxHeight: 200,
                              overflowY: "auto",
                            }}
                          >
                            {s.output}
                          </pre>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <Button variant="secondary" size="sm" onClick={closeModal}>
                    Tutup
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
      <ToastContainer toasts={toasts} />
    </div>
  );
}
