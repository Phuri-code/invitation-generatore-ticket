import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { findUserByEmail, getUserWithPassword, updateUser } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { accountSchema } from "@/lib/validations";
import { jsonError, readJson, validationError, isSameOrigin } from "@/lib/api";

export async function PATCH(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Invalid request origin", 403);
  const current = await getCurrentUser();
  if (!current) return jsonError("Please sign in.", 401);

  const body = await readJson(request);
  const parsed = accountSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);

  const { fullName, email, currentPassword, newPassword } = parsed.data;
  const existing = await findUserByEmail(email);
  if (existing && existing.id !== current.id) {
    return jsonError("Another account already uses this email.", 409);
  }

  const patch: { fullName: string; email: string; passwordHash?: string } = { fullName, email };

  if (newPassword) {
    const user = await getUserWithPassword(current.id);
    if (!user || !currentPassword || !(await verifyPassword(currentPassword, user.passwordHash))) {
      return jsonError("Your current password is incorrect.", 401);
    }
    patch.passwordHash = await hashPassword(newPassword);
  }

  const updated = await updateUser(current.id, patch);
  return NextResponse.json({ user: updated });
}
