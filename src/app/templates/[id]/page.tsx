import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Eye, Heart, Music4, QrCode, Users } from "lucide-react";
import { SiteHeader } from "@/components/shared/SiteHeader";
import { SiteFooter } from "@/components/shared/SiteFooter";
import { TemplateArt } from "@/components/templates/TemplateArt";
import { GoldDivider } from "@/components/decorations/Khmer";
import { TEMPLATES } from "@/lib/templates";
import { getCurrentUser } from "@/lib/auth";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const template = TEMPLATES.find((item) => item.id === id);
  if (!template) return { title: "Template not found" };
  return {
    title: `${template.name} wedding template`,
    description: template.description,
  };
}

export const dynamic = "force-dynamic";

const INCLUDED = [
  { icon: Eye, label: "Live, interactive invitation" },
  { icon: Heart, label: "Couple story & message" },
  { icon: Music4, label: "Background music player" },
  { icon: Users, label: "Guest RSVP collection" },
  { icon: QrCode, label: "Invitation & gift QR codes" },
];

export default async function TemplateDetailPage({ params }: PageProps) {
  const { id } = await params;
  const template = TEMPLATES.find((item) => item.id === id);
  if (!template) notFound();

  const user = await getCurrentUser();
  const others = TEMPLATES.filter((item) => item.id !== template.id).slice(0, 3);

  return (
    <>
      <SiteHeader user={user} />
      <main>
        <div className="container-page pt-6">
          <Link href="/templates" className="inline-flex items-center gap-2 text-xs font-semibold text-ink/50 transition hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> All templates
          </Link>
        </div>

        <section className="container-page grid gap-10 py-8 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16 lg:py-12">
          <div className="mx-auto w-full max-w-md lg:sticky lg:top-24 lg:self-start">
            <div className="relative">
              <div className="absolute -inset-4 rounded-[2rem] bg-gold-300/10 blur-2xl" />
              <div className="relative overflow-hidden rounded-[1.75rem] border border-black/[0.06] shadow-lift">
                <div className="aspect-[3/4]">
                  <TemplateArt template={template} />
                </div>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-ink/40">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Live interactive design · Scroll inside to explore
            </div>
          </div>

          <div>
            <span className="chip">{template.category}</span>
            <h1 className="mt-4 font-display text-4xl font-medium tracking-tight sm:text-5xl">
              {template.name}
            </h1>
            <p className="mt-1 font-khmer text-base text-gold-700">{template.khmerName}</p>
            <p className="mt-5 max-w-xl text-[15px] leading-7 text-ink/60">{template.tagline}</p>
            <p className="mt-3 max-w-xl text-sm leading-7 text-ink/50">{template.description}</p>

            <GoldDivider className="my-7" />

            <div className="grid gap-8 sm:grid-cols-2">
              <div>
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink/45">Palette</h2>
                <div className="mt-3 flex gap-2">
                  {template.swatches.map((colour) => (
                    <div key={colour} className="text-center">
                      <span
                        className="block h-10 w-10 rounded-full border border-black/10 shadow-inner"
                        style={{ backgroundColor: colour }}
                        title={colour}
                      />
                      <span className="mt-1 block text-[9px] uppercase text-ink/40">{colour}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink/45">Mood</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {template.mood.map((mood) => (
                    <span key={mood} className="chip">{mood}</span>
                  ))}
                </div>
              </div>
            </div>

            <h2 className="mt-8 text-[11px] font-semibold uppercase tracking-[0.22em] text-ink/45">
              What&apos;s included
            </h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {INCLUDED.map((item) => (
                <li key={item.label} className="flex items-center gap-2.5 text-sm text-ink/65">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold-100 text-gold-700">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  {item.label}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={`/dashboard/new?template=${template.id}`} className="btn-gold px-7 py-3.5">
                Use this template
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/invitation/sok-dara-and-srey-neang" className="btn-outline">
                View demo invitation
              </Link>
            </div>

            <div className="mt-8 rounded-3xl border border-black/[0.06] bg-[#f7f1e6] p-5">
              <p className="text-xs font-semibold text-ink/70">Good to know</p>
              <p className="mt-1.5 text-[12px] leading-6 text-ink/50">
                You can change template, colours, typography and animation style at any time in
                the editor. Your content, photographs and guest list stay exactly where they are.
              </p>
            </div>
          </div>
        </section>

        <section className="border-t border-black/[0.06] bg-[#f7f2e8] py-14">
          <div className="container-page">
            <h2 className="font-display text-2xl font-medium">You may also love</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-3">
              {others.map((item) => (
                <Link
                  key={item.id}
                  href={`/templates/${item.id}`}
                  className="group overflow-hidden rounded-2xl border border-black/[0.06] bg-white transition hover:-translate-y-1 hover:shadow-soft"
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <TemplateArt template={item} compact className="transition duration-500 group-hover:scale-[1.03]" />
                  </div>
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="font-display text-lg">{item.name}</span>
                    <ArrowRight className="h-4 w-4 text-ink/30 transition group-hover:translate-x-1 group-hover:text-gold-700" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
