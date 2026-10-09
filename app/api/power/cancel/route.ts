import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST() {
  // systemctl poweroff/reboot is immediate — nothing to cancel.
  return NextResponse.json({ cancelled: false, message: "power actions on this host are immediate; nothing to cancel" });
}
