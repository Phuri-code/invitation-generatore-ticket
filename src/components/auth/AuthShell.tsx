import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { GoldDivider, LotusMark } from "@/components/decorations/Khmer";
import { DEMO_IMAGES } from "@/lib/demo";

export function AuthShell({
  children,
  title,
  subtitle,
  eyebrow,
}: {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  eyebrow: string;
}) {
  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-[#220c12] text-cream lg:flex lg:flex-col lg:justify-between">
        <img src={DEMO_IMAGES.hero} alt="" className="absolute inset-0 h-full w-full object-cover opacity-55" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#220c12]/60 via-[#220c12]/40 to-[#220c12]/95" />
        <div className="absolute inset-0 khmer-pattern opacity-20" />
        <div className="relative p-10">
          <Logo tone="light" />
        </div>
        <div className="relative px-10 pb-12">
          <LotusMark className="h-12 w-12 text-gold-300" />
          <blockquote className="mt-6 max-w-md font-display text-3xl font-medium leading-tight text-cream">
            “A wedding invitation is the first page of a story your family will tell for
            generations.”
          </blockquote>
          <p className="mt-4 text-xs uppercase tracking-[0.26em] text-gold-300/70">
            Khmer Vows · អញ្ជើញមង្គលការ
          </p>
          <GoldDivider className="mt-8 max-w-xs text-gold-400/50" />
          <ul className="mt-6 space-y-2 text-xs text-cream/55">
            {["Six original Khmer templates", "Music, gallery, countdown & RSVP", "Your link, ready to share"].map(
              (item) => (
                <li key={item} className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-gold-300" /> {item}
                </li>
              ),
            )}
          </ul>
        </div>
      </section>

      <section className="flex min-h-screen flex-col bg-cream">
        <div className="flex items-center justify-between p-5 sm:p-8">
          <div className="lg:hidden">
            <Logo />
          </div>
          <Link href="/" className="ml-auto inline-flex items-center gap-2 text-xs font-semibold text-ink/50 transition hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to home
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 pb-16 sm:px-8">
          <div className="w-full max-w-sm">
            <p className="eyebrow">{eyebrow}</p>
            <h1 className="mt-3 font-display text-4xl font-medium tracking-tight">{title}</h1>
            <p className="mt-2 text-sm leading-6 text-ink/55">{subtitle}</p>
            <div className="mt-7">{children}</div>
          </div>
        </div>

        <footer className="px-6 pb-6 text-center text-[10px] text-ink/35">
          By continuing you agree to our{" "}
          <Link href="/terms" className="underline hover:text-ink/60">terms</Link> and{" "}
          <Link href="/privacy" className="underline hover:text-ink/60">privacy policy</Link>.
        </footer>
      </section>
    </main>
  );
}
