import { NextRequest, NextResponse } from "next/server";
import { SERVICE_WHITELIST, getServiceStatus, run, ServiceName } from "@/lib/server/monitor";

export const dynamic = "force-dynamic";

const ACTIONS = ["start", "stop", "restart"] as const;
type Action = (typeof ACTIONS)[number];

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON body" }, { status: 400 });
  }
  const { name, action } = (body ?? {}) as { name?: unknown; action?: unknown };

  if (typeof name !== "string" || !(SERVICE_WHITELIST as readonly string[]).includes(name)) {
    return NextResponse.json({ error: "unknown service" }, { status: 400 });
  }
  if (typeof action !== "string" || !(ACTIONS as readonly string[]).includes(action)) {
    return NextResponse.json({ error: "invalid action" }, { status: 400 });
  }

  const serviceName = name as ServiceName;
  const act = action as Action;

  // Docker-managed services don't have systemd units — map actions to docker.
  const DOCKER_SERVICES = new Set<ServiceName>(["obsidian-livesync"]);
  const out = DOCKER_SERVICES.has(serviceName)
    ? await run(`docker ${act} ${serviceName}`, 10000)
    : await run(`systemctl --user ${act} ${serviceName}.service`, 10000);
  // Give systemd a moment to settle, then read back status.
  await new Promise((r) => setTimeout(r, 500));
  const status = await getServiceStatus(serviceName);

  return NextResponse.json({
    name: serviceName,
    action: act,
    output: out,
    status,
  });
}
