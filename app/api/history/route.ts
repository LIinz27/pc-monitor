import { NextResponse } from "next/server";
import { ensureHistoryRecorder, readHistory } from "@/lib/server/history";

export const dynamic = "force-dynamic";

export async function GET() {
  ensureHistoryRecorder();
  const samples = readHistory(1440);
  return NextResponse.json({ samples });
}
