import { NextResponse } from "next/server";
import { getCurrentUser, isOwnerOrAdmin } from "@/lib/auth";
import {
  deleteInvitation,
  getInvitation,
  isSlugTaken,
  listInvitations,
  updateInvitation,
} from "@/lib/db";
import { invitationMediaUrls, pruneOrphanUploads } from "@/lib/uploads";
import { invitationPatchSchema } from "@/lib/validations";
import { jsonError, readJson, validationError, isSameOrigin } from "@/lib/api";
import { isValidSlug } from "@/lib/utils";

import type { InvitationPatch } from "@/lib/db";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: RouteContext) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in.", 401);
  const { id } = await params;
  const invitation = await getInvitation(id);
  if (!invitation) return jsonError("Invitation not found.", 404);
  if (!isOwnerOrAdmin(user, invitation.userId)) return jsonError("Not allowed.", 403);
  return NextResponse.json({ invitation });
}

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!isSameOrigin(request)) return jsonError("Invalid request origin", 403);
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in.", 401);
  const { id } = await params;

  const existing = await getInvitation(id);
  if (!existing) return jsonError("Invitation not found.", 404);
  if (!isOwnerOrAdmin(user, existing.userId)) return jsonError("Not allowed.", 403);

  const body = await readJson(request);
  const parsed = invitationPatchSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);

  const patch: InvitationPatch = { ...parsed.data };
  if (patch.slug !== undefined) {
    const slug = patch.slug.trim().toLowerCase();
    if (!isValidSlug(slug)) return jsonError("That invitation link is not valid.", 422);
    if (await isSlugTaken(slug, id)) return jsonError("That invitation link is already in use.", 409);
    patch.slug = slug;
  }

  if (patch.status) {
    patch.publishedAt = patch.status === "published" ? existing.publishedAt ?? new Date().toISOString() : null;
  }

  const invitation = await updateInvitation(id, patch);
  return NextResponse.json({ invitation });
}

export async function DELETE(request: Request, { params }: RouteContext) {
  if (!isSameOrigin(request)) return jsonError("Invalid request origin", 403);
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in.", 401);
  const { id } = await params;

  const existing = await getInvitation(id);
  if (!existing) return jsonError("Invitation not found.", 404);
  if (!isOwnerOrAdmin(user, existing.userId)) return jsonError("Not allowed.", 403);

  await deleteInvitation(id);
  const remaining = await listInvitations();
  await pruneOrphanUploads(
    invitationMediaUrls(existing),
    remaining,
    existing.userId,
    true,
  );
  return NextResponse.json({ ok: true });
}
