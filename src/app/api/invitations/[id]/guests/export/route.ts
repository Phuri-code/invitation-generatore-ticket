import { getCurrentUser, isOwnerOrAdmin } from "@/lib/auth";
import { getInvitation, listGuests, listRsvps } from "@/lib/db";
import { guestsToCsv } from "@/lib/csv";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return new Response("Please sign in.", { status: 401 });

  const { id } = await params;
  const invitation = await getInvitation(id);
  if (!invitation) return new Response("Invitation not found.", { status: 404 });
  if (!isOwnerOrAdmin(user, invitation.userId)) return new Response("Not allowed.", { status: 403 });

  const [guests, rsvps] = await Promise.all([listGuests(id), listRsvps(id)]);
  const rsvpByGuest = new Map(rsvps.map((rsvp) => [rsvp.guestId, rsvp]));

  const csv = guestsToCsv(
    guests.map((guest) => {
      const rsvp = rsvpByGuest.get(guest.id);
      return {
        name: guest.name,
        phone: guest.phone,
        email: guest.email,
        invitationStatus: guest.invitationStatus,
        rsvp: rsvp?.attendanceStatus ?? "pending",
        attendees: rsvp?.attendeeCount ?? 0,
      };
    }),
  );

  const safeSlug = invitation.slug.replace(/[^a-z0-9-]/g, "") || "guests";
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${safeSlug}-guests.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
