import Link from "next/link";
import { Facebook, Instagram, Mail, MessageCircle, Send } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { GoldDivider } from "@/components/decorations/Khmer";

const columns = [
  {
    title: "Create",
    links: [
      { label: "Wedding templates", href: "/templates" },
      { label: "Build an invitation", href: "/register" },
      { label: "Live demo", href: "/invitation/sok-dara-and-srey-neang" },
      { label: "Sign in", href: "/login" },
    ],
  },
  {
    title: "Platform",
    links: [
      { label: "Features", href: "/#features" },
      { label: "How it works", href: "/#how-it-works" },
      { label: "Guest RSVP", href: "/#features" },
      { label: "Templates gallery", href: "/templates" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "FAQ", href: "/#faq" },
      { label: "Contact us", href: "mailto:hello@khmervows.com" },
      { label: "Privacy policy", href: "/privacy" },
      { label: "Terms of service", href: "/terms" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-[#1c1510] text-cream">
      <div className="absolute inset-0 khmer-pattern opacity-20" aria-hidden="true" />
      <div className="container-page relative py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
          <div>
            <Logo tone="light" />
            <p className="mt-5 max-w-sm text-sm leading-7 text-cream/60">
              Beautiful digital wedding invitations rooted in Khmer tradition. Designed in
              Cambodia, made for couples everywhere.
            </p>
            <p className="mt-4 font-khmer text-sm leading-8 text-gold-200/70">
              ស្រលាញ់គ្នា · គោរពគ្នា · រស់នៅជាមួយគ្នា
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              {[
                { icon: Facebook, label: "Facebook", href: "https://facebook.com" },
                { icon: Instagram, label: "Instagram", href: "https://instagram.com" },
                { icon: Send, label: "Telegram", href: "https://telegram.org" },
                { icon: MessageCircle, label: "WhatsApp", href: "https://whatsapp.com" },
                { icon: Mail, label: "Email", href: "mailto:hello@khmervows.com" },
              ].map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-cream/70 transition hover:border-gold-400 hover:text-gold-300"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((column) => (
              <div key={column.title}>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold-300/80">
                  {column.title}
                </h3>
                <ul className="mt-4 space-y-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className="text-sm text-cream/60 transition hover:text-cream">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <GoldDivider className="my-10 text-gold-400/40" tone="currentColor" />

        <div className="flex flex-col items-start justify-between gap-3 text-xs text-cream/40 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Khmer Vows. Crafted with care in Phnom Penh.</p>
          <p>Made for Khmer weddings · ធ្វើឡើងសម្រាប់មង្គលការខ្មែរ</p>
        </div>
      </div>
    </footer>
  );
}
