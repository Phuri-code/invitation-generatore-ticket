import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { findUserById } from "@/lib/db";
import type { PublicUser } from "@/types/invitation";

const COOKIE_NAME = "kv_session";
const SESSION_DAYS = 14;

function secret(): string {
  return process.env.AUTH_SECRET || "khmer-vows-development-secret-please-change";
}

interface SessionPayload {
  uid: string;
  exp: number;
}

function base64UrlEncode(value: string): string {
  return Buffer.from(value, "utf8").toString("base64url");
}

function sign(value: string): string {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

export function createSessionToken(userId: string): string {
  const payload = base64UrlEncode(
    JSON.stringify({ uid: userId, exp: Date.now() + SESSION_DAYS * 86_400_000 } satisfies SessionPayload),
  );
  return `${payload}.${sign(payload)}`;
}

function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;

  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as SessionPayload;
    if (!parsed.uid || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export interface SessionCookieOptions {
  name: string;
  value: string;
  maxAge: number;
  httpOnly: true;
  sameSite: "lax";
  secure: boolean;
  path: string;
}

export function sessionCookie(userId: string): SessionCookieOptions {
  return {
    name: COOKIE_NAME,
    value: createSessionToken(userId),
    maxAge: SESSION_DAYS * 86_400,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  };
}

export function expiredSessionCookie(): SessionCookieOptions {
  return { ...sessionCookie(""), maxAge: 0, value: "" };
}

export async function getCurrentUser(): Promise<PublicUser | null> {
  const store = await cookies();
  const session = verifySessionToken(store.get(COOKIE_NAME)?.value);
  if (!session) return null;
  return findUserById(session.uid);
}

/** Page guard: sends guests to sign in and remembers where they were going. */
export async function requireUser(nextPath?: string): Promise<PublicUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login");
  }
  return user;
}

export async function requireAdmin(nextPath?: string): Promise<PublicUser> {
  const user = await requireUser(nextPath);
  if (user.role !== "admin") redirect("/dashboard?error=admin-only");
  return user;
}

export function isOwnerOrAdmin(user: PublicUser, ownerId: string): boolean {
  return user.role === "admin" || user.id === ownerId;
}
