import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser, isOwnerOrAdmin } from "@/lib/auth";
import { getInvitation } from "@/lib/db";
import { EditorShell } from "@/components/editor/EditorShell";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const invitation = await getInvitation(id);
  return {
    title: invitation ? `Edit · ${invitation.title}` : "Invitation editor",
    robots: { index: false, follow: false },
  };
}

export default async function EditorPage({ params }: PageProps) {
  const { id } = await params;
  const user = await requireUser(`/editor/${id}`);
  const invitation = await getInvitation(id);
  if (!invitation) notFound();
  if (!isOwnerOrAdmin(user, invitation.userId)) notFound();

  return <EditorShell initialInvitation={invitation} />;
}
