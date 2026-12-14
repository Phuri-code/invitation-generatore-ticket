import { NextResponse } from "next/server";
import { getCurrentUser, isOwnerOrAdmin } from "@/lib/auth";
import { getInvitation, isSlugTaken, updateInvitation } from "@/lib/db";
import { publishSchema } from "@/lib/validations";
import { jsonError, readJson, isSameOrigin } from "@/lib/api";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isSameOrigin(request)) return jsonError("Invalid request origin", 403);
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in.", 401);

  const { id } = await params;
  const invitation = await getInvitation(id);
  if (!invitation) return jsonError("Invitation not found.", 404);
  if (!isOwnerOrAdmin(user, invitation.userId)) return jsonError("Not allowed.", 403);

  const body = await readJson(request);
  const parsed = publishSchema.safeParse(body);
  if (!parsed.success) return jsonError("Choose whether to publish or unpublish.", 422);

  if (parsed.data.status === "published") {
    const problems: string[] = [];
    if (!invitation.title.trim()) problems.push("a title");
    if (!invitation.groom.name.trim() || !invitation.bride.name.trim()) problems.push("both names");
    if (!invitation.weddingDate) problems.push("a wedding date");
    if (!invitation.slug) problems.push("an invitation link");
    if (problems.length) {
      return jsonError(`Before publishing, please add ${problems.join(", ")}.`, 422);
    }
    if (await isSlugTaken(invitation.slug, id)) {
      return jsonError("Your invitation link is already in use by another invitation.", 409);
    }
  }

  const updated = await updateInvitation(id, {
    status: parsed.data.status,
    publishedAt:
      parsed.data.status === "published"
        ? invitation.publishedAt ?? new Date().toISOString()
        : null,
  });

  return NextResponse.json({
    invitation: updated,
    url: updated ? `/invitation/${updated.slug}` : null,
  });
}
