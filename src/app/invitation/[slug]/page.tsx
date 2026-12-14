import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, PenLine } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getInvitationBySlug } from "@/lib/db";
import { InvitationExperience } from "@/components/invitation/InvitationExperience";
import { coverArtwork, templateFor } from "@/lib/invitation-theme";
import { absoluteUrl, zonedTimeToUtc } from "@/lib/utils";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const invitation = await getInvitationBySlug(slug);
  if (!invitation) return { title: "Invitation not found" };

  const name = `${invitation.groom.name} & ${invitation.bride.name}`;
  const title = invitation.seo?.title?.trim() || `${name} — Wedding Invitation`;
  const description =
    invitation.seo?.description?.trim() ||
    invitation.messages.en?.slice(0, 180) ||
    `You are warmly invited to celebrate the wedding of ${name} in Cambodia.`;
  const cover = coverArtwork(invitation);
  const image = absoluteUrl(
    cover.endsWith(".svg") ? "/images/demo/og-default.jpg" : cover,
  );

  return {
    title,
    description,
    alternates: { canonical: `/invitation/${invitation.slug}` },
    robots: invitation.status === "published" ? undefined : { index: false, follow: false },
    openGraph: {
      type: "article",
      title,
      description,
      url: absoluteUrl(`/invitation/${invitation.slug}`),
      siteName: "Khmer Vows",
      images: [{ url: image, width: 1200, height: 630, alt: `${name} wedding invitation` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function PublicInvitationPage({ params }: PageProps) {
  const { slug } = await params;
  const invitation = await getInvitationBySlug(slug);
  if (!invitation) notFound();

  const user = await getCurrentUser();
  const isOwner = Boolean(
    user && (user.id === invitation.userId || user.role === "admin"),
  );
  const isPublished = invitation.status === "published";
  if (!isPublished && !isOwner) notFound();

  const template = templateFor(invitation);
  const startDate = zonedTimeToUtc(invitation.weddingDate, invitation.timezone).toISOString();

  const eventJsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: `${invitation.groom.name} & ${invitation.bride.name} Wedding`,
    startDate,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    image: [absoluteUrl(coverArtwork(invitation))],
    description: invitation.messages.en,
    location: {
      "@type": "Place",
      name: invitation.location.venue || "Cambodia",
      address: invitation.location.address || "Cambodia",
    },
    organizer: {
      "@type": "Person",
      name: `${invitation.groom.name} and ${invitation.bride.name}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd) }}
      />
      <InvitationExperience invitation={invitation} mode="public" />

      {!isPublished && isOwner && (
        <div className="fixed left-3 top-3 z-[80] flex items-center gap-2 rounded-full border border-gold-300/40 bg-[#1e1208]/90 px-3 py-2 text-[10px] font-semibold text-gold-100 shadow-xl backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          Draft preview
          <Link href={`/editor/${invitation.id}`} className="ml-1 inline-flex items-center gap-1 text-gold-300 hover:text-gold-100">
            <PenLine className="h-3 w-3" /> Edit
          </Link>
        </div>
      )}

      {isPublished && isOwner && (
        <Link
          href={`/editor/${invitation.id}`}
          className="fixed left-3 top-3 z-[80] inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/30 px-3 py-2 text-[10px] font-medium text-white/70 opacity-0 backdrop-blur transition hover:opacity-100 focus:opacity-100"
        >
          <ArrowLeft className="h-3 w-3" /> Back to editor
        </Link>
      )}

      <span className="hidden">{template.name}</span>
    </>
  );
}
