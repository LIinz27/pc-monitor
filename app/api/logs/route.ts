import { NextRequest, NextResponse } from "next/server";
import { SERVICE_WHITELIST, run, ServiceName } from "@/lib/server/monitor";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const name = req.nextUrl.searchParams.get("service");
  const linesParam = req.nextUrl.searchParams.get("lines") ?? "100";

  if (!name || !(SERVICE_WHITELIST as readonly string[]).includes(name)) {
    return NextResponse.json({ error: "unknown service" }, { status: 400 });
  }
  const lines = Math.min(Math.max(parseInt(linesParam, 10) || 100, 1), 500);

  const serviceName = name as ServiceName;

  // Docker-managed services: read container logs instead of journald.
  if (serviceName === "obsidian-livesync") {
    const out = await run(`docker logs --tail ${lines} ${serviceName} 2>&1`, 10000);
    return new NextResponse(out ?? "failed to read logs", {
      status: 200,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  // ssh is a SYSTEM service (not user-level); try --user first, fall back to system journal.
  const userLogs = await run(
    `journalctl --user -u ${serviceName}.service -n ${lines} --no-pager -o cat`,
    10000
  );
  const out =
    userLogs && userLogs.length > 0
      ? userLogs
      : await run(
          `journalctl -u ${serviceName}.service -n ${lines} --no-pager -o cat`,
          10000
        );

  return new NextResponse(out ?? "failed to read logs", {
    status: 200,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
