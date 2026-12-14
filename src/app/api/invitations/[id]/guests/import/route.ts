import { NextResponse } from "next/server";
import { getCurrentUser, isOwnerOrAdmin } from "@/lib/auth";
import { addGuests, getInvitation, listGuests } from "@/lib/db";
import { csvToGuests } from "@/lib/csv";
import { jsonError, readJson, isSameOrigin } from "@/lib/api";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: RouteContext) {
  if (!isSameOrigin(request)) return jsonError("Invalid request origin", 403);
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in.", 401);

  const { id } = await params;
  const invitation = await getInvitation(id);
  if (!invitation) return jsonError("Invitation not found.", 404);
  if (!isOwnerOrAdmin(user, invitation.userId)) return jsonError("Not allowed.", 403);

  const body = await readJson<{ csv?: string }>(request);
  if (!body?.csv || typeof body.csv !== "string") return jsonError("Paste or upload a CSV file.", 400);
  if (body.csv.length > 1_000_000) return jsonError("This CSV file is too large.", 413);

  const { guests, skipped } = csvToGuests(body.csv);
  if (guests.length === 0) return jsonError("No guest names were found in this file.", 422);

  const existing = await listGuests(id);
  const room = Math.max(0, 2000 - existing.length);
  const toAdd = guests.slice(0, room);

  const created = await addGuests(
    toAdd.map((guest) => ({
      invitationId: id,
      name: guest.name,
      phone: guest.phone,
      email: guest.email,
      note: guest.note,
      invitationStatus: "pending" as const,
    })),
  );

  return NextResponse.json({
    imported: created.length,
    skipped,
    overflow: guests.length - toAdd.length,
  });
}
