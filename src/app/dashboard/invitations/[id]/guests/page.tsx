import { notFound } from "next/navigation";
import { requireUser, isOwnerOrAdmin } from "@/lib/auth";
import { getInvitation, listGuests, listRsvps } from "@/lib/db";
import { GuestManager } from "@/components/dashboard/GuestManager";

export const metadata = { title: "Guest management" };

export default async function GuestsPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser("/dashboard");
  const { id } = await params;
  const invitation = await getInvitation(id);
  if (!invitation) notFound();
  if (!isOwnerOrAdmin(user, invitation.userId)) notFound();

  const [guests, rsvps] = await Promise.all([listGuests(id), listRsvps(id)]);

  return <GuestManager invitation={invitation} guests={guests} rsvps={rsvps} />;
}
