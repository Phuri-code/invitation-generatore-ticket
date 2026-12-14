import { requireAdmin } from "@/lib/auth";
import { getPlatformOverview } from "@/lib/db";
import { databaseSize, uploadsSize } from "@/lib/storage";
import { AdminConsole } from "@/components/admin/AdminConsole";

export const metadata = { title: "Admin console" };

export default async function AdminPage() {
  const user = await requireAdmin("/admin");
  const overview = await getPlatformOverview();
  const [uploads, database] = await Promise.all([uploadsSize(), databaseSize()]);

  return (
    <AdminConsole
      currentUserId={user.id}
      users={overview.users}
      invitations={overview.invitations}
      rsvpCount={overview.rsvpCount}
      guestCount={overview.guestCount}
      storage={{ uploads, database }}
    />
  );
}
