// Shared constants — safe to import from client components (no child_process).

export const SERVICE_WHITELIST = [
  "ssh",
  "hermes-gateway",
  "hermes-dashboard",
  "9router",
  "pc-monitor",
] as const;

export type ServiceName = (typeof SERVICE_WHITELIST)[number];
export type ServiceStatus = "active" | "inactive" | "unknown";

export const MONITORED_SERVICES: ServiceName[] = [
  "ssh",
  "hermes-gateway",
  "hermes-dashboard",
  "9router",
];

export const PORT_LABELS: Record<number, string> = {
  22: "SSH",
  9119: "Hermes",
  20128: "9Router",
};

/** Public URLs per service — services not listed have no external link. */
export const SERVICE_LINKS: Record<string, string> = {
  "pc-monitor": "https://liinz-pc.tail5b605b.ts.net",
  "hermes-dashboard": "http://liinz-pc.tail5b605b.ts.net:9119",
  "9router": "http://liinz-pc.tail5b605b.ts.net:20128",
};
