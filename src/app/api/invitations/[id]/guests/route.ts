import { NextResponse } from "next/server";
import { getCurrentUser, isOwnerOrAdmin } from "@/lib/auth";
import { addGuest, getInvitation, listGuests } from "@/lib/db";
import { guestSchema } from "@/lib/validations";
import { jsonError, readJson, validationError, isSameOrigin } from "@/lib/api";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function authorise(id: string) {
  const user = await getCurrentUser();
  if (!user) return { error: jsonError("Please sign in.", 401) };
  const invitation = await getInvitation(id);
  if (!invitation) return { error: jsonError("Invitation not found.", 404) };
  if (!isOwnerOrAdmin(user, invitation.userId)) return { error: jsonError("Not allowed.", 403) };
  return { user, invitation };
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  const access = await authorise(id);
  if (access.error) return access.error;
  return NextResponse.json({ guests: await listGuests(id) });
}

export async function POST(request: Request, { params }: RouteContext) {
  if (!isSameOrigin(request)) return jsonError("Invalid request origin", 403);
  const { id } = await params;
  const access = await authorise(id);
  if (access.error) return access.error;

  const body = await readJson(request);
  const parsed = guestSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);

  const guests = await listGuests(id);
  if (guests.length >= 2000) return jsonError("This guest list has reached its limit.", 422);

  const guest = await addGuest({
    invitationId: id,
    name: parsed.data.name,
    phone: parsed.data.phone,
    email: parsed.data.email,
    invitationStatus: parsed.data.invitationStatus,
    note: parsed.data.note,
  });

  return NextResponse.json({ guest }, { status: 201 });
}
