import { NextRequest, NextResponse } from "next/server";
import { run } from "@/lib/server/monitor";
import { UPDATE_TARGETS, runUpdate, UpdateTarget } from "@/lib/server/updater";

export const dynamic = "force-dynamic";

const HERMES_BIN = "/home/liinz/.local/bin/hermes";
const NPM_BIN = "/home/liinz/.nvm/versions/node/v24.20.0/bin/npm";

interface UpdateCheck {
  updateAvailable: boolean;
  latest: string | null;
  error?: string;
}

let cache: { data: object; at: number } | null = null;
let inFlight: Promise<object> | null = null;
const TTL_MS = 10 * 60 * 1000;

/** Parse hermes update --check output for update availability + new version. */
function parseHermesCheck(out: string | null): UpdateCheck {
  if (!out) return { updateAvailable: false, latest: null };
  if (/up to date/i.test(out)) return { updateAvailable: false, latest: null };
  // e.g. "Update available: 2278 commits behind origin/main."
  const behind = /(\d+) commits? behind/i.exec(out);
  if (behind) return { updateAvailable: true, latest: `${behind[1]} commits behind` };
  // Match e.g. "update available: 1.2.3 -> 1.3.0" or "new version v1.3.0 available"
  const m = /(?:->|to|version)\s+v?(\d+\.\d+\.\d+)/i.exec(out);
  const versions = out.match(/\d+\.\d+\.\d+/g);
  const latest = m?.[1] ?? (versions && versions.length > 1 ? versions[versions.length - 1] : null);
  return { updateAvailable: true, latest };
}

/** GET: current versions of updatable targets + update availability. */
async function runCheck(): Promise<object> {
  const [hermesRaw, routerRaw, hermesCheckRaw, routerLatestRaw] = await Promise.all([
    run(`${HERMES_BIN} --version 2>&1 | head -1`, 8000),
    run(`${NPM_BIN} ls -g 9router --depth=0 2>/dev/null | grep 9router`, 10000),
    run(`${HERMES_BIN} update --check 2>&1`, 120000),
    run(`${NPM_BIN} view 9router version 2>/dev/null`, 10000),
  ]);
  const hermesMatch = /v?(\d+\.\d+\.\d+)/.exec(hermesRaw ?? "");
  const routerMatch = /9router@(\d+\.\d+\.\d+)/.exec(routerRaw ?? "");
  const hermesLatest: UpdateCheck =
    hermesCheckRaw == null || hermesCheckRaw.trim() === ""
      ? { updateAvailable: false, latest: null, error: "check-timeout" }
      : parseHermesCheck(hermesCheckRaw);
  const routerLatestMatch = /(\d+\.\d+\.\d+)/.exec(routerLatestRaw ?? "");
  const routerLatest = routerLatestMatch?.[1] ?? null;
  return {
    targets: UPDATE_TARGETS,
    versions: {
      hermes: hermesMatch?.[1] ?? null,
      "9router": routerMatch?.[1] ?? null,
    },
    updates: {
      hermes: hermesLatest,
      "9router": {
        updateAvailable:
          routerLatest !== null && routerMatch?.[1] != null && routerLatest !== routerMatch[1],
        latest: routerLatest,
      },
    },
    timestamp: Date.now(),
  };
}

export async function GET(req: NextRequest) {
  const forceRefresh = req.nextUrl.searchParams.get("refresh") === "1";
  const now = Date.now();
  if (!forceRefresh && cache && now - cache.at < TTL_MS) {
    return NextResponse.json(cache.data, { headers: { "Cache-Control": "no-store" } });
  }
  if (forceRefresh) {
    // Force a fresh check: skip cache + stale-while-revalidate.
    const data = await runCheck();
    cache = { data, at: Date.now() };
    return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
  }
  if (!inFlight) {
    inFlight = runCheck()
      .then((data) => {
        cache = { data, at: Date.now() };
        return data;
      })
      .finally(() => {
        inFlight = null;
      });
  }
  // Stale-while-revalidate: serve expired cache immediately, refresh in background.
  if (cache && !forceRefresh) {
    return NextResponse.json(cache.data, {
      headers: { "Cache-Control": "no-store", "X-Stale": "true" },
    });
  }
  const data = await inFlight;
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
}

/** POST { target: "hermes" | "9router" } — run update + restart flow. */
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON body" }, { status: 400 });
  }
  const { target } = (body ?? {}) as { target?: unknown };
  if (typeof target !== "string" || !(UPDATE_TARGETS as readonly string[]).includes(target)) {
    return NextResponse.json({ error: "invalid target" }, { status: 400 });
  }

  const result = await runUpdate(target as UpdateTarget);
  return NextResponse.json(result, { status: result.ok ? 200 : 500 });
}
