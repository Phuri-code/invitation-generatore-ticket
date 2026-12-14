import { NextResponse } from "next/server";
import { getCurrentUser, isOwnerOrAdmin } from "@/lib/auth";
import { getGuestById, getInvitation, updateGuest } from "@/lib/db";
import { guestPatchSchema } from "@/lib/validations";
import { jsonError, readJson, validationError, isSameOrigin } from "@/lib/api";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function authoriseGuest(id: string) {
  const user = await getCurrentUser();
  if (!user) return { error: jsonError("Please sign in.", 401) };
  const guest = await getGuestById(id);
  if (!guest) return { error: jsonError("Guest not found.", 404) };
  const invitation = await getInvitation(guest.invitationId);
  if (!invitation) return { error: jsonError("Invitation not found.", 404) };
  if (!isOwnerOrAdmin(user, invitation.userId)) return { error: jsonError("Not allowed.", 403) };
  return { user, guest };
}

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!isSameOrigin(request)) return jsonError("Invalid request origin", 403);
  const { id } = await params;
  const access = await authoriseGuest(id);
  if (access.error) return access.error;

  const body = await readJson(request);
  const parsed = guestPatchSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);

  const guest = await updateGuest(id, parsed.data);
  return NextResponse.json({ guest });
}

export async function DELETE(request: Request, { params }: RouteContext) {
  if (!isSameOrigin(request)) return jsonError("Invalid request origin", 403);
  const { id } = await params;
  const access = await authoriseGuest(id);
  if (access.error) return access.error;

  const { deleteGuest } = await import("@/lib/db");
  await deleteGuest(id);
  return NextResponse.json({ ok: true });
}
