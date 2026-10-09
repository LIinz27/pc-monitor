// Shared constants — safe to import from client components (no child_process).

export const SERVICE_WHITELIST = [
  "ssh",
  "hermes-gateway",
  "hermes-dashboard",
  "9router",
  "pc-monitor",
  "silverbullet",
  "vault-sync",
  "obsidian-livesync",
] as const;

export type ServiceName = (typeof SERVICE_WHITELIST)[number];
export type ServiceStatus = "active" | "inactive" | "unknown";

export const MONITORED_SERVICES: ServiceName[] = [
  "ssh",
  "hermes-gateway",
  "hermes-dashboard",
  "9router",
  "silverbullet",
  "vault-sync",
  "obsidian-livesync",
];

export const PORT_LABELS: Record<number, string> = {
  22: "SSH",
  9119: "Hermes",
  20128: "9Router",
  4210: "SilverBullet",
  5984: "CouchDB",
};

/** Public URLs per service — via Tailscale IP (100.99.85.79). */
export const SERVICE_LINKS: Record<string, string> = {
  "pc-monitor": "http://100.99.85.79:9203",
  "hermes-dashboard": "http://100.99.85.79:9119",
  "9router": "http://100.99.85.79:20128",
  "silverbullet": "http://100.99.85.79:4210",
  "obsidian-livesync": "http://100.99.85.79:5984/_utils",
};
