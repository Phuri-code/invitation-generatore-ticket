import { hashPassword } from "@/lib/password";
import { createDemoInvitation } from "@/lib/demo";
import type { Database, Guest, RsvpResponse, User } from "@/types/invitation";

/**
 * Builds the initial demo database. Shared by the local JSON store and the
 * hosted Supabase state so both behave identically on first launch.
 */
export async function createSeedDatabase(options: { includeAdmin: boolean }): Promise<Database> {
  const now = new Date().toISOString();

  const demoUser: User = {
    id: "usr_demo",
    email: "demo@khmervows.com",
    fullName: "Sok Dara",
    passwordHash: await hashPassword("Demo1234!"),
    role: "user",
    createdAt: now,
  };

  const users: User[] = [demoUser];

  // The standalone admin login is only seeded locally for development. Hosted
  // deployments promote the account matching ADMIN_EMAIL on registration.
  if (options.includeAdmin) {
    users.push({
      id: "usr_admin",
      email: "admin@khmervows.com",
      fullName: "Khmer Vows Admin",
      passwordHash: await hashPassword("Admin1234!"),
      role: "admin",
      createdAt: now,
    });
  }

  const demoInvitation = createDemoInvitation(demoUser.id);
  const guestNames = [
    "Chanthou Meas",
    "Vibol Sok",
    "Sophea Heng",
    "Dara Kim",
    "Bopha Lim",
    "Rithy Chea",
    "Sreymom Chan",
    "Kosal Nou",
    "Pisey Mao",
    "Thida Eng",
    "Visal Tep",
    "Malis Keo",
  ];

  const guests: Guest[] = guestNames.map((name, index) => ({
    id: `guest_demo_${index + 1}`,
    invitationId: demoInvitation.id,
    name,
    phone: `+855 12 ${String(340000 + index * 137).slice(0, 6)}`,
    email: "",
    invitationStatus: index % 3 === 0 ? "opened" : index % 3 === 1 ? "sent" : "pending",
    note: "",
    createdAt: now,
  }));

  const rsvps: RsvpResponse[] = [
    {
      id: "rsvp_demo_1",
      invitationId: demoInvitation.id,
      guestId: guests[0].id,
      guestName: guests[0].name,
      phone: guests[0].phone,
      attendanceStatus: "attending",
      attendeeCount: 2,
      message: "អបអរសាទរ! យើងខ្ញុំនឹងមកចូលរួមពិតប្រាកដ។",
      createdAt: now,
    },
    {
      id: "rsvp_demo_2",
      invitationId: demoInvitation.id,
      guestId: guests[1].id,
      guestName: guests[1].name,
      phone: guests[1].phone,
      attendanceStatus: "attending",
      attendeeCount: 1,
      message: "So happy for you both.",
      createdAt: now,
    },
    {
      id: "rsvp_demo_3",
      invitationId: demoInvitation.id,
      guestId: guests[2].id,
      guestName: guests[2].name,
      phone: guests[2].phone,
      attendanceStatus: "not_attending",
      attendeeCount: 0,
      message: "We will be travelling, but sending all our love.",
      createdAt: now,
    },
    {
      id: "rsvp_demo_4",
      invitationId: demoInvitation.id,
      guestId: null,
      guestName: "Sokunthea Rin",
      phone: "+855 92 555 121",
      attendanceStatus: "attending",
      attendeeCount: 3,
      message: "Can't wait to celebrate with you!",
      createdAt: now,
    },
  ];

  return {
    users,
    invitations: [demoInvitation],
    guests,
    rsvps,
  };
}
