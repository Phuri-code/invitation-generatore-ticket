import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  deleteUser,
  getUserWithPassword,
  listInvitations,
  updateUser,
} from "@/lib/db";
import { invitationMediaUrls, pruneOrphanUploads } from "@/lib/uploads";
import { jsonError, isSameOrigin, readJson } from "@/lib/api";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function requireApiAdmin() {
  const user = await getCurrentUser();
  if (!user) return { error: jsonError("Please sign in.", 401) };
  if (user.role !== "admin") return { error: jsonError("Administrator access required.", 403) };
  return { user };
}

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!isSameOrigin(request)) return jsonError("Invalid request origin", 403);
  const access = await requireApiAdmin();
  if (access.error) return access.error;

  const { id } = await params;
  const body = await readJson<{ role?: string }>(request);
  if (body?.role !== "admin" && body?.role !== "user") {
    return jsonError("Choose either the user or admin role.", 422);
  }
  if (id === access.user.id) {
    return jsonError("You cannot change your own role.", 422);
  }

  const target = await getUserWithPassword(id);
  if (!target) return jsonError("User not found.", 404);

  const updated = await updateUser(id, { role: body.role });
  return NextResponse.json({ user: updated });
}

export async function DELETE(request: Request, { params }: RouteContext) {
  if (!isSameOrigin(request)) return jsonError("Invalid request origin", 403);
  const access = await requireApiAdmin();
  if (access.error) return access.error;

  const { id } = await params;
  if (id === access.user.id) return jsonError("You cannot delete your own account here.", 422);

  const target = await getUserWithPassword(id);
  if (!target) return jsonError("User not found.", 404);

  const owned = await listInvitations(id);
  const candidates = owned.flatMap((invitation) => invitationMediaUrls(invitation));

  await deleteUser(id);
  const remaining = await listInvitations();
  await pruneOrphanUploads(candidates, remaining, id, true);
  return NextResponse.json({ ok: true });
}
