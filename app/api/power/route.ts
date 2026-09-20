import { NextRequest, NextResponse } from "next/server";
import { SHUTDOWN_EXE, run } from "@/lib/server/monitor";

export const dynamic = "force-dynamic";

const ACTIONS = ["shutdown", "restart"] as const;
type Action = (typeof ACTIONS)[number];

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON body" }, { status: 400 });
  }
  const { action } = (body ?? {}) as { action?: unknown };

  if (typeof action !== "string" || !(ACTIONS as readonly string[]).includes(action)) {
    return NextResponse.json({ error: "invalid action" }, { status: 400 });
  }

  const flag = action === "shutdown" ? "/s" : "/r";
  const out = await run(`"${SHUTDOWN_EXE}" ${flag} /t 60`, 10000);

  if (out === null) {
    return NextResponse.json({ error: "failed to schedule power action" }, { status: 500 });
  }

  return NextResponse.json({ scheduled: true, cancelable: 60 });
}
