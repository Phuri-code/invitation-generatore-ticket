import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthForm } from "@/components/auth/AuthForm";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to manage your Khmer wedding invitation, guests and RSVP responses.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  const { next } = await searchParams;
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to your invitations"
      subtitle="Pick up where you left off — drafts, guests and responses are waiting."
    >
      <AuthForm mode="login" nextPath={safeNext} />
    </AuthShell>
  );
}
