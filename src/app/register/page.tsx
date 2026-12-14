import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthForm } from "@/components/auth/AuthForm";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Create your free Khmer Vows account and start building a beautiful wedding invitation.",
};

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <AuthShell
      eyebrow="Begin your story"
      title="Create your account"
      subtitle="Free to start. Build, preview and publish your invitation in minutes."
    >
      <AuthForm mode="register" />
    </AuthShell>
  );
}
