import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { listInvitations } from "@/lib/db";
import { isHosted } from "@/lib/hosted";
import {
  completeDirectUpload,
  createDirectUploadTicket,
  deleteUpload,
  invitationMediaUrls,
  saveUpload,
  UploadError,
  type UploadKind,
} from "@/lib/uploads";
import { jsonError, isSameOrigin, readJson } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

const KINDS: UploadKind[] = ["image", "audio", "payment"];

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Invalid request origin", 403);
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in to upload files.", 401);

  const limit = rateLimit(`upload:${user.id}`, { limit: 60, windowMs: 10 * 60_000 });
  if (!limit.allowed) return jsonError("Too many uploads. Please wait a moment.", 429);

  const contentType = request.headers.get("content-type") ?? "";

  // Hosted mode uses a two-step direct upload (browser -> Supabase Storage) so
  // large photos/music do not hit the serverless request body limit.
  if (contentType.includes("application/json")) {
    const body = await readJson<{
      action?: string;
      kind?: string;
      name?: string;
      type?: string;
      size?: number;
      path?: string;
    }>(request);
    if (!body?.action) return jsonError("Invalid request.", 400);

    try {
      if (body.action === "sign") {
        if (!isHosted()) return NextResponse.json({ direct: false });
        const kind = String(body.kind ?? "image") as UploadKind;
        if (!KINDS.includes(kind)) return jsonError("Unknown upload type.", 400);
        const ticket = await createDirectUploadTicket(
          {
            name: String(body.name ?? ""),
            type: String(body.type ?? ""),
            size: Number(body.size ?? 0),
            kind,
          },
          user.id,
        );
        return NextResponse.json({ ticket });
      }

      if (body.action === "complete") {
        if (!isHosted()) return jsonError("Direct uploads are not enabled.", 400);
        const kind = String(body.kind ?? "image") as UploadKind;
        if (!KINDS.includes(kind)) return jsonError("Unknown upload type.", 400);
        const upload = await completeDirectUpload(
          {
            path: String(body.path ?? ""),
            name: String(body.name ?? ""),
            kind,
          },
          user.id,
        );
        return NextResponse.json({ upload }, { status: 201 });
      }

      return jsonError("Unknown upload action.", 400);
    } catch (error) {
      if (error instanceof UploadError) return jsonError(error.message, error.status);
      console.error("Direct upload failed", error);
      return jsonError("The upload failed. Please try again.", 500);
    }
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const kindValue = String(formData.get("kind") ?? "image");
    if (typeof file === "string" || !file) return jsonError("No file received.", 400);
    if (!KINDS.includes(kindValue as UploadKind)) return jsonError("Unknown upload type.", 400);

    const stored = await saveUpload(file, user.id, kindValue as UploadKind);
    return NextResponse.json({ upload: stored }, { status: 201 });
  } catch (error) {
    if (error instanceof UploadError) return jsonError(error.message, error.status);
    console.error("Upload failed", error);
    return jsonError("The upload failed. Please try again.", 500);
  }
}

export async function DELETE(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Invalid request origin", 403);
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in.", 401);

  let body: { url?: string } | null = null;
  try {
    body = (await request.json()) as { url?: string };
  } catch {
    return jsonError("Invalid request.", 400);
  }
  if (!body?.url) return jsonError("No file specified.", 400);
  const targetUrl = body.url;

  // Never remove a file that is still referenced by an invitation — photos can
  // be shared between a cover, the gallery and duplicated invitations.
  const invitations = await listInvitations();
  const stillUsed = invitations.some((invitation) => invitationMediaUrls(invitation).includes(targetUrl));
  if (stillUsed) {
    return NextResponse.json({ ok: false, reason: "still-referenced" });
  }

  const removed = await deleteUpload(targetUrl, user.id, user.role === "admin");
  return NextResponse.json({ ok: removed });
}
