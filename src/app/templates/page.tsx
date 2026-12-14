import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { SiteHeader } from "@/components/shared/SiteHeader";
import { SiteFooter } from "@/components/shared/SiteFooter";
import { TemplateBrowser } from "@/components/templates/TemplateBrowser";
import { GoldDivider, LotusMark } from "@/components/decorations/Khmer";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Wedding invitation templates",
  description:
    "Explore six original Khmer wedding invitation templates — royal gold, floral, minimal, lotus pink, royal purple and cinematic.",
};

export default async function TemplatesPage() {
  const user = await getCurrentUser();

  return (
    <>
      <SiteHeader user={user} />
      <main>
        <section className="relative overflow-hidden border-b border-black/[0.06] bg-[#f4ecdd] py-16 sm:py-20">
          <div className="absolute inset-0 khmer-pattern opacity-40" aria-hidden="true" />
          <div className="container-page relative">
            <div className="mx-auto max-w-3xl text-center">
              <p className="eyebrow">The template collection</p>
              <h1 className="mt-4 font-display text-4xl font-medium tracking-tight sm:text-6xl">
                Choose a beginning for
                <span className="block italic text-gold-700">your forever.</span>
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-[15px] leading-7 text-ink/60">
                Each design is a complete, interactive invitation — not a screenshot. Preview
                every theme, then make it yours in the visual editor.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-[11px] text-ink/50">
                <span className="chip">Khmer-first typography</span>
                <span className="chip">Mobile & desktop</span>
                <span className="chip">Fully editable</span>
                <span className="chip">Music-ready</span>
              </div>
            </div>
          </div>
        </section>

        <section className="py-14 sm:py-16">
          <div className="container-page">
            <TemplateBrowser />
          </div>
        </section>

        <section className="pb-20">
          <div className="container-narrow text-center">
            <LotusMark className="mx-auto h-10 w-10 text-gold-500" />
            <GoldDivider className="my-6 text-gold-500/60" />
            <h2 className="font-display text-3xl font-medium sm:text-4xl">
              Not sure which one fits?
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-ink/55">
              Start with any template. You can switch designs later without re-entering your
              details, and every colour, font and section can be adjusted.
            </p>
            <Link href="/register" className="btn-primary mt-6">
              Start with Royal Khmer
              <ArrowRight className="h-4 w-4" />
            </Link>
            <p className="mt-4 inline-flex items-center gap-1.5 text-[11px] text-ink/40">
              <Sparkles className="h-3.5 w-3.5" /> Free to start · No card required
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
