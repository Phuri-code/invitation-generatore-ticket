import { NextResponse } from "next/server";
import { constants, promises as fs } from "node:fs";
import { readDatabase } from "@/lib/db";
import { isHosted } from "@/lib/hosted";
import { UPLOAD_ROOT } from "@/lib/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Lightweight health check: database readable, media storage writable. */
export async function GET() {
  try {
    const database = await readDatabase();
    if (!isHosted()) {
      await fs.mkdir(UPLOAD_ROOT, { recursive: true });
      await fs.access(UPLOAD_ROOT, constants.W_OK);
    }
    return NextResponse.json(
      {
        ok: true,
        mode: isHosted() ? "supabase" : "local",
        invitations: database.invitations.length,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Health check failed", error);
    return NextResponse.json(
      { ok: false },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
