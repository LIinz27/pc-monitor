import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const ACTIONS = ["shutdown", "restart"] as const;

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

  // Fitur power dinonaktifkan di VM (tidak ada sudo NOPASSWD) — sesuai keputusan user.
  return NextResponse.json(
    { error: "fitur power dinonaktifkan di VM" },
    { status: 403 },
  );
}
