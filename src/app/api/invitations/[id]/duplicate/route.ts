import { NextResponse } from "next/server";
import { getCurrentUser, isOwnerOrAdmin } from "@/lib/auth";
import { duplicateInvitation, getInvitation } from "@/lib/db";
import { jsonError, isSameOrigin } from "@/lib/api";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isSameOrigin(request)) return jsonError("Invalid request origin", 403);
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in.", 401);

  const { id } = await params;
  const source = await getInvitation(id);
  if (!source) return jsonError("Invitation not found.", 404);
  if (!isOwnerOrAdmin(user, source.userId)) return jsonError("Not allowed.", 403);

  const copy = await duplicateInvitation(id, user.id);
  if (!copy) return jsonError("Could not duplicate the invitation.", 500);
  return NextResponse.json({ invitation: copy }, { status: 201 });
}
