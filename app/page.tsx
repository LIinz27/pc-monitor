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
    <div style={{ display: "flex", flexDirection: "column", gap: spacing.md }}>
      {/* Top stat strip */}
      <StatStrip items={stats} />

      {/* Explicit 12-column CSS grid:
          Row 1: Services (6) + Ports (3) + Tailscale (3)
          Row 2: Trend (6) + Power (6)
          Row 3: History (12)
          Cards stretch to fill their cell; rows equalize height per row. */}
      <main
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(12, minmax(0, 1fr))",
          gap: spacing.md,
          alignItems: "stretch",
          width: "100%",
          minWidth: 0,
        }}
      >
        <section
          aria-label="Services"
          style={{ gridColumn: "span 6", display: "grid", minWidth: 0 }}
        >
          <Panel title="Services" padded={false} style={{ height: "100%", flex: 1 }}>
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

        <section
          aria-label="Network Ports"
          style={{ gridColumn: "span 3", display: "grid", minWidth: 0 }}
        >
          <PortsCard ports={data?.ports ?? {}} />
        </section>

        <section
          aria-label="Tailscale Connection"
          style={{ gridColumn: "span 3", display: "grid", minWidth: 0 }}
        >
          <TailscaleCard
            ip={data?.windowsIp ?? null}
            serve={data?.tailscale.serve ?? null}
            status={data?.tailscale.status ?? null}
          />
        </section>

        <section
          aria-label="Global Trend"
          style={{ gridColumn: "span 6", display: "grid", minWidth: 0 }}
        >
          <TrendChart samples={historyData} />
        </section>

        <section
          aria-label="Power Management"
          style={{ gridColumn: "span 6", display: "grid", minWidth: 0 }}
        >
          <PowerPanel onArmed={(v) => setArmed(v)} />
        </section>

        <section
          aria-label="History"
          style={{ gridColumn: "span 12", display: "grid", minWidth: 0 }}
        >
          <HistoryChart serviceResources={data?.serviceResources} serviceStatuses={data?.services} />
        </section>
      </main>

      <LogsPanel open={logsOpen} onClose={() => setLogsOpen(false)} serviceName={logService} />
      <ToastContainer toasts={toasts} />
    </div>
  );
}
