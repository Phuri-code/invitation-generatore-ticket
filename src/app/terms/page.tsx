import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/shared/SiteHeader";
import { SiteFooter } from "@/components/shared/SiteFooter";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Terms of service",
  description: "The terms that apply when you use Khmer Vows to create and share a wedding invitation.",
};

const SECTIONS = [
  {
    title: "Using Khmer Vows",
    body: "You may use Khmer Vows to create a wedding invitation for yourself, your family or a couple you are helping. You are responsible for the content you upload and for keeping your account credentials secure. You must be at least 16 years old to create an account.",
  },
  {
    title: "Your content",
    body: "You keep ownership of the photographs, music and text you upload. By uploading them you confirm that you have the right to use them and grant us permission to store and display them as part of your invitation. Do not upload content that infringes copyright, depicts someone without consent, or is unlawful or harmful.",
  },
  {
    title: "Guest data",
    body: "When you add guests or collect RSVP responses, you become responsible for handling that information respectfully and lawfully. Use it only for your wedding celebration. Guests may ask you to correct or remove their response at any time.",
  },
  {
    title: "Platform availability",
    body: "We work hard to keep the platform available and your invitation online, but we cannot guarantee uninterrupted service. Published links may be temporarily unavailable during maintenance. Always keep a copy of important photographs and music files.",
  },
  {
    title: "Acceptable use",
    body: "Do not use Khmer Vows to send spam, impersonate others, distribute malware, probe the platform's security, or create invitations for fraudulent events. We may suspend accounts that violate these rules or harm other users.",
  },
  {
    title: "Payments and gifts",
    body: "Gift QR codes are a display feature. Khmer Vows does not process payments and is not responsible for transfers made through a bank or payment provider. Always verify a payment QR code with the couple directly.",
  },
  {
    title: "Changes to these terms",
    body: "We may update these terms as the platform evolves. Material changes will be announced on this page. Continuing to use the service after an update means you accept the revised terms.",
  },
  {
    title: "Contact",
    body: "For questions about these terms, contact hello@khmervows.com.",
  },
];

export default async function TermsPage() {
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
          <h1 className="mt-3 font-display text-4xl font-medium tracking-tight sm:text-5xl">Terms of service</h1>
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
