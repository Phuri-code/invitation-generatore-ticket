import { promises as fs } from "node:fs";
import path from "node:path";
import { hashPassword } from "@/lib/password";
import { createDemoInvitation } from "@/lib/demo";
import { hostedMutate, hostedReadState, isHosted } from "@/lib/hosted";
import type {
  Database,
  Guest,
  Invitation,
  PublicUser,
  RsvpResponse,
  User,
} from "@/types/invitation";

/**
 * Local-first persistence.
 *
 * The whole app runs against `data/db.json` out of the box, so the platform is
 * usable with zero external credentials. Every query goes through this module,
 * which keeps a Supabase adapter (see `supabase/`) easy to drop in later.
 * Writes are serialized through a promise queue and use atomic rename.
 */

const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

let writeQueue: Promise<unknown> = Promise.resolve();

async function ensureDatabase(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DB_FILE);
  } catch {
    const now = new Date().toISOString();
    const demoUser: User = {
      id: "usr_demo",
      email: "demo@khmervows.com",
      fullName: "Sok Dara",
      passwordHash: await hashPassword("Demo1234!"),
      role: "user",
      createdAt: now,
    };
    const adminUser: User = {
      id: "usr_admin",
      email: "admin@khmervows.com",
      fullName: "Khmer Vows Admin",
      passwordHash: await hashPassword("Admin1234!"),
      role: "admin",
      createdAt: now,
    };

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

    const database: Database = {
      users: [demoUser, adminUser],
      invitations: [demoInvitation],
      guests,
      rsvps,
    };
    await writeAtomic(database);
  }
}

async function writeAtomic(database: Database): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const temporaryFile = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(temporaryFile, JSON.stringify(database, null, 2), "utf8");
  await fs.rename(temporaryFile, DB_FILE);
}

let initialised: Promise<void> | null = null;
function initialise(): Promise<void> {
  if (!initialised) initialised = ensureDatabase();
  return initialised;
}

export async function readDatabase(): Promise<Database> {
  // Hosted mode (Vercel + Supabase): state lives in the `app_state` table.
  if (isHosted()) return (await hostedReadState()).data;

  await initialise();
  const raw = await fs.readFile(DB_FILE, "utf8");
  return JSON.parse(raw) as Database;
}

/** Serialize a read-modify-write transaction. */
export function mutateDatabase<T>(mutator: (database: Database) => T | Promise<T>): Promise<T> {
  // Hosted mode: optimistic concurrency handles writes from any serverless instance.
  if (isHosted()) return hostedMutate(mutator);

  const next = writeQueue.then(async () => {
    await initialise();
    const database = await readDatabase();
    const result = await mutator(database);
    await writeAtomic(database);
    return result;
  });
  writeQueue = next.catch(() => undefined);
  return next;
}

function clone<T>(value: T): T {
  return structuredClone(value);
}

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------

export async function findUserByEmail(email: string): Promise<User | null> {
  const database = await readDatabase();
  return clone(database.users.find((user) => user.email.toLowerCase() === email.toLowerCase()) ?? null);
}

export async function findUserById(id: string): Promise<PublicUser | null> {
  const database = await readDatabase();
  const user = database.users.find((item) => item.id === id);
  if (!user) return null;
  const { passwordHash: _passwordHash, ...publicUser } = user;
  return publicUser;
}

export async function createUser(input: {
  email: string;
  fullName: string;
  passwordHash: string;
  role?: "user" | "admin";
}): Promise<PublicUser> {
  const adminEmail = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const bootstrapAdmin =
    isHosted() && Boolean(adminEmail) && input.email.trim().toLowerCase() === adminEmail;

  return mutateDatabase((database) => {
    const user: User = {
      id: `usr_${crypto.randomUUID().slice(0, 12)}`,
      email: input.email.toLowerCase(),
      fullName: input.fullName,
      passwordHash: input.passwordHash,
      role: input.role ?? (bootstrapAdmin ? "admin" : "user"),
      createdAt: new Date().toISOString(),
    };
    database.users.push(user);
    const { passwordHash: _passwordHash, ...publicUser } = user;
    return { ...publicUser };
  });
}

export async function updateUser(
  id: string,
  patch: Partial<Pick<User, "email" | "fullName" | "passwordHash" | "role">>,
): Promise<PublicUser | null> {
  return mutateDatabase((database) => {
    const user = database.users.find((item) => item.id === id);
    if (!user) return null;
    Object.assign(user, patch);
    const { passwordHash: _passwordHash, ...publicUser } = user;
    return { ...publicUser };
  });
}

export async function deleteUser(id: string): Promise<boolean> {
  return mutateDatabase((database) => {
    const before = database.users.length;
    database.users = database.users.filter((user) => user.id !== id);
    const removedInvitations = database.invitations.filter((invitation) => invitation.userId === id);
    const removedIds = new Set(removedInvitations.map((invitation) => invitation.id));
    database.invitations = database.invitations.filter((invitation) => invitation.userId !== id);
    database.guests = database.guests.filter((guest) => !removedIds.has(guest.invitationId));
    database.rsvps = database.rsvps.filter((rsvp) => !removedIds.has(rsvp.invitationId));
    return database.users.length < before;
  });
}

export async function getUserWithPassword(id: string): Promise<User | null> {
  const database = await readDatabase();
  return clone(database.users.find((user) => user.id === id) ?? null);
}

// ---------------------------------------------------------------------------
// Invitations
// ---------------------------------------------------------------------------

export async function listInvitations(userId?: string): Promise<Invitation[]> {
  const database = await readDatabase();
  const invitations = userId
    ? database.invitations.filter((invitation) => invitation.userId === userId)
    : database.invitations;
  return clone([...invitations].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
}

export async function getInvitation(id: string): Promise<Invitation | null> {
  const database = await readDatabase();
  return clone(database.invitations.find((invitation) => invitation.id === id) ?? null);
}

export async function getInvitationBySlug(slug: string): Promise<Invitation | null> {
  const database = await readDatabase();
  return clone(
    database.invitations.find((invitation) => invitation.slug === slug.toLowerCase()) ?? null,
  );
}

export async function isSlugTaken(slug: string, exceptId?: string): Promise<boolean> {
  const database = await readDatabase();
  return database.invitations.some(
    (invitation) => invitation.slug === slug.toLowerCase() && invitation.id !== exceptId,
  );
}

export async function createInvitation(invitation: Invitation): Promise<Invitation> {
  return mutateDatabase((database) => {
    database.invitations.push(invitation);
    return clone(invitation);
  });
}

export type InvitationPatch = Partial<Omit<Invitation, "id" | "userId" | "createdAt">>;

function mergeDeep<T>(target: T, patch: unknown): T {
  if (patch === undefined) return target;
  if (
    typeof target !== "object" ||
    target === null ||
    Array.isArray(target) ||
    typeof patch !== "object" ||
    patch === null ||
    Array.isArray(patch)
  ) {
    return patch as T;
  }
  const result: Record<string, unknown> = { ...(target as Record<string, unknown>) };
  for (const [key, value] of Object.entries(patch as Record<string, unknown>)) {
    if (value === undefined) continue;
    const current = result[key];
    result[key] =
      typeof value === "object" && value !== null && !Array.isArray(value)
        ? mergeDeep(current, value)
        : value;
  }
  return result as T;
}

export async function updateInvitation(
  id: string,
  patch: InvitationPatch,
): Promise<Invitation | null> {
  return mutateDatabase((database) => {
    const invitation = database.invitations.find((item) => item.id === id);
    if (!invitation) return null;
    const merged = mergeDeep(invitation, patch);
    merged.id = invitation.id;
    merged.userId = invitation.userId;
    merged.createdAt = invitation.createdAt;
    merged.updatedAt = new Date().toISOString();
    Object.assign(invitation, merged);
    return clone(invitation);
  });
}

export async function deleteInvitation(id: string): Promise<boolean> {
  return mutateDatabase((database) => {
    const exists = database.invitations.some((invitation) => invitation.id === id);
    database.invitations = database.invitations.filter((invitation) => invitation.id !== id);
    database.guests = database.guests.filter((guest) => guest.invitationId !== id);
    database.rsvps = database.rsvps.filter((rsvp) => rsvp.invitationId !== id);
    return exists;
  });
}

export async function duplicateInvitation(id: string, userId: string): Promise<Invitation | null> {
  return mutateDatabase((database) => {
    const source = database.invitations.find((invitation) => invitation.id === id);
    if (!source) return null;
    const now = new Date().toISOString();
    const copy: Invitation = {
      ...clone(source),
      id: `inv_${crypto.randomUUID().slice(0, 12)}`,
      userId,
      title: `${source.title} (copy)`,
      slug: `${source.slug || "wedding"}-${Math.random().toString(36).slice(2, 6)}`,
      status: "draft",
      visits: 0,
      createdAt: now,
      updatedAt: now,
      publishedAt: null,
    };
    database.invitations.push(copy);
    return clone(copy);
  });
}

export async function incrementVisits(id: string): Promise<number> {
  return mutateDatabase((database) => {
    const invitation = database.invitations.find((item) => item.id === id);
    if (!invitation) return 0;
    invitation.visits += 1;
    return invitation.visits;
  });
}

// ---------------------------------------------------------------------------
// Guests & RSVPs
// ---------------------------------------------------------------------------

export async function listGuests(invitationId: string): Promise<Guest[]> {
  const database = await readDatabase();
  return clone(
    database.guests
      .filter((guest) => guest.invitationId === invitationId)
      .sort((a, b) => a.name.localeCompare(b.name)),
  );
}

export async function getGuestById(id: string): Promise<Guest | null> {
  const database = await readDatabase();
  return clone(database.guests.find((guest) => guest.id === id) ?? null);
}

export async function addGuest(
  input: Omit<Guest, "id" | "createdAt">,
): Promise<Guest> {
  return mutateDatabase((database) => {
    const guest: Guest = {
      ...input,
      id: `guest_${crypto.randomUUID().slice(0, 12)}`,
      createdAt: new Date().toISOString(),
    };
    database.guests.push(guest);
    return clone(guest);
  });
}

export async function addGuests(
  guests: Omit<Guest, "id" | "createdAt">[],
): Promise<Guest[]> {
  return mutateDatabase((database) => {
    const created = guests.map((input) => ({
      ...input,
      id: `guest_${crypto.randomUUID().slice(0, 12)}`,
      createdAt: new Date().toISOString(),
    }));
    database.guests.push(...created);
    return clone(created);
  });
}

export async function updateGuest(
  id: string,
  patch: Partial<Omit<Guest, "id" | "invitationId" | "createdAt">>,
): Promise<Guest | null> {
  return mutateDatabase((database) => {
    const guest = database.guests.find((item) => item.id === id);
    if (!guest) return null;
    Object.assign(guest, patch);
    return clone(guest);
  });
}

export async function deleteGuest(id: string): Promise<boolean> {
  return mutateDatabase((database) => {
    const before = database.guests.length;
    database.guests = database.guests.filter((guest) => guest.id !== id);
    return database.guests.length < before;
  });
}

export async function listRsvps(invitationId: string): Promise<RsvpResponse[]> {
  const database = await readDatabase();
  return clone(
    database.rsvps
      .filter((rsvp) => rsvp.invitationId === invitationId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  );
}

export async function listAllRsvps(): Promise<RsvpResponse[]> {
  const database = await readDatabase();
  return clone([...database.rsvps].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
}

export async function addRsvp(
  input: Omit<RsvpResponse, "id" | "createdAt">,
): Promise<RsvpResponse> {
  return mutateDatabase((database) => {
    const rsvp: RsvpResponse = {
      ...input,
      id: `rsvp_${crypto.randomUUID().slice(0, 12)}`,
      createdAt: new Date().toISOString(),
    };
    database.rsvps.push(rsvp);

    const invitation = database.invitations.find((item) => item.id === input.invitationId);
    if (invitation) invitation.updatedAt = new Date().toISOString();

    if (input.guestId) {
      const guest = database.guests.find((item) => item.id === input.guestId);
      if (guest) guest.invitationStatus = "opened";
    }
    return clone(rsvp);
  });
}

// ---------------------------------------------------------------------------
// Admin overview
// ---------------------------------------------------------------------------

export async function getPlatformOverview(): Promise<{
  users: PublicUser[];
  invitations: Invitation[];
  rsvpCount: number;
  guestCount: number;
}> {
  const database = await readDatabase();
  return {
    users: database.users.map(({ passwordHash: _passwordHash, ...user }) => user),
    invitations: clone(database.invitations),
    rsvpCount: database.rsvps.length,
    guestCount: database.guests.length,
  };
}
