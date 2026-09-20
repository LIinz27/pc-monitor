"use client";

import { useState, useEffect } from "react";
import { Cpu, MemoryStick, HardDrive, Clock } from "lucide-react";
import { ServiceStatus, SERVICE_LINKS } from "@/lib/shared/constants";
import { ServiceList } from "@/components/ui/ServiceList";
import { StatStrip, StatStripItem } from "@/components/ui/StatStrip";
import { LogsPanel } from "@/components/ui/LogsPanel";
import { PortsCard } from "@/components/ui/PortsCard";
import { TailscaleCard } from "@/components/ui/TailscaleCard";
import { HistoryChart } from "@/components/ui/HistoryChart";
import { TrendChart } from "@/components/ui/TrendChart";
import { PowerPanel } from "@/components/ui/PowerPanel";
import { ToastContainer } from "@/components/ui/Toast";
import { Panel } from "@/components/ui/primitives/Panel";
import { spacing } from "@/lib/tokens";

type StatusData = {
  timestamp: number;
  services: Record<string, ServiceStatus>;
  ports: Record<number, boolean>;
  tailscale: { serve: string | null; status: string | null };
  windowsIp: string | null;
  wslIp: string | null;
  bootTime: string | null;
  cpu: number | null;
  mem: { total: number; used: number; percent: number } | null;
  disk: { total: string; used: string; avail: string; percent: number } | null;
  serviceResources?: Record<string, { cpuPercent: number | null; memBytes: number | null }>;
};

function fmtUptime(bootTime: string | null | undefined): string {
  if (!bootTime) return "—";
  const boot = new Date(bootTime).getTime();
  if (Number.isNaN(boot)) return "—";
  const s = Math.max(0, Math.floor((Date.now() - boot) / 1000));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  return d > 0 ? `${d}d ${h}h` : h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function tone(pct: number | null): StatStripItem["tone"] {
  if (pct == null) return "default";
  if (pct >= 90) return "critical";
  if (pct >= 75) return "warning";
  return "default";
}

export default function Home() {
  const [data, setData] = useState<StatusData | null>(null);
  const [historyData, setHistoryData] = useState<
    { t: number; cpu: number | null; mem: number | null }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [logsOpen, setLogsOpen] = useState(false);
  const [logService, setLogService] = useState<string | undefined>(undefined);
  const [armed, setArmed] = useState(false);
  const [polling, setPolling] = useState(false);
  const [toasts, setToasts] = useState<{ id: string; message: string; type: "success" | "error" | "info" }[]>([]);

  const addToast = (message: string, type: "success" | "error" | "info" = "info") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const fetchStatus = async () => {
    try {
      const res = await fetch("/api/status");
      if (!res.ok) throw new Error("Failed");
      const d = await res.json();
      setData(d);
    } catch (err) {
      // Ignore refresh failures
    } finally {
      setPolling(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch("/api/history");
      if (!res.ok) throw new Error("Failed");
      const j = await res.json();
      setHistoryData(j.samples || []);
    } catch {}
  };

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      setPolling(true);
      await Promise.allSettled([fetchStatus(), fetchHistory()]);
      if (!cancelled) {
        setData(null);
        setLoading(false);
      }
      if (!cancelled) void fetchStatus();
    };
    init();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!autoRefresh || loading) return;
    let cancelled = false;
    const poll = () => {
      void fetchStatus().then(() => {
        if (cancelled) return;
      });
      void fetchHistory();
    };
    const id = setInterval(poll, 5000);
    poll();
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [autoRefresh, loading]);

  const handleServiceAction = async (name: string, action: "start" | "stop" | "restart") => {
    try {
      const res = await fetch("/api/service", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, action }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "Failed");
      addToast(`${action} ${name} sent`, "success");
      setPolling(true);
      void fetchStatus();
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Command failed", "error");
    }
  };

  const openLogs = (name: string) => {
    setLogService(name);
    setLogsOpen(true);
  };

  const recent = historyData.slice(-40);
  const cpuSpark = recent.map((s) => s.cpu ?? 0);
  const memSpark = recent.map((s) => s.mem ?? 0);

  const stats: StatStripItem[] = [
    {
      label: "CPU",
      value: data?.cpu != null ? `${data.cpu.toFixed(0)}%` : "—",
      tone: tone(data?.cpu ?? null),
      spark: cpuSpark,
      icon: <Cpu size={14} />,
    },
    {
      label: "RAM",
      value: data?.mem ? `${data.mem.percent.toFixed(0)}%` : "—",
      sub: data?.mem ? `${data.mem.used.toFixed(1)}/${data.mem.total.toFixed(1)}G` : undefined,
      tone: tone(data?.mem?.percent ?? null),
      spark: memSpark,
      icon: <MemoryStick size={14} />,
    },
    {
      label: "Disk",
      value: data?.disk ? `${data.disk.percent}%` : "—",
      sub: data?.disk ? `${data.disk.avail} free` : undefined,
      tone: tone(data?.disk?.percent ?? null),
      icon: <HardDrive size={14} />,
    },
    {
      label: "Uptime",
      value: fmtUptime(data?.bootTime),
      icon: <Clock size={14} />,
    },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: spacing.md, maxWidth: 1400, margin: "0 auto" }}>
      {/* Top stat strip */}
      <StatStrip items={stats} />

      {/* Global trend */}
      <TrendChart samples={historyData} />

      {/* Dense 12-col grid */}
      <main
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(12, 1fr)",
          gap: spacing.md,
        }}
      >
        <section className="g6" aria-label="Services">
          <Panel title="Services" padded={false} style={{ height: "100%" }}>
            <div style={{ padding: "4px 8px" }}>
              <ServiceList
                compact
                services={Object.keys(data?.services ?? {}).map((name) => ({
                  name,
                  status: data?.services[name] ?? "unknown",
                  link: SERVICE_LINKS[name] ?? null,
                }))}
                onAction={handleServiceAction}
                onLogs={openLogs}
              />
            </div>
          </Panel>
        </section>

        <section className="g3" aria-label="Network Ports">
          <PortsCard ports={data?.ports ?? {}} />
        </section>

        <section className="g3" aria-label="Tailscale Connection">
          <TailscaleCard
            ip={data?.windowsIp ?? null}
            serve={data?.tailscale.serve ?? null}
            status={data?.tailscale.status ?? null}
          />
        </section>

        <section className="g12" aria-label="Power Management">
          <PowerPanel onArmed={(v) => setArmed(v)} />
        </section>

        <section className="g12" aria-label="History">
          <HistoryChart serviceResources={data?.serviceResources} serviceStatuses={data?.services} />
        </section>
      </main>

      <LogsPanel open={logsOpen} onClose={() => setLogsOpen(false)} serviceName={logService} />
      <ToastContainer toasts={toasts} />

      <style>{`
        .g3 { grid-column: span 12; }
        .g6 { grid-column: span 12; }
        .g12 { grid-column: span 12; }
        @media (min-width: 768px) {
          .g3 { grid-column: span 6; }
          .g6 { grid-column: span 6; }
        }
        @media (min-width: 1200px) {
          .g3 { grid-column: span 3; }
        }
      `}</style>
    </div>
  );
}
