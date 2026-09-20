import { NextResponse } from "next/server";
import { collectStatus } from "@/lib/server/monitor";
import { ensureHistoryRecorder } from "@/lib/server/history";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    ensureHistoryRecorder();
    const status = await collectStatus();
    return NextResponse.json(status);
  } catch (err) {
    console.error("status error", err);
    return NextResponse.json({ error: "failed to collect status" }, { status: 500 });
  }
}
