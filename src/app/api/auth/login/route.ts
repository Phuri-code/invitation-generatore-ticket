import { NextResponse } from "next/server";
import { findUserByEmail } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { loginSchema } from "@/lib/validations";
import { jsonError, readJson, validationError, isSameOrigin, databaseUnavailableMessage } from "@/lib/api";
import { rateLimit, requestIp } from "@/lib/rate-limit";
import { sessionCookie } from "@/lib/auth";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Invalid request origin", 403);

  const limit = rateLimit(`login:${requestIp(request)}`, { limit: 10, windowMs: 10 * 60_000 });
  if (!limit.allowed) return jsonError("Too many sign-in attempts. Please wait a minute.", 429);

  const body = await readJson(request);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);

  let user;
  try {
    user = await findUserByEmail(parsed.data.email);
  } catch (error) {
    console.error("Login database error", error);
    return jsonError(databaseUnavailableMessage(), 503);
  }
  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return jsonError("Email or password is incorrect.", 401);
  }

  const { passwordHash: _passwordHash, ...publicUser } = user;
  const response = NextResponse.json({ user: publicUser });
  response.cookies.set(sessionCookie(user.id));
  return response;
}
