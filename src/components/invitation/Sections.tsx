"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowDown,
  CalendarDays,
  Clock,
  Copy,
  Facebook,
  Flower2,
  Gem,
  Gift,
  Heart,
  Landmark,
  MapPin,
  MessageCircle,
  Navigation,
  QrCode,
  Quote,
  Send,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import type {
  Invitation,
  InvitationSection,
  Language,
  SectionType,
  WeddingEvent,
} from "@/types/invitation";
import type { InvitationCopy } from "@/lib/i18n";
import type { TemplateMeta } from "@/lib/templates";
import { displayName, coverArtwork, portraitFor } from "@/lib/invitation-theme";
import { cn, formatEventDate, formatEventTime, formatWeddingDate, formatWeddingTime, initials } from "@/lib/utils";
import { GoldDivider, GoldDust, LotusMark, PetalField } from "@/components/decorations/Khmer";
import { Countdown } from "@/components/invitation/Countdown";
import { Gallery } from "@/components/invitation/Gallery";
import { RsvpForm } from "@/components/invitation/RsvpForm";

export interface SectionProps {
  invitation: Invitation;
  template: TemplateMeta;
  language: Language;
  copy: InvitationCopy;
  section?: InvitationSection;
  onOpenPhoto: (index: number) => void;
  preview: boolean;
  shareUrl: string;
}

const sectionId = (type: SectionType) => `section-${type}`;

function isLight(hex: string): boolean {
  const value = hex.replace("#", "");
  if (value.length !== 6) return true;
  const [r, g, b] = [0, 2, 4].map((offset) => parseInt(value.slice(offset, offset + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.62;
}

function Heading({
  title,
  subtitle,
  accent,
  dark = false,
}: {
  title: string;
  subtitle?: string;
  accent: string;
  dark?: boolean;
}) {
  return (
    <div className="text-center">
      {subtitle && (
        <p className="text-[9px] font-semibold uppercase tracking-[0.34em]" style={{ color: accent }}>
          {subtitle}
        </p>
      )}
      <h2 className="mt-2 font-display text-3xl font-medium leading-tight @md:text-4xl" style={{ fontFamily: "var(--inv-heading-font)" }}>
        {title}
      </h2>
      <div className="mt-4 flex items-center justify-center gap-2" style={{ color: accent }}>
        <span className="h-px w-10 bg-current opacity-40" />
        <LotusMark className={cn("h-4 w-4", dark && "opacity-90")} />
        <span className="h-px w-10 bg-current opacity-40" />
      </div>
    </div>
  );
}

function SectionWrapper({
  children,
  id,
  dark,
  className,
  accent,
  petals,
  dust,
}: {
  children: React.ReactNode;
  id: string;
  dark?: boolean;
  className?: string;
  accent: string;
  petals?: boolean;
  dust?: boolean;
}) {
  return (
    <section
      id={id}
      className={cn(
        "relative overflow-hidden px-5 py-16 @md:px-8 @md:py-24",
        dark ? "text-[color:var(--inv-accent-text)]" : "text-[color:var(--inv-ink)]",
        className,
      )}
      style={{ backgroundColor: dark ? "var(--inv-bg)" : "var(--inv-surface)" }}
    >
      {petals && <PetalField color={`${accent}99`} />}
      {dust && <GoldDust color={accent} />}
      <div className="relative mx-auto w-full max-w-5xl">{children}</div>
    </section>
  );
}

function CornerOrnaments({ accent }: { accent: string }) {
  return (
    <>
      {[
        "left-4 top-4",
        "right-4 top-4 rotate-90",
        "bottom-4 right-4 rotate-180",
        "bottom-4 left-4 -rotate-90",
      ].map((position) => (
        <svg
          key={position}
          viewBox="0 0 80 80"
          className={cn("pointer-events-none absolute hidden h-12 w-12 opacity-70 @md:block", position)}
          style={{ color: accent }}
          fill="none"
          aria-hidden="true"
        >
          <path d="M2 78V34C2 16 16 2 34 2h44" stroke="currentColor" strokeWidth="1" />
          <path d="M12 78V42c0-10 8-18 18-18h36" stroke="currentColor" strokeWidth=".7" opacity=".6" />
          <path d="M24 56c0-10 6-17 16-21 3 12-2 21-11 25 8 0 13 4 15 10-9 2-16-4-20-14Z" stroke="currentColor" strokeWidth=".8" />
        </svg>
      ))}
    </>
  );
}

export function CoverSection({ invitation, template, language, copy }: SectionProps) {
  const light = isLight(invitation.theme.background);
  const textColor = light ? invitation.theme.ink : invitation.theme.accentText;
  const groom = displayName(invitation.groom.name, invitation.groom.nameKm, language);
  const bride = displayName(invitation.bride.name, invitation.bride.nameKm, language);
  const date = formatWeddingDate(invitation.weddingDate, invitation.timezone, language);
  const time = formatWeddingTime(invitation.weddingDate, invitation.timezone);
  const artwork = coverArtwork(invitation);
  const isCinematic = template.layout === "cinematic";

  const scrollButton = (
    <a
      href={`#${sectionId("couple")}`}
      className="group mt-8 inline-flex w-fit items-center gap-2 rounded-full border px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] backdrop-blur transition hover:bg-white/10"
      style={{ borderColor: `${invitation.theme.primary}88`, color: invitation.theme.primary }}
    >
      {copy.scroll}
      <ArrowDown className="h-3.5 w-3.5 transition group-hover:translate-y-0.5" />
    </a>
  );

  if (isCinematic) {
    return (
      <section
        id={sectionId("cover")}
        className="relative flex min-h-[92svh] flex-col justify-end overflow-hidden"
        style={{ backgroundColor: invitation.theme.background, color: textColor }}
      >
        <img src={artwork} alt="" className="absolute inset-0 h-full w-full object-cover" aria-hidden="true" />
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to top, ${invitation.theme.background}fa 0%, ${invitation.theme.background}cc 45%, ${invitation.theme.background}66 78%, ${invitation.theme.background}99 100%)`,
          }}
        />
        <div className="absolute inset-0 khmer-pattern opacity-[0.08]" aria-hidden="true" />
        {invitation.animations.enabled && invitation.animations.goldDust && (
          <GoldDust color={invitation.theme.primary} />
        )}

        <div className="relative z-20 mx-auto w-full max-w-6xl px-6 pb-16 pt-28 @md:px-10 @md:pb-24">
          <p className="text-[9px] font-semibold uppercase tracking-[0.38em] @md:text-[10px]" style={{ color: invitation.theme.primary }}>
            {template.coverEyebrow}
          </p>
          <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.6rem,7vw,4.8rem)] font-medium leading-[0.98]">
            <span className="block" style={{ fontFamily: "var(--inv-heading-font)" }}>{groom}</span>
            <span className="my-2 flex items-center gap-4 text-[0.4em]" style={{ color: invitation.theme.primary }}>
              <span className="h-px w-10 bg-current opacity-50" />
              <Heart className="h-4 w-4 fill-current" />
            </span>
            <span className="block" style={{ fontFamily: "var(--inv-heading-font)" }}>{bride}</span>
          </h1>
          <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] uppercase tracking-[0.24em] opacity-70">
            <span>{date}</span>
            <span className="h-1 w-1 rounded-full bg-current opacity-40" />
            <span>{time}</span>
            {invitation.location.venue && (
              <>
                <span className="h-1 w-1 rounded-full bg-current opacity-40" />
                <span>{invitation.location.venue}</span>
              </>
            )}
          </div>
          {scrollButton}
        </div>
      </section>
    );
  }

  return (
    <section
      id={sectionId("cover")}
      className="relative overflow-hidden"
      style={{ backgroundColor: invitation.theme.background, color: textColor }}
    >
      <div className="pointer-events-none absolute inset-0 khmer-pattern opacity-[0.16]" aria-hidden="true" />
      {invitation.animations.enabled && invitation.animations.petals && (
        <PetalField color={`${invitation.theme.primary}99`} />
      )}
      {invitation.animations.enabled && invitation.animations.goldDust && (
        <GoldDust color={invitation.theme.primary} />
      )}

      <div className="relative z-10 grid min-h-[92svh] @3xl:grid-cols-[1.04fr_0.96fr]">
        <div className="relative flex flex-col justify-center px-6 py-12 @md:px-12 @md:py-16 @3xl:py-20">
          <div
            className="pointer-events-none absolute inset-4 border @md:inset-6"
            style={{ borderColor: `${invitation.theme.primary}30` }}
          />

          {/* Mobile artwork */}
          <div className="relative mx-auto mb-9 w-[190px] @3xl:hidden">
            <div
              className="overflow-hidden rounded-t-[999px] border p-1.5"
              style={{ borderColor: `${invitation.theme.primary}55` }}
            >
              <img src={artwork} alt="" className="aspect-[3/4] w-full rounded-t-[999px] object-cover" />
            </div>
            <LotusMark className="absolute -bottom-4 left-1/2 h-8 w-8 -translate-x-1/2" style={{ color: invitation.theme.primary }} />
          </div>

          <div className="relative mx-auto w-full max-w-xl text-center @3xl:mx-0 @3xl:text-left">
            <p className="text-[9px] font-semibold uppercase tracking-[0.34em]" style={{ color: invitation.theme.primary }}>
              {template.coverEyebrow}
            </p>

            <div className="mt-8 flex items-center justify-center gap-3 @3xl:justify-start" style={{ color: invitation.theme.primary }}>
              <span className="h-px w-12 bg-current opacity-45" />
              <LotusMark className="h-8 w-8" />
              <span className="h-px w-12 bg-current opacity-45 @3xl:hidden" />
            </div>

            <h1 className="mt-7 font-display text-[clamp(2.5rem,5.2vw,4.4rem)] font-medium leading-[0.98]">
              <span className="block" style={{ fontFamily: "var(--inv-heading-font)" }}>{groom}</span>
              <span className="my-2 flex items-center justify-center gap-4 text-[0.4em] @3xl:justify-start" style={{ color: invitation.theme.primary }}>
                <Heart className="h-4 w-4 fill-current" />
                <span className="h-px w-16 bg-current opacity-35" />
              </span>
              <span className="block" style={{ fontFamily: "var(--inv-heading-font)" }}>{bride}</span>
            </h1>

            {language === "km" && (
              <p className="mt-4 text-[10px] uppercase tracking-[0.32em] opacity-45">
                {invitation.groom.name} &amp; {invitation.bride.name}
              </p>
            )}

            <div className="my-7 flex items-center justify-center gap-3 @3xl:justify-start" style={{ color: invitation.theme.primary }}>
              <span className="h-px w-24 bg-current opacity-35" />
              <Sparkles className="h-3.5 w-3.5" />
            </div>

            <p className="font-display text-xl tracking-wide @md:text-2xl" style={{ fontFamily: "var(--inv-heading-font)" }}>
              {date}
            </p>
            <p className="mt-2 text-[10px] uppercase tracking-[0.26em] opacity-55">
              {time}
              {invitation.location.venue ? ` · ${invitation.location.venue}` : ""}
            </p>

            <div className="mt-8 flex justify-center @3xl:justify-start">{scrollButton}</div>

            <p className="mt-8 text-[8px] uppercase tracking-[0.32em] opacity-30">{invitation.hashtag}</p>
          </div>
        </div>

        {/* Desktop artwork panel */}
        <div className="relative hidden min-h-full @3xl:block">
          <img src={artwork} alt="" className="absolute inset-0 h-full w-full object-cover" aria-hidden="true" />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(to right, ${invitation.theme.background}66 0%, transparent 35%, transparent 75%, ${invitation.theme.background}55 100%)`,
            }}
          />
          <div className="absolute inset-6 border" style={{ borderColor: `${invitation.theme.primary}45` }} />
          <CornerOrnaments accent={invitation.theme.primary} />
          <div className="absolute bottom-8 right-8 text-right">
            <p className="text-[8px] uppercase tracking-[0.32em]" style={{ color: invitation.theme.accentText, opacity: 0.55 }}>
              មង្គលការខ្មែរ · Khmer Wedding
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CoupleSection({ invitation, language, copy, section }: SectionProps) {
  const groom = displayName(invitation.groom.name, invitation.groom.nameKm, language);
  const bride = displayName(invitation.bride.name, invitation.bride.nameKm, language);
  const monogram = `${invitation.groom.name.trim().split(/\s+/).pop()?.[0]?.toUpperCase() ?? ""} & ${invitation.bride.name.trim().split(/\s+/).pop()?.[0]?.toUpperCase() ?? ""}`;

  return (
    <section
      id={sectionId("couple")}
      className="relative overflow-hidden px-5 py-16 text-[color:var(--inv-ink)] @md:px-8 @md:py-24"
      style={{ backgroundColor: "var(--inv-surface)" }}
    >
      <div className="pointer-events-none absolute inset-0 khmer-pattern opacity-[0.35]" aria-hidden="true" />
      <div className="relative mx-auto max-w-5xl">
        <Heading
          subtitle={copy.together}
          title={section?.title?.trim() || copy.couple}
          accent={invitation.theme.primary}
        />

        <div className="mt-12 grid grid-cols-2 items-start gap-x-4 gap-y-8 @md:grid-cols-[1fr_auto_1fr] @md:gap-4">
          {[
            { person: invitation.groom, fallback: "/images/demo/groom.svg", label: groom },
            { person: invitation.bride, fallback: "/images/demo/bride.svg", label: bride },
          ].map(({ person, fallback, label }, index) => (
            <div key={index} className={cn("text-center", index === 1 && "@md:order-3")}>
              <div className="relative mx-auto w-full max-w-[170px] @md:max-w-[260px]">
                <div
                  className="relative overflow-hidden rounded-t-[130px] rounded-b-2xl border p-1.5"
                  style={{ borderColor: `${invitation.theme.primary}66` }}
                >
                  <div className="overflow-hidden rounded-t-[120px] rounded-b-xl">
                    {person.photo ? (
                      <img
                        src={portraitFor(person, fallback)}
                        alt={person.name}
                        loading="lazy"
                        className="aspect-[3/4] w-full object-cover"
                      />
                    ) : (
                      <div
                        className="flex aspect-[3/4] w-full flex-col items-center justify-center"
                        style={{ backgroundColor: `${invitation.theme.primary}18` }}
                      >
                        <span className="font-display text-4xl" style={{ color: invitation.theme.primary }}>
                          {initials(person.name)}
                        </span>
                        <span className="mt-2 text-[10px] uppercase tracking-[0.2em] opacity-40">Portrait</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <p className="mt-5 text-[9px] font-semibold uppercase tracking-[0.3em]" style={{ color: invitation.theme.primary }}>
                {index === 0 ? "The Groom" : "The Bride"}
              </p>
              <h3 className="mt-1.5 font-display text-xl font-medium @md:text-3xl" style={{ fontFamily: "var(--inv-heading-font)" }}>
                {label}
              </h3>
              {language === "km" && person.name && (
                <p className="mt-0.5 text-[9px] uppercase tracking-[0.18em] opacity-40 @md:text-[10px]">{person.name}</p>
              )}
              {person.parents && <p className="mt-2.5 hidden text-[11px] leading-5 opacity-55 @md:block">{person.parents}</p>}
              {person.bio && <p className="mx-auto mt-2 hidden max-w-[240px] text-[11px] leading-5 opacity-50 @md:block">{person.bio}</p>}
            </div>
          ))}

          <div className="order-2 hidden flex-col items-center justify-center gap-3 @md:flex @md:pt-24">
            <span className="h-10 w-px bg-current opacity-15" />
            <div
              className="flex h-16 w-16 items-center justify-center rounded-full border text-center"
              style={{ borderColor: `${invitation.theme.primary}66`, color: invitation.theme.primary }}
            >
              <span className="font-display text-lg tracking-wide">{monogram}</span>
            </div>
            <span className="h-10 w-px bg-current opacity-15" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function MessageSection({ invitation, language, copy }: SectionProps) {
  const message = invitation.messages[language] || invitation.messages.en;
  const groom = displayName(invitation.groom.name, invitation.groom.nameKm, language);
  const bride = displayName(invitation.bride.name, invitation.bride.nameKm, language);

  return (
    <SectionWrapper
      id={sectionId("message")}
      dark
      accent={invitation.theme.primary}
      petals={invitation.animations.enabled && invitation.animations.petals}
    >
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-[9px] font-semibold uppercase tracking-[0.34em]" style={{ color: invitation.theme.primary }}>
          {copy.together}
        </p>
        <div
          className="relative mt-6 rounded-2xl border px-6 py-10 backdrop-blur-sm @md:px-14 @md:py-14"
          style={{
            borderColor: `${invitation.theme.primary}55`,
            backgroundColor: "rgba(255,255,255,0.05)",
          }}
        >
          <Quote className="mx-auto h-8 w-8 opacity-50" style={{ color: invitation.theme.primary }} />
          <p
            className="mt-5 whitespace-pre-line font-display text-[clamp(1.1rem,2.4vw,1.5rem)] leading-[1.9] opacity-90"
            style={{ fontFamily: language === "km" ? "'Noto Serif Khmer', serif" : "var(--inv-heading-font)" }}
          >
            {message}
          </p>
          <GoldDivider className="mt-8 text-[color:var(--inv-primary)]" />
          <p className="mt-6 font-display text-xl" style={{ fontFamily: "var(--inv-heading-font)", color: invitation.theme.primary }}>
            {groom} &amp; {bride}
          </p>
        </div>
      </div>
    </SectionWrapper>
  );
}

export function CountdownSection({ invitation, language, copy }: SectionProps) {
  return (
    <SectionWrapper
      id={sectionId("countdown")}
      dark
      accent={invitation.theme.primary}
      dust={invitation.animations.enabled && invitation.animations.goldDust}
    >
      <div className="mx-auto max-w-2xl text-center">
        <Heading
          subtitle={formatWeddingDate(invitation.weddingDate, invitation.timezone, language)}
          title={copy.countdown}
          accent={invitation.theme.primary}
          dark
        />
        <div className="mt-10">
          <Countdown
            weddingDate={invitation.weddingDate}
            timeZone={invitation.timezone}
            copy={copy}
            accent={invitation.theme.primary}
          />
        </div>
      </div>
    </SectionWrapper>
  );
}

export function GallerySection({ invitation, copy, onOpenPhoto }: SectionProps) {
  return (
    <SectionWrapper id={sectionId("gallery")} accent={invitation.theme.primary}>
      <Heading subtitle={copy.photos} title={copy.gallery} accent={invitation.theme.primary} />
      <div className="mt-10">
        <Gallery
          photos={invitation.photos}
          layout={invitation.galleryLayout}
          accent={invitation.theme.primary}
          onOpen={onOpenPhoto}
        />
      </div>
      {invitation.photos.length > 0 && (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => onOpenPhoto(0)}
            className="inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] transition hover:bg-black/5"
            style={{ borderColor: `${invitation.theme.primary}55`, color: invitation.theme.primary }}
          >
            {copy.viewGallery}
            <Sparkles className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </SectionWrapper>
  );
}

const EVENT_ICONS = {
  rings: Gem,
  lotus: Flower2,
  temple: Landmark,
  dinner: UtensilsCrossed,
  sparkles: Sparkles,
} as const;

function EventCard({
  event,
  language,
  accent,
  index,
}: {
  event: WeddingEvent;
  language: Language;
  accent: string;
  index: number;
}) {
  const Icon = EVENT_ICONS[event.icon] ?? Sparkles;
  const title = language === "km" && event.titleKm ? event.titleKm : event.title;

  return (
    <article
      className="relative rounded-2xl border p-5 backdrop-blur-sm @md:p-6"
      style={{ borderColor: `${accent}44`, backgroundColor: "rgba(255,255,255,0.55)" }}
    >
      <div className="flex items-start gap-4">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border"
          style={{ borderColor: `${accent}66`, color: accent }}
        >
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 className="font-display text-xl font-medium" style={{ fontFamily: "var(--inv-heading-font)" }}>
              {title}
            </h3>
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: accent }}>
              {String(index + 1).padStart(2, "0")}
            </span>
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] opacity-60">
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="h-3 w-3" /> {formatEventDate(event.date, language)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" /> {formatEventTime(event.time)}
            </span>
          </p>
          {event.location && (
            <p className="mt-1 inline-flex items-center gap-1 text-[11px] opacity-55">
              <MapPin className="h-3 w-3" /> {event.location}
            </p>
          )}
          {event.description && <p className="mt-2 text-[11px] leading-5 opacity-55">{event.description}</p>}
        </div>
      </div>
    </article>
  );
}

export function ScheduleSection({ invitation, language, copy }: SectionProps) {
  return (
    <SectionWrapper id={sectionId("schedule")} accent={invitation.theme.primary} className="!bg-[color:var(--inv-surface)]">
      <Heading subtitle={copy.eventTime} title={copy.schedule} accent={invitation.theme.primary} />
      <div className="mx-auto mt-10 max-w-3xl space-y-3">
        {invitation.events.length === 0 && (
          <p className="text-center text-sm opacity-50">
            The ceremony programme will be shared here soon.
          </p>
        )}
        {invitation.events.map((event, index) => (
          <EventCard key={event.id} event={event} language={language} accent={invitation.theme.primary} index={index} />
        ))}
      </div>
    </SectionWrapper>
  );
}

function MapPanel({
  src,
  title,
  accent,
  preview,
  directions,
}: {
  src: string;
  title: string;
  accent: string;
  preview: boolean;
  directions: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [showMap, setShowMap] = useState(false);

  useEffect(() => {
    if (preview) return;
    const element = containerRef.current;
    if (!element) return;
    if (!("IntersectionObserver" in window)) {
      setShowMap(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShowMap(true);
          observer.disconnect();
        }
      },
      { rootMargin: "350px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [preview]);

  return (
    <div ref={containerRef} className="relative min-h-[240px] bg-[#e7ddca]">
      {showMap && !preview ? (
        <iframe
          title={title}
          src={src}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="absolute inset-0 h-full w-full grayscale-[25%]"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_50%_40%,#f7f1e4,#e2d5bc)] px-6 text-center text-[#7b6a4c]">
          <MapPin className="h-7 w-7" style={{ color: accent }} />
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em]">
            {preview ? "Map hidden in editor preview" : "Map loads as you scroll"}
          </p>
          <a
            href={directions}
            target="_blank"
            rel="noreferrer noopener"
            className="text-[10px] underline underline-offset-2 hover:text-[#4d402b]"
          >
            Open in Google Maps
          </a>
        </div>
      )}
      <span className="pointer-events-none absolute inset-0 border-0 shadow-[inset_0_0_40px_rgba(30,18,4,0.12)]" />
    </div>
  );
}

export function LocationSection({ invitation, copy, preview }: SectionProps) {
  const { venue, venueKm, address, mapUrl } = invitation.location;
  const query = encodeURIComponent([venue, address].filter(Boolean).join(", ") || "Cambodia");
  const directions = mapUrl || `https://www.google.com/maps/search/?api=1&query=${query}`;
  const embed = `https://maps.google.com/maps?q=${query}&z=15&output=embed`;
  const name = venueKm || venue;

  return (
    <SectionWrapper id={sectionId("location")} dark accent={invitation.theme.primary}>
      <Heading subtitle={copy.location} title={name || copy.location} accent={invitation.theme.primary} dark />
      <div className="mt-10 grid overflow-hidden rounded-2xl border @md:grid-cols-2" style={{ borderColor: `${invitation.theme.primary}44` }}>
        <div className="flex flex-col justify-center bg-[color:var(--inv-surface)] p-6 text-[color:var(--inv-ink)] @md:p-8">
          <span
            className="flex h-11 w-11 items-center justify-center rounded-full"
            style={{ backgroundColor: `${invitation.theme.primary}1f`, color: invitation.theme.primary }}
          >
            <MapPin className="h-5 w-5" />
          </span>
          <h3 className="mt-4 font-display text-2xl" style={{ fontFamily: "var(--inv-heading-font)" }}>
            {name || "Venue to be announced"}
          </h3>
          {venue && venueKm && <p className="mt-1 font-khmer text-xs opacity-50">{venue}</p>}
          {address && <p className="mt-2 text-xs leading-6 opacity-60">{address}</p>}
          <a
            href={directions}
            target="_blank"
            rel="noreferrer noopener"
            className="mt-5 inline-flex w-fit items-center gap-2 rounded-full border px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] transition hover:bg-black/5"
            style={{ borderColor: `${invitation.theme.primary}77`, color: invitation.theme.primary }}
          >
            <Navigation className="h-3.5 w-3.5" />
            {copy.getDirections}
          </a>
        </div>
        <div className="relative min-h-[240px] bg-[#e7ddca]">
          {venue || address ? (
            <MapPanel
              src={embed}
              title={`Map to ${venue || address}`}
              accent={invitation.theme.primary}
              preview={preview}
              directions={directions}
            />
          ) : (
            <div className="flex h-full min-h-[240px] flex-col items-center justify-center gap-2 text-[#7b6a4c]">
              <MapPin className="h-7 w-7" />
              <p className="text-xs">Add a venue in the editor to show a map.</p>
            </div>
          )}
        </div>
      </div>
    </SectionWrapper>
  );
}

export function RsvpSection({ invitation, language, copy, preview }: SectionProps) {
  return (
    <SectionWrapper id={sectionId("rsvp")} accent={invitation.theme.primary}>
      <Heading subtitle={copy.rsvp} title={copy.rsvp} accent={invitation.theme.primary} />
      <div className="mt-8">
        {invitation.rsvp.enabled ? (
          <RsvpForm
            invitationId={invitation.id}
            settings={invitation.rsvp}
            copy={copy}
            language={language}
            accent={invitation.theme.primary}
            preview={preview}
          />
        ) : (
          <p className="text-center text-sm opacity-50">{copy.rsvpClosed}</p>
        )}
      </div>
    </SectionWrapper>
  );
}

function ShareRow({ shareUrl, accent, copy }: { shareUrl: string; accent: string; copy: InvitationCopy }) {
  const [copied, setCopied] = useState(false);
  const text = "You are warmly invited to our wedding.";

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <a
        href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(text)}`}
        target="_blank"
        rel="noreferrer noopener"
        className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[10px] font-medium transition hover:bg-white/10"
        style={{ borderColor: `${accent}55` }}
      >
        <Send className="h-3.5 w-3.5" /> Telegram
      </a>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(`${text} ${shareUrl}`)}`}
        target="_blank"
        rel="noreferrer noopener"
        className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[10px] font-medium transition hover:bg-white/10"
        style={{ borderColor: `${accent}55` }}
      >
        <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
        target="_blank"
        rel="noreferrer noopener"
        className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[10px] font-medium transition hover:bg-white/10"
        style={{ borderColor: `${accent}55` }}
      >
        <Facebook className="h-3.5 w-3.5" /> Facebook
      </a>
      <button
        type="button"
        onClick={copyLink}
        className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[10px] font-medium transition hover:bg-white/10"
        style={{ borderColor: `${accent}55` }}
      >
        <Copy className="h-3.5 w-3.5" /> {copied ? copy.linkCopied : copy.copyLink}
      </button>
    </div>
  );
}

export function QrSection({ invitation, copy, shareUrl }: SectionProps) {
  return (
    <SectionWrapper id={sectionId("qr")} dark accent={invitation.theme.primary}>
      <Heading subtitle={copy.qr} title={copy.qr} accent={invitation.theme.primary} dark />
      <div className="mt-10 flex flex-col items-center justify-center gap-6 @md:flex-row @md:items-stretch">
        {invitation.qr.showInvitationQr && (
          <div className="flex flex-col items-center rounded-2xl border bg-white/95 p-5 text-center" style={{ borderColor: `${invitation.theme.primary}55` }}>
            <QRCodeSVG
              value={shareUrl || "https://khmervows.com"}
              size={152}
              bgColor="#ffffff"
              fgColor="#241a10"
              level="M"
              marginSize={2}
            />
            <p className="mt-3 max-w-[170px] text-[10px] leading-4 text-black/50">{copy.scanToOpen}</p>
            <QrCode className="mt-2 h-4 w-4 text-black/30" />
          </div>
        )}

        {invitation.qr.paymentImage && (
          <div className="flex flex-col items-center rounded-2xl border bg-white/95 p-5 text-center" style={{ borderColor: `${invitation.theme.primary}55` }}>
            <p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.2em] text-black/40">
              {invitation.qr.paymentLabel || copy.weddingGift}
            </p>
            <img
              src={invitation.qr.paymentImage}
              alt={invitation.qr.paymentLabel || "Wedding gift QR code"}
              className="h-[152px] w-[152px] rounded object-contain"
            />
            <p className="mt-3 inline-flex items-center gap-1 text-[10px] text-black/45">
              <Gift className="h-3.5 w-3.5" /> {copy.weddingGift}
            </p>
          </div>
        )}
      </div>

      <div className="mt-8">
        <ShareRow shareUrl={shareUrl} accent={invitation.theme.primary} copy={copy} />
      </div>
    </SectionWrapper>
  );
}

export function ThanksSection({ invitation, language, copy }: SectionProps) {
  const groom = displayName(invitation.groom.name, invitation.groom.nameKm, language);
  const bride = displayName(invitation.bride.name, invitation.bride.nameKm, language);
  const image = invitation.thankYouPhoto || coverArtwork(invitation);

  return (
    <section id={sectionId("thanks")} className="relative overflow-hidden" style={{ backgroundColor: invitation.theme.background }}>
      <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" aria-hidden="true" />
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(to bottom, ${invitation.theme.background}d9, ${invitation.theme.background}f7)`,
        }}
      />
      {invitation.animations.enabled && <PetalField color={`${invitation.theme.primary}88`} />}
      <div className="relative mx-auto max-w-3xl px-6 py-20 text-center text-[color:var(--inv-accent-text)] @md:py-28">
        <div
          className="mx-auto w-full max-w-[280px] overflow-hidden rounded-t-[160px] rounded-b-2xl border p-1.5"
          style={{ borderColor: `${invitation.theme.primary}66` }}
        >
          <img
            src={image}
            alt=""
            className="aspect-[4/5] w-full rounded-t-[150px] rounded-b-xl object-cover"
          />
        </div>
        <div className="mt-10">
          <p className="text-[9px] font-semibold uppercase tracking-[0.34em]" style={{ color: invitation.theme.primary }}>
            {copy.withLove}
          </p>
          <h2 className="mt-3 font-display text-3xl font-medium @md:text-5xl" style={{ fontFamily: "var(--inv-heading-font)" }}>
            {copy.thanks}
          </h2>
          <GoldDivider className="mt-6 text-[color:var(--inv-primary)]" />
          <p className="mx-auto mt-6 max-w-xl text-sm leading-7 opacity-70">
            {invitation.rsvp.thankYou ||
              "Thank you for being part of our story. Your love and presence mean the world to us."}
          </p>
          <p className="mt-6 font-display text-xl" style={{ color: invitation.theme.primary, fontFamily: "var(--inv-heading-font)" }}>
            {groom} &amp; {bride}
          </p>
          <p className="mt-9 text-[9px] uppercase tracking-[0.24em] opacity-30">
            {invitation.hashtag} · Made with <Link href="/" className="underline">Khmer Vows</Link>
          </p>
        </div>
      </div>
    </section>
  );
}

const SECTION_COMPONENTS: Record<
  SectionType,
  (props: SectionProps) => React.ReactNode
> = {
  cover: CoverSection,
  couple: CoupleSection,
  message: MessageSection,
  countdown: CountdownSection,
  gallery: GallerySection,
  schedule: ScheduleSection,
  location: LocationSection,
  rsvp: RsvpSection,
  qr: QrSection,
  thanks: ThanksSection,
};

export function InvitationSectionView(props: SectionProps) {
  const type = props.section?.type;
  if (!type) return null;
  const Component = SECTION_COMPONENTS[type];
  return <Component {...props} />;
}
