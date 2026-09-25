import { NextRequest, NextResponse } from "next/server";
import { run } from "@/lib/server/monitor";
import { UPDATE_TARGETS, runUpdate, UpdateTarget } from "@/lib/server/updater";

export const dynamic = "force-dynamic";

const HERMES_BIN = "/home/liinz/.local/bin/hermes";
const NPM_BIN = "/home/liinz/.nvm/versions/node/v24.20.0/bin/npm";

/** GET: current versions of updatable targets. */
export async function GET() {
  const [hermesRaw, routerRaw] = await Promise.all([
    run(`${HERMES_BIN} --version 2>&1 | head -1`, 8000),
    run(`${NPM_BIN} ls -g 9router --depth=0 2>/dev/null | grep 9router`, 15000),
  ]);
  const hermesMatch = /v?(\d+\.\d+\.\d+)/.exec(hermesRaw ?? "");
  const routerMatch = /9router@(\d+\.\d+\.\d+)/.exec(routerRaw ?? "");
  return NextResponse.json({
    targets: UPDATE_TARGETS,
    versions: {
      hermes: hermesMatch?.[1] ?? null,
      "9router": routerMatch?.[1] ?? null,
    },
    timestamp: Date.now(),
  });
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
