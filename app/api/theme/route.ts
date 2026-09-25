import { NextRequest, NextResponse } from "next/server";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

export const dynamic = "force-dynamic";

const THEMES = ["bengal", "sakura-night", "sakura-blossom"] as const;
type Theme = (typeof THEMES)[number];

const FILE = path.join(process.cwd(), "data", "theme.json");

async function readTheme(): Promise<Theme> {
  try {
    const raw = JSON.parse(await readFile(FILE, "utf8"));
    if (typeof raw.theme === "string" && (THEMES as readonly string[]).includes(raw.theme)) {
      return raw.theme;
    }
  } catch {
    /* fallthrough */
  }
  return "bengal";
}

export async function GET() {
  return NextResponse.json({ theme: await readTheme() });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON body" }, { status: 400 });
  }
  const { theme } = (body ?? {}) as { theme?: unknown };
  if (typeof theme !== "string" || !(THEMES as readonly string[]).includes(theme)) {
    return NextResponse.json({ error: "invalid theme" }, { status: 400 });
  }
  const next = theme as Theme;
  await mkdir(path.dirname(FILE), { recursive: true });
  await writeFile(FILE, JSON.stringify({ theme: next, updatedAt: Date.now() }, null, 2));
  return NextResponse.json({ theme: next });
}
