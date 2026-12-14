import { NextResponse } from "next/server";
import { getInvitationBySlug, incrementVisits } from "@/lib/db";
import { jsonError, readJson, isSameOrigin } from "@/lib/api";
import { rateLimit, requestIp } from "@/lib/rate-limit";

/** Count unique-ish invitation opens. One count per IP per invitation per 12h. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Invalid request origin", 403);

  const body = await readJson<{ slug?: string }>(request);
  if (!body?.slug) return jsonError("No invitation specified.", 400);

  const invitation = await getInvitationBySlug(body.slug);
  if (!invitation || invitation.status !== "published") return jsonError("Not found.", 404);

  const limit = rateLimit(`visit:${invitation.id}:${requestIp(request)}`, {
    limit: 1,
    windowMs: 12 * 60 * 60_000,
  });
  if (!limit.allowed) {
    return NextResponse.json({ counted: false, visits: invitation.visits });
  }

  const visits = await incrementVisits(invitation.id);
  return NextResponse.json({ counted: true, visits });
}
