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
    const hosted = isHosted();
    const hint = hosted
      ? "Supabase is configured but not ready. Run supabase/hosted.sql in the Supabase SQL editor and verify SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY."
      : process.env.VERCEL
        ? "This Vercel deployment has no persistent disk. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables, then redeploy."
        : "The local data or upload directory is not writable.";
    return NextResponse.json(
      {
        ok: false,
        mode: hosted ? "supabase" : "local",
        hostedConfigured: hosted,
        hint,
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
