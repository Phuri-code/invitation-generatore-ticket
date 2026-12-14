import { NextResponse } from "next/server";
import { addRsvp, getGuestById, getInvitation } from "@/lib/db";
import { rsvpSchemaInput } from "@/lib/validations";
import { jsonError, readJson, validationError, isSameOrigin } from "@/lib/api";
import { rateLimit, requestIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Invalid request origin", 403);

  const limit = rateLimit(`rsvp:${requestIp(request)}`, { limit: 6, windowMs: 10 * 60_000 });
  if (!limit.allowed) {
    return jsonError("Too many responses from this device. Please try again later.", 429);
  }

  const body = await readJson(request);
  const parsed = rsvpSchemaInput.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);

  const invitation = await getInvitation(parsed.data.invitationId);
  if (!invitation) return jsonError("This invitation could not be found.", 404);
  if (invitation.status !== "published") return jsonError("This invitation is not yet published.", 404);
  if (!invitation.rsvp.enabled) return jsonError("RSVP is closed for this invitation.", 403);

  let guestId: string | null = null;
  if (parsed.data.guestId) {
    const guest = await getGuestById(parsed.data.guestId);
    if (guest && guest.invitationId === invitation.id) guestId = guest.id;
  }

  const maximum = invitation.rsvp.allowPlusOnes ? invitation.rsvp.maxAttendees : 1;
  const attendeeCount =
    parsed.data.attendanceStatus === "attending"
      ? Math.max(1, Math.min(parsed.data.attendeeCount || 1, maximum))
      : 0;

  const rsvp = await addRsvp({
    invitationId: invitation.id,
    guestId,
    guestName: parsed.data.guestName,
    phone: parsed.data.phone,
    attendanceStatus: parsed.data.attendanceStatus,
    attendeeCount,
    message: parsed.data.message,
  });

  return NextResponse.json({ rsvp }, { status: 201 });
}
