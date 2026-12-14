import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { isHosted } from "@/lib/hosted";

export function jsonError(message: string, status = 400): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

/** Friendly message when the persistence layer cannot be reached. */
export function databaseUnavailableMessage(): string {
  if (isHosted()) {
    return "The hosted database is not ready. Please try again shortly.";
  }
  if (process.env.VERCEL) {
    return "This deployment is missing its hosted database settings (Supabase). Please contact the site owner.";
  }
  return "The database is temporarily unavailable. Please try again.";
}

export function validationError(error: ZodError): NextResponse {
  const first = error.errors[0];
  return NextResponse.json(
    {
      error: first?.message ?? "Please check your details",
      issues: error.flatten().fieldErrors,
    },
    { status: 422 },
  );
}

export async function readJson<T = unknown>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}

/** Basic same-origin check for state-changing requests. */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // native fetch / curl — auth cookie still required
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}
