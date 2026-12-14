import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/shared/SiteHeader";
import { SiteFooter } from "@/components/shared/SiteFooter";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How Khmer Vows collects, stores and protects your wedding and guest information.",
};

const SECTIONS = [
  {
    title: "Information we collect",
    body: "When you create an account we collect your name, email address and a securely hashed password. When you build an invitation we store the content you provide: names, wedding details, photographs, music, guest lists and RSVP responses. Guests who respond provide their name, optional phone number and message.",
  },
  {
    title: "How your information is used",
    body: "Your information is used solely to operate your invitation: displaying it to your guests, collecting RSVPs, showing statistics in your dashboard and allowing you to manage your guest list. We do not sell personal data or use it for advertising.",
  },
  {
    title: "Cookies",
    body: "We use a single secure, HttpOnly session cookie to keep you signed in. It contains a signed reference to your account and expires after 14 days. We do not use advertising or cross-site tracking cookies.",
  },
  {
    title: "Visibility of your invitation",
    body: "Drafts are private to your account. A published invitation can be viewed by anyone who has its link. Guest responses and guest lists are visible only to you and to platform administrators for support and moderation purposes.",
  },
  {
    title: "Storage and security",
    body: "Passwords are hashed with scrypt. Uploaded files are validated by type and size. In this deployment, data is stored on the application server; hosted deployments may use Supabase with row-level security. Access to administrative tools is restricted to authorised administrators.",
  },
  {
    title: "Your rights and retention",
    body: "You can edit or delete your invitations and guest responses at any time from your dashboard. Deleting an invitation removes its guest list and RSVP responses. To close your account entirely, contact us and we will remove your profile and associated data.",
  },
  {
    title: "Contact",
    body: "Questions about privacy can be sent to hello@khmervows.com. We aim to respond within two business days.",
  },
];

export default async function PrivacyPage() {
  const user = await getCurrentUser();
  return (
    <>
      <SiteHeader user={user} />
      <main className="container-page py-14 sm:py-20">
        <div className="mx-auto max-w-2xl">
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-ink/50 hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to home
          </Link>
          <p className="eyebrow mt-6">Legal</p>
          <h1 className="mt-3 font-display text-4xl font-medium tracking-tight sm:text-5xl">Privacy policy</h1>
          <p className="mt-3 text-xs text-ink/40">Last updated 14 December 2026</p>
          <div className="mt-8 space-y-6">
            {SECTIONS.map((section) => (
              <section key={section.title}>
                <h2 className="font-display text-xl font-medium">{section.title}</h2>
                <p className="mt-2 text-sm leading-7 text-ink/55">{section.body}</p>
              </section>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
