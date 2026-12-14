import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, PenLine } from "lucide-react";
import { getCurrentUser, isOwnerOrAdmin } from "@/lib/auth";
import { getInvitation } from "@/lib/db";
import { InvitationExperience } from "@/components/invitation/InvitationExperience";

export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  const { id } = await params;
  if (!user) redirect(`/login?next=${encodeURIComponent(`/preview/${id}`)}`);

  const invitation = await getInvitation(id);
  if (!invitation) notFound();
  if (!isOwnerOrAdmin(user, invitation.userId)) notFound();

  return (
    <>
      <InvitationExperience invitation={invitation} mode="preview" />
      <div className="fixed left-3 top-3 z-[80] flex items-center gap-1.5">
        <Link
          href={`/editor/${invitation.id}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/35 px-3 py-2 text-[10px] font-medium text-white/75 backdrop-blur transition hover:bg-black/55 hover:text-white"
        >
          <ArrowLeft className="h-3 w-3" /> Back to editor
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/20 bg-[#241a10]/70 px-3 py-2 text-[10px] font-medium text-amber-100/80 backdrop-blur">
          <PenLine className="h-3 w-3" /> Live preview
        </span>
      </div>
    </>
  );
}
