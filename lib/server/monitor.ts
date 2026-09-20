import { exec } from "child_process";
import { promisify } from "util";
import {
  SERVICE_WHITELIST,
  MONITORED_SERVICES,
  PORT_LABELS,
} from "@/lib/shared/constants";
import type { ServiceName, ServiceStatus } from "@/lib/shared/constants";

export { SERVICE_WHITELIST, MONITORED_SERVICES, PORT_LABELS };
export type { ServiceName, ServiceStatus };
export const TAILSCALE_EXE = "/mnt/c/Program Files/Tailscale/tailscale.exe";
export const IPCONFIG_EXE = "/mnt/c/Windows/System32/ipconfig.exe";
export const SHUTDOWN_EXE = "/mnt/c/Windows/System32/shutdown.exe";

const execAsync = promisify(exec);

/** Run a shell command; return trimmed stdout or null on failure. */
export async function run(cmd: string, timeout = 5000): Promise<string | null> {
  try {
    const { stdout } = await execAsync(cmd, { encoding: "utf-8", timeout });
    return stdout.trim();
  } catch {
    return null;
  }
}

/** Get status of a systemd user service with system-level fallback. */
export async function getServiceStatus(name: string): Promise<ServiceStatus> {
  const user = await run(`systemctl --user is-active ${name}.service`, 4000);
  if (user === "active" || user === "inactive" || user === "failed") {
    // map "failed" to inactive for UI simplicity
    return user === "failed" ? "inactive" : user;
  }
  // fallback to system-level systemctl
  const sys = await run(`systemctl is-active ${name}.service`, 4000);
  if (sys === "active" || sys === "inactive") {
    return sys;
  }
  return "unknown";
}

/** Parse `ss -tlnp` output to find listening ports. */
export async function getListeningPorts(): Promise<Record<number, boolean>> {
  const out = await run("ss -tlnp", 4000);
  const ports: Record<number, boolean> = {};
  for (const p of Object.keys(PORT_LABELS).map(Number)) {
    ports[p] = false;
  }
  if (!out) return ports;
  // Data lines look like: LISTEN 0 128 0.0.0.0:22 0.0.0.0:*
  const portRegex = /:(\d+)\s/g;
  for (const line of out.split("\n").slice(1)) {
    const localPart = line.trim().split(/\s+/)[3] ?? "";
    const match = /^.*?:(\d+)$/.exec(localPart);
    if (match) {
      const port = Number(match[1]);
      if (port in ports) ports[port] = true;
    }
  }
  return ports;
}

/** CPU percent from two /proc/stat reads. */
export async function getCpuPercent(): Promise<number | null> {
  const read = async () => {
    try {
      const stat = await run("cat /proc/stat", 2000);
      if (!stat) return null;
      const line = stat.split("\n")[0] ?? "";
      const parts = line.split(/\s+/).slice(1).map(Number);
      if (parts.length < 4) return null;
      return parts;
    } catch {
      return null;
    }
  };
  const first = await read();
  if (!first) {
    // fallback to top -bn1
    const top = await run("top -bn1 | grep 'Cpu(s)'", 4000);
    if (!top) return null;
    const m = /(\d+(?:\.\d+)?)\s*id/.exec(top);
    if (!m) return null;
    return Math.round((100 - Number(m[1])) * 10) / 10;
  }
  await new Promise((r) => setTimeout(r, 200));
  const second = await read();
  if (!second) return null;
  const label = ["user", "nice", "system", "idle", "iowait", "irq", "softirq", "steal"];
  const d: Record<string, number> = {};
  let totalD = 0;
  for (let i = 0; i < first.length; i++) {
    const key = label[i] ?? `c${i}`;
    d[key] = second[i] - first[i];
    totalD += d[key] ?? 0;
  }
  if (totalD === 0) return 0;
  const idle = (d["idle"] ?? 0) + (d["iowait"] ?? 0);
  return Math.round(((totalD - idle) / totalD) * 1000) / 10;
}

export interface MemInfo {
  total: number;
  used: number;
  free: number;
  percent: number;
}

export async function getMemInfo(): Promise<MemInfo | null> {
  const out = await run("free -m", 4000);
  if (!out) return null;
  const line = out.split("\n").find((l) => l.trim().startsWith("Mem:"));
  if (!line) return null;
  const parts = line.trim().split(/\s+/);
  const total = Number(parts[1]);
  const used = Number(parts[2]);
  const free = Number(parts[3]);
  if (!Number.isFinite(total) || total === 0) return null;
  return {
    total,
    used,
    free,
    percent: Math.round((used / total) * 1000) / 10,
  };
}

export interface DiskInfo {
  total: string;
  used: string;
  avail: string;
  percent: number;
}

export async function getDiskInfo(): Promise<DiskInfo | null> {
  const out = await run("df -h /", 4000);
  if (!out) return null;
  const line = out.split("\n").slice(1).find((l) => l.trim().length > 0);
  if (!line) return null;
  const parts = line.trim().split(/\s+/);
  const percent = Number((parts[4] ?? "").replace("%", ""));
  return {
    total: parts[1] ?? "?",
    used: parts[2] ?? "?",
    avail: parts[3] ?? "?",
    percent: Number.isFinite(percent) ? percent : 0,
  };
}

export async function getWslIp(): Promise<string | null> {
  return run("hostname -I | awk '{print $1}'", 3000);
}

export async function getBootTime(): Promise<string | null> {
  return run("uptime -s", 3000);
}

export async function getTailscaleServe(): Promise<string | null> {
  return run(`"${TAILSCALE_EXE}" serve status 2>&1`, 8000);
}

export async function getTailscaleStatus(): Promise<string | null> {
  const out = await run(`"${TAILSCALE_EXE}" status --peers=false 2>&1`, 8000);
  if (!out) return null;
  return out.split("\n")[0] ?? null;
}

export async function getWindowsIp(): Promise<string | null> {
  const out = await run(`"${IPCONFIG_EXE}"`, 8000);
  if (!out) return null;
  // Tailscale adapter typically shows "Tailscale" as the adapter name.
  const lines = out.split("\n");
  for (let i = 0; i < lines.length; i++) {
    if (/Tailscale/i.test(lines[i] ?? "")) {
      // search following lines for IPv4
      for (let j = i + 1; j < Math.min(i + 8, lines.length); j++) {
        const m = /IPv4 Address[^\d]*((?:\d+\.){3}\d+)/.exec(lines[j] ?? "");
        if (m) return m[1] ?? null;
        // stop searching if we hit another adapter section
        if (/^\s*$/.test(lines[j] ?? "") && j > i + 1) break;
      }
    }
  }
  // Fallback: find any 100.x.x.x address (Tailscale CGNAT range)
  const m = /((?:100\.){1}3\d{1,3}\.\d{1,3})/.exec(out);
  if (m) return m[1] ?? null;
  return null;
}

export interface ServiceResource {
  cpuPercent: number | null;
  memBytes: number | null;
}

// Previous CPUUsageNSec samples for delta-based CPU% (normalized to one core).
const prevCpuSamples: Record<string, { nsec: number; at: number }> = {};

/** Per-service CPU% and RSS memory via `systemctl --user show`. */
export async function getServiceResources(): Promise<
  Record<string, ServiceResource>
> {
  const entries = await Promise.all(
    MONITORED_SERVICES.map(async (name): Promise<[string, ServiceResource]> => {
      const out = await run(
        `systemctl --user show ${name}.service -p MainPID,MemoryCurrent,CPUUsageNSec,ActiveState`,
        4000
      );
      const empty: ServiceResource = { cpuPercent: null, memBytes: null };
      if (!out) return [name, empty];
      const props: Record<string, string> = {};
      for (const line of out.split("\n")) {
        const eq = line.indexOf("=");
        if (eq > 0) props[line.slice(0, eq)] = line.slice(eq + 1).trim();
      }
      if (props.ActiveState !== "active") return [name, empty];

      const memRaw = props.MemoryCurrent ?? "";
      const memNum = Number(memRaw);
      const memBytes =
        memRaw && memRaw !== "[not set]" && Number.isFinite(memNum)
          ? memNum
          : null;

      let cpuPercent: number | null = null;
      const nsec = Number(props.CPUUsageNSec ?? "");
      const now = Date.now();
      if (Number.isFinite(nsec)) {
        const prev = prevCpuSamples[name];
        if (prev && nsec >= prev.nsec && now > prev.at) {
          const pct = ((nsec - prev.nsec) / ((now - prev.at) * 1e6)) * 100;
          cpuPercent = Math.round(Math.max(0, pct) * 10) / 10;
        }
        prevCpuSamples[name] = { nsec, at: now };
      }
      return [name, { cpuPercent, memBytes }];
    })
  );
  return Object.fromEntries(entries);
}

export interface StatusResponse {
  services: Record<string, ServiceStatus>;
  serviceResources: Record<string, ServiceResource>;
  ports: Record<number, boolean>;
  tailscale: {
    serve: string | null;
    status: string | null;
  };
  windowsIp: string | null;
  wslIp: string | null;
  bootTime: string | null;
  cpu: number | null;
  mem: MemInfo | null;
  disk: DiskInfo | null;
  timestamp: number;
}

export async function collectStatus(): Promise<StatusResponse> {
  const [
    svcResults,
    ports,
    serve,
    status,
    windowsIp,
    wslIp,
    bootTime,
    cpu,
    mem,
    disk,
    serviceResources,
  ] = await Promise.all([
    Promise.all(MONITORED_SERVICES.map((s) => getServiceStatus(s))),
    getListeningPorts(),
    getTailscaleServe(),
    getTailscaleStatus(),
    getWindowsIp(),
    getWslIp(),
    getBootTime(),
    getCpuPercent(),
    getMemInfo(),
    getDiskInfo(),
    getServiceResources(),
  ]);
  const services: Record<string, ServiceStatus> = {};
  MONITORED_SERVICES.forEach((s, i) => {
    services[s] = svcResults[i] ?? "unknown";
  });
  return {
    services,
    serviceResources,
    ports,
    windowsIp,
    wslIp,
    bootTime,
    cpu,
    mem,
    disk,
    tailscale: { serve, status },
    timestamp: Date.now(),
  };
}
