import { NextResponse } from "next/server";
import { createUser, findUserByEmail } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { registerSchema } from "@/lib/validations";
import { jsonError, readJson, validationError, isSameOrigin, databaseUnavailableMessage } from "@/lib/api";
import { rateLimit, requestIp } from "@/lib/rate-limit";
import { sessionCookie } from "@/lib/auth";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Invalid request origin", 403);

  const limit = rateLimit(`register:${requestIp(request)}`, { limit: 8, windowMs: 10 * 60_000 });
  if (!limit.allowed) {
    return jsonError("Too many attempts. Please try again shortly.", 429);
  }

  const body = await readJson(request);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);

  try {
    const existing = await findUserByEmail(parsed.data.email);
    if (existing) return jsonError("An account with this email already exists.", 409);

    const user = await createUser({
      email: parsed.data.email,
      fullName: parsed.data.fullName,
      passwordHash: await hashPassword(parsed.data.password),
    });

    const response = NextResponse.json({ user }, { status: 201 });
    response.cookies.set(sessionCookie(user.id));
    return response;
  } catch (error) {
    console.error("Registration database error", error);
    return jsonError(databaseUnavailableMessage(), 503);
  }
}
