import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createInvitation, isSlugTaken, listInvitations } from "@/lib/db";
import { createInvitationDocument } from "@/lib/demo";
import { makeSlug } from "@/lib/utils";
import { createInvitationSchema } from "@/lib/validations";
import { jsonError, readJson, validationError, isSameOrigin } from "@/lib/api";

async function uniqueSlug(base: string): Promise<string> {
  let slug = base || `wedding-${Math.random().toString(36).slice(2, 8)}`;
  let suffix = 2;
  while (await isSlugTaken(slug)) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
  return slug;
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in.", 401);
  const invitations = await listInvitations(user.role === "admin" ? undefined : user.id);
  return NextResponse.json({ invitations });
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Invalid request origin", 403);
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in.", 401);

  const body = await readJson(request);
  const parsed = createInvitationSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);

  const { groom, bride, title, weddingDate, templateId, language } = parsed.data;
  const invitation = createInvitationDocument({
    userId: user.id,
    title,
    groom,
    bride,
    weddingDate,
    templateId,
    language: language ?? "km",
  });

  invitation.slug = await uniqueSlug(makeSlug(groom, bride));
  invitation.groom.name = groom;
  invitation.bride.name = bride;

  const created = await createInvitation(invitation);
  return NextResponse.json({ invitation: created }, { status: 201 });
}
