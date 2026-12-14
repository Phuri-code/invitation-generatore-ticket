import type { MetadataRoute } from "next";
import { listInvitations } from "@/lib/db";
import { TEMPLATES } from "@/lib/templates";

const BASE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

// Generated per request so newly published invitations appear immediately and
// the build does not depend on database connectivity.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const invitations = await listInvitations();
  const published = invitations.filter((invitation) => invitation.status === "published");

  return [
    { url: BASE, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/templates`, changeFrequency: "monthly", priority: 0.9 },
    ...TEMPLATES.map((template) => ({
      url: `${BASE}/templates/${template.id}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...published.map((invitation) => ({
      url: `${BASE}/invitation/${invitation.slug}`,
      lastModified: new Date(invitation.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: `${BASE}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${BASE}/terms`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
