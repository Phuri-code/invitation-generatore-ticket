import Link from "next/link";
import { ArrowUpRight, Crown, Heart, Sparkles } from "lucide-react";
import type { TemplateMeta } from "@/lib/templates";
import { cn } from "@/lib/utils";

const ARTWORK: Record<string, string> = {
  "royal-khmer": "/images/demo/cover.svg",
  "luxury-floral": "/images/demo/gallery-3.svg",
  "modern-minimal": "/images/demo/groom.svg",
  "pink-romance": "/images/demo/bride.svg",
  "royal-purple": "/images/demo/gallery-4.svg",
  cinematic: "/images/demo/hero.svg",
};

interface TemplateArtProps {
  template: TemplateMeta;
  groom?: string;
  bride?: string;
  date?: string;
  className?: string;
  photo?: string;
  compact?: boolean;
}

/**
 * An original, theme-aware invitation cover mock used on the homepage,
 * template gallery and preview pages. It is CSS/SVG — no screenshots.
 */
export function TemplateArt({
  template,
  groom = "Sok Dara",
  bride = "Srey Neang",
  date = "20 · 12 · 2027",
  className,
  photo,
  compact = false,
}: TemplateArtProps) {
  const image = photo || ARTWORK[template.id] || ARTWORK["royal-khmer"];
  const isCinematic = template.layout === "cinematic";
  const isMinimal = template.layout === "editorial";

  return (
    <div
      className={cn("relative isolate flex h-full w-full flex-col overflow-hidden", className)}
      style={{
        backgroundColor: template.theme.background,
        color: template.theme.accentText,
      }}
    >
      {/* cinematic full-bleed backdrop */}
      {isCinematic && (
        <>
          <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/40" />
        </>
      )}

      {/* ornamental border */}
      <div
        className={cn("pointer-events-none absolute z-20", compact ? "inset-1.5" : "inset-3 sm:inset-4")}
        style={{
          border: `1px solid ${template.theme.primary}66`,
          outline: `1px solid ${template.theme.primary}26`,
          outlineOffset: compact ? "2px" : "5px",
        }}
      >
        {!compact && ["left-0 top-0", "right-0 top-0 rotate-90", "bottom-0 right-0 rotate-180", "bottom-0 left-0 -rotate-90"].map(
          (position) => (
            <svg
              key={position}
              viewBox="0 0 60 60"
              className={cn("absolute h-10 w-10 text-current", position)}
              style={{ color: template.theme.primary }}
              fill="none"
              aria-hidden="true"
            >
              <path d="M2 58V24C2 12 12 2 24 2h34" stroke="currentColor" strokeWidth="1" opacity=".8" />
              <path d="M2 44V28c0-8 6-14 14-14h14" stroke="currentColor" strokeWidth=".7" opacity=".5" />
              <path d="M16 34c0-7 5-12 12-15 2 8-1 15-8 18 6 0 10 3 11 8-7 1-12-3-15-11Z" stroke="currentColor" strokeWidth=".8" />
            </svg>
          ),
        )}
      </div>

      {!isCinematic && (
        <div className={cn("relative z-10 flex min-h-0 flex-1 flex-col", compact ? "px-2 pb-2 pt-3" : "px-6 pb-6 pt-8 sm:px-8 sm:pt-10")}>
          {!compact && (
            <div className="text-center" style={{ color: template.theme.primary }}>
              <p className="text-[8px] font-semibold uppercase tracking-[0.34em] sm:text-[9px]">
                {template.coverEyebrow}
              </p>
            </div>
          )}

          {!compact && (
            <div className="mt-3 text-center">
              <p
                className="font-khmer text-[10px] tracking-wide opacity-80 sm:text-xs"
                style={{ color: template.theme.accentText }}
              >
                {template.khmerName}
              </p>
            </div>
          )}

          <div className={cn("relative flex min-h-0 flex-1 items-stretch justify-center", compact ? "mt-0" : "mt-4")}>
            <div
              className={cn(
                "relative h-full w-full max-w-[230px] overflow-hidden",
                template.layout === "envelope" ? "rounded-t-[999px]" : "",
                template.layout === "petals" ? "rounded-[48%_48%_8px_8px]" : "rounded-lg",
                isMinimal ? "border-0" : "border",
              )}
              style={{
                borderColor: `${template.theme.primary}55`,
              }}
            >
              <img
                src={image}
                alt={`${template.name} invitation artwork`}
                className={cn("h-full w-full object-cover", isMinimal ? "grayscale-[15%]" : "")}
                loading="lazy"
              />
              {template.layout === "petals" && (
                <span className="absolute inset-0 bg-gradient-to-t from-[#fdf1f1] via-transparent to-transparent opacity-40" />
              )}
            </div>
          </div>

          <div className={cn("shrink-0 text-center", compact ? "px-0.5 pt-1.5" : "pt-4")}>
            <p
              className={cn(
                compact ? "truncate text-[9px] font-semibold leading-tight" : "text-[clamp(14px,1.7vw,22px)] leading-[1.1]",
                !compact && (template.layout === "envelope" || template.layout === "petals")
                  ? "font-khmer-serif"
                  : "font-display",
              )}
              style={{ color: template.theme.accentText }}
            >
              {groom}
              <span className={cn("inline-block align-middle", compact ? "mx-0.5 text-[0.7em]" : "mx-1.5 text-[0.65em]")} style={{ color: template.theme.primary }}>
                <Heart className="inline h-3 w-3 fill-current" />
              </span>
              {bride}
            </p>
            {!compact && (
              <>
                <div className="mx-auto my-2.5 flex items-center justify-center gap-2" style={{ color: template.theme.primary }}>
                  <span className="h-px w-8 bg-current opacity-40" />
                  <Sparkles className="h-3 w-3" />
                  <span className="h-px w-8 bg-current opacity-40" />
                </div>
                <p className="text-[9px] font-medium uppercase tracking-[0.3em] opacity-75">{date}</p>
              </>
            )}
          </div>
        </div>
      )}

      {isCinematic && (
        <div className="relative z-10 mt-auto flex flex-col items-center px-8 pb-10 text-center">
          <Crown className="mb-4 h-5 w-5" style={{ color: template.theme.primary }} />
          <p className="text-[9px] font-semibold uppercase tracking-[0.4em] text-white/70">{template.coverEyebrow}</p>
          <h3 className="mt-4 font-display text-3xl leading-none text-white sm:text-4xl">
            {groom}
            <span className="mx-2 italic" style={{ color: template.theme.primary }}>
              &
            </span>
            {bride}
          </h3>
          <p className="mt-4 text-[9px] uppercase tracking-[0.36em] text-white/60">{date}</p>
        </div>
      )}
    </div>
  );
}

export function TemplateCard({ template }: { template: TemplateMeta }) {
  return (
    <article className="group overflow-hidden rounded-[1.75rem] border border-black/[0.06] bg-white shadow-soft transition duration-500 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative overflow-hidden">
        <div className="aspect-[4/5] w-full">
          <TemplateArt template={template} className="transition duration-700 group-hover:scale-[1.02]" />
        </div>
        <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/60 via-black/0 to-black/0 p-4 opacity-0 transition duration-300 group-hover:opacity-100">
          <div className="flex w-full gap-2">
            <Link
              href={`/templates/${template.id}`}
              className="flex-1 rounded-full bg-white/95 py-2.5 text-center text-xs font-semibold text-ink backdrop-blur transition hover:bg-white"
            >
              Preview
            </Link>
            <Link
              href={`/dashboard/new?template=${template.id}`}
              className="flex flex-1 items-center justify-center gap-1 rounded-full bg-gold-500 py-2.5 text-center text-xs font-semibold text-[#2a2113] transition hover:bg-gold-400"
            >
              Customize <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
      <div className="flex items-start justify-between gap-3 px-5 py-4">
        <div>
          <h3 className="font-display text-xl font-medium text-ink">{template.name}</h3>
          <p className="mt-0.5 font-khmer text-xs text-ink/50">{template.khmerName}</p>
        </div>
        <span className="chip shrink-0">{template.category}</span>
      </div>
    </article>
  );
}
