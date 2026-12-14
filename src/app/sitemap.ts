import type { MetadataRoute } from "next";
import { listInvitations } from "@/lib/db";
import { TEMPLATES } from "@/lib/templates";

const BASE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const revalidate = 3600;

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
