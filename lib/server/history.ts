import { mkdirSync, appendFileSync, existsSync, readFileSync } from "fs";
import path from "path";
import { collectStatus, MONITORED_SERVICES } from "./monitor";

export const HISTORY_FILE =
  "/home/liinz/.local/share/pc-monitor/history.jsonl";

export interface HistorySample {
  t: number; // epoch ms
  cpu: number | null;
  mem: number | null;
  services: Record<string, string>;
}

interface HistoryGlobal {
  __historyTimer?: ReturnType<typeof setInterval>;
  __historyStarted?: boolean;
}

const g = globalThis as typeof globalThis & HistoryGlobal;

/** Append one sample to the history file. */
export async function recordSample(): Promise<void> {
  try {
    const status = await collectStatus();
    const sample: HistorySample = {
      t: status.timestamp,
      cpu: status.cpu,
      mem: status.mem?.percent ?? null,
      services: Object.fromEntries(
        MONITORED_SERVICES.map((s) => [s, status.services[s] ?? "unknown"])
      ),
    };
    const dir = path.dirname(HISTORY_FILE);
    mkdirSync(dir, { recursive: true });
    appendFileSync(HISTORY_FILE, JSON.stringify(sample) + "\n", "utf-8");
  } catch {
    // Swallow errors so recording never crashes the server.
  }
}

/**
 * Start the singleton recorder. Uses globalThis guard so HMR / multiple
 * module instances don't spawn duplicate intervals.
 */
export function ensureHistoryRecorder(): void {
  if (g.__historyStarted) return;
  g.__historyStarted = true;
  // Record immediately, then every 5s (dashboard polls /api/status every 5s too).
  void recordSample();
  g.__historyTimer = setInterval(() => {
    void recordSample();
  }, 5_000);
}

/** Read the last `count` samples from the history file. */
export function readHistory(count: number): HistorySample[] {
  if (!existsSync(HISTORY_FILE)) return [];
  try {
    const raw = readFileSync(HISTORY_FILE, "utf-8");
    const lines = raw.trim().split("\n").filter(Boolean);
    return lines
      .slice(-count)
      .map((l) => JSON.parse(l) as HistorySample)
      .filter((s) => s && typeof s.t === "number");
  } catch {
    return [];
  }
}
