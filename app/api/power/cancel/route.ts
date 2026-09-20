import { NextResponse } from "next/server";
import { SHUTDOWN_EXE, run } from "@/lib/server/monitor";

export const dynamic = "force-dynamic";

export async function POST() {
  const out = await run(`"${SHUTDOWN_EXE}" /a`, 8000);
  if (out === null) {
    // /a returns exit code 1 with "Unable to abort the system shutdown"
    // when no shutdown is pending — treat as already-cancelled/no-op success.
    return NextResponse.json({ cancelled: false, message: "no shutdown pending" });
  }
  return NextResponse.json({ cancelled: true });
}
