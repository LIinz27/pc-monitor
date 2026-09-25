"use client";

import { useEffect, useRef, useState } from "react";
import { MONITORED_SERVICES, ServiceStatus, SERVICE_LINKS } from "@/lib/shared/constants";
import { ServiceList, ServiceRow } from "@/components/ui/ServiceList";
import { LogsPanel } from "@/components/ui/LogsPanel";
import { ToastContainer, useToast } from "@/components/ui/Toast";
import { Panel } from "@/components/ui/primitives/Panel";
import { Badge } from "@/components/ui/primitives/Badge";
import { useThemeColors, spacing } from "@/lib/tokens";

export default function ServicesPage() {
  const colors = useThemeColors();
  const [services, setServices] = useState<ServiceRow[]>(
    MONITORED_SERVICES.map((name) => ({ name, status: "unknown" as ServiceStatus, lastAction: null, link: SERVICE_LINKS[name] ?? null }))
  );
  const [logsOpen, setLogsOpen] = useState(false);
  const [logService, setLogService] = useState<string | undefined>(undefined);
  const { toasts, addToast } = useToast();
  const updateRunningRef = useRef(false);

  const handleUpdate = async (target: "hermes" | "9router") => {
    if (updateRunningRef.current) {
      addToast("Update sedang berjalan", "info");
      return;
    }
    updateRunningRef.current = true;
    addToast(`Memulai update ${target}...`, "info");
    try {
      const res = await fetch("/api/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json?.ok) {
        addToast(`Update ${target} selesai`, "success");
        refreshStatus();
      } else {
        addToast(`Update ${target} gagal`, "error");
      }
    } catch {
      addToast(`Update ${target} gagal`, "error");
    } finally {
      updateRunningRef.current = false;
    }
  };

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch("/api/status");
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled || !data.services) return;
        setServices((prev) =>
          MONITORED_SERVICES.map((name) => ({
            name,
            status: (data.services[name] ?? "unknown") as ServiceStatus,
            lastAction: prev.find((s) => s.name === name)?.lastAction ?? null,
            link: SERVICE_LINKS[name] ?? null,
          }))
        );
      } catch {
        /* keep previous state */
      }
    };
    load();
    const interval = setInterval(load, 5000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  const refreshStatus = async () => {
    try {
      const res = await fetch("/api/status");
      if (!res.ok) return;
      const data = await res.json();
      if (!data.services) return;
      setServices((prev) =>
        MONITORED_SERVICES.map((name) => ({
          name,
          status: (data.services[name] ?? "unknown") as ServiceStatus,
          lastAction: prev.find((s) => s.name === name)?.lastAction ?? null,
          link: SERVICE_LINKS[name] ?? null,
        }))
      );
    } catch {
      /* keep previous state */
    }
  };

  const handleAction = async (name: string, action: "start" | "stop" | "restart") => {
    await fetch("/api/service", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ service: name, action }),
    });
    setServices((prev) =>
      prev.map((s) =>
        s.name === name ? { ...s, lastAction: `${action} ${new Date().toLocaleTimeString()}` } : s
      )
    );
  };

  const activeCount = services.filter((s) => s.status === "active").length;

  return (
    <div style={{ backgroundColor: colors.bg.base, minHeight: "100vh", padding: spacing.md }}>
      <Panel
        title="Services"
        actions={<Badge variant={activeCount === services.length ? "success" : "warning"}>{activeCount}/{services.length} active</Badge>}
        padded={false}
      >
        <ServiceList
          services={services}
          onAction={handleAction}
          onLogs={(name) => {
            setLogService(name);
            setLogsOpen(true);
          }}
          onUpdate={handleUpdate}
        />
      </Panel>
      <LogsPanel open={logsOpen} onClose={() => setLogsOpen(false)} serviceName={logService} />
      <ToastContainer toasts={toasts} />
    </div>
  );
}
