"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  ExternalLink,
  Facebook,
  Loader2,
  MessageCircle,
  Plus,
  Send,
  Trash2,
  TriangleAlert,
  Users,
} from "lucide-react";
import { QRCodeSVG as QrPreview } from "qrcode.react";
import type {
  AnimationSpeed,
  AnimationStyle,
  GalleryLayout,
  Language,
  TemplateId,
  WeddingEvent,
} from "@/types/invitation";
import { DEFAULT_MESSAGES, TEMPLATES, getTemplate } from "@/lib/templates";
import {
  formatWeddingDate,
  formatWeddingTime,
  isValidSlug,
} from "@/lib/utils";
import { LANGUAGE_OPTIONS } from "@/lib/i18n";
import { TemplateArt } from "@/components/templates/TemplateArt";
import { PhotoManager } from "@/components/editor/PhotoManager";
import { MusicManager } from "@/components/editor/MusicManager";
import { SectionsPanel } from "@/components/editor/SectionsPanel";
import {
  ColorField,
  Field,
  ImageUpload,
  OptionCards,
  PanelSection,
  SelectInput,
  TextArea,
  TextInput,
  Toggle,
} from "@/components/editor/controls";
import type { EditorUpdate, PanelProps } from "@/components/editor/types";

const TIMEZONES = [
  { value: "Asia/Phnom_Penh", label: "Phnom Penh (Asia/Phnom_Penh)" },
  { value: "Asia/Bangkok", label: "Bangkok (Asia/Bangkok)" },
  { value: "Asia/Ho_Chi_Minh", label: "Ho Chi Minh (Asia/Ho_Chi_Minh)" },
  { value: "Asia/Singapore", label: "Singapore (Asia/Singapore)" },
  { value: "Asia/Kuala_Lumpur", label: "Kuala Lumpur (Asia/Kuala_Lumpur)" },
  { value: "Asia/Hong_Kong", label: "Hong Kong (Asia/Hong_Kong)" },
  { value: "Asia/Shanghai", label: "Shanghai (Asia/Shanghai)" },
  { value: "Asia/Seoul", label: "Seoul (Asia/Seoul)" },
  { value: "Asia/Tokyo", label: "Tokyo (Asia/Tokyo)" },
  { value: "Australia/Sydney", label: "Sydney (Australia/Sydney)" },
  { value: "Europe/London", label: "London (Europe/London)" },
  { value: "Europe/Paris", label: "Paris (Europe/Paris)" },
  { value: "America/New_York", label: "New York (America/New_York)" },
  { value: "America/Los_Angeles", label: "Los Angeles (America/Los_Angeles)" },
  { value: "America/Toronto", label: "Toronto (America/Toronto)" },
  { value: "Pacific/Auckland", label: "Auckland (Pacific/Auckland)" },
  { value: "UTC", label: "UTC" },
];

function sanitizeSlugInput(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+/, "");
}

// ---------------------------------------------------------------------------
// General
// ---------------------------------------------------------------------------

function GeneralPanel({ invitation, update }: PanelProps) {
  const seo = invitation.seo ?? { title: "", description: "" };
  const applyTemplate = (templateId: TemplateId) => {
    const template = getTemplate(templateId);
    update({
      templateId: template.id,
      theme: { ...template.theme },
      animations: { ...template.animations },
    });
  };

  return (
    <div className="space-y-3">
      <PanelSection title="Invitation details">
        <Field label="Invitation title" htmlFor="gen-title">
          <TextInput
            id="gen-title"
            value={invitation.title}
            onChange={(value) => update({ title: value }, "title")}
            maxLength={120}
          />
        </Field>
        <Field
          label="Invitation link"
          htmlFor="gen-slug"
          hint={`Guests will visit /invitation/${invitation.slug || "your-link"}`}
        >
          <div className="flex items-center rounded-xl border border-black/10 bg-white focus-within:border-gold-400 focus-within:ring-4 focus-within:ring-gold-400/15">
            <span className="hidden pl-3 text-[10px] text-ink/35 sm:inline">/invitation/</span>
            <input
              id="gen-slug"
              value={invitation.slug}
              onChange={(event) => update({ slug: sanitizeSlugInput(event.target.value) }, "slug")}
              onBlur={() => update({ slug: invitation.slug.replace(/^-+|-+$/g, "") })}
              maxLength={80}
              className="w-full bg-transparent px-2.5 py-2.5 text-sm outline-none"
              placeholder="sok-dara-and-srey-neang"
            />
          </div>
          {invitation.slug.length < 3 && (
            <p className="mt-1 text-[10px] text-wine-700">Use at least 3 characters (letters, numbers, hyphens).</p>
          )}
        </Field>
        <Field label="Wedding hashtag" htmlFor="gen-hashtag">
          <TextInput
            id="gen-hashtag"
            value={invitation.hashtag}
            onChange={(value) => update({ hashtag: value }, "hashtag")}
            maxLength={80}
            placeholder="#ForeverTogether"
          />
        </Field>
      </PanelSection>

      <PanelSection
        title="Search & social sharing"
        description="Used in browser tabs and in Telegram, WhatsApp or Facebook link previews."
      >
        <Field label="Page title" htmlFor="seo-title" hint={`${seo.title.length} / 160`}>
          <TextInput
            id="seo-title"
            value={seo.title}
            onChange={(value) => update({ seo: { ...seo, title: value } }, "seo.title")}
            maxLength={160}
            placeholder={`${invitation.groom.name} & ${invitation.bride.name} — Wedding Invitation`}
          />
        </Field>
        <Field label="Meta description" htmlFor="seo-description" hint={`${seo.description.length} / 320`}>
          <TextArea
            id="seo-description"
            value={seo.description}
            onChange={(value) => update({ seo: { ...seo, description: value } }, "seo.description")}
            rows={3}
            maxLength={320}
            placeholder="A warm sentence inviting guests to celebrate with you."
          />
        </Field>
      </PanelSection>

      <PanelSection title="Template" description="Switching template applies its palette, fonts and motion style. Your content stays intact.">
        <div className="grid grid-cols-3 gap-2">
          {TEMPLATES.map((template) => (
            <button
              key={template.id}
              type="button"
              onClick={() => applyTemplate(template.id)}
              className={`rounded-xl border-2 p-1 text-left transition ${
                invitation.templateId === template.id
                  ? "border-gold-500 bg-gold-50"
                  : "border-transparent bg-black/[0.03] hover:bg-black/[0.06]"
              }`}
              aria-pressed={invitation.templateId === template.id}
            >
              <span className="block aspect-[4/5] overflow-hidden rounded-lg">
                <TemplateArt template={template} compact />
              </span>
              <span className="mt-1.5 block truncate px-0.5 text-[9px] font-semibold text-ink/70">
                {template.name}
              </span>
            </button>
          ))}
        </div>
      </PanelSection>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Couple
// ---------------------------------------------------------------------------

function CouplePanel({ invitation, update }: PanelProps) {
  const updatePerson = (
    who: "groom" | "bride",
    field: keyof typeof invitation.groom,
    value: string,
  ) => {
    update({ [who]: { ...invitation[who], [field]: value } } as Partial<typeof invitation>, `${who}.${field}`);
  };

  return (
    <div className="space-y-3">
      {(
        [
          { who: "groom", title: "The Groom", person: invitation.groom },
          { who: "bride", title: "The Bride", person: invitation.bride },
        ] as const
      ).map(({ who, title, person }) => (
        <PanelSection key={who} title={title}>
          <ImageUpload
            label="Portrait"
            value={person.photo}
            onChange={(url) => updatePerson(who, "photo", url)}
            aspect="portrait"
            hint="Shown in the couple section and on the cover if no cover photograph is chosen."
          />
          <div className="grid grid-cols-2 gap-3">
            <Field label="English name" htmlFor={`${who}-name`}>
              <TextInput
                id={`${who}-name`}
                value={person.name}
                onChange={(value) => updatePerson(who, "name", value)}
                maxLength={120}
              />
            </Field>
            <Field label="Khmer name" htmlFor={`${who}-name-km`}>
              <TextInput
                id={`${who}-name-km`}
                value={person.nameKm}
                onChange={(value) => updatePerson(who, "nameKm", value)}
                maxLength={120}
                placeholder="សុខ ដារ៉ា"
              />
            </Field>
          </div>
          <Field label="Parents" htmlFor={`${who}-parents`}>
            <TextInput
              id={`${who}-parents`}
              value={person.parents}
              onChange={(value) => updatePerson(who, "parents", value)}
              maxLength={240}
              placeholder="Son of Mr. … & Mrs. …"
            />
          </Field>
          <Field label="Short biography" htmlFor={`${who}-bio`}>
            <TextArea
              id={`${who}-bio`}
              value={person.bio}
              onChange={(value) => updatePerson(who, "bio", value)}
              rows={3}
              maxLength={800}
              placeholder="A sentence or two about them."
            />
          </Field>
        </PanelSection>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Date & time
// ---------------------------------------------------------------------------

function DateTimePanel({ invitation, update }: PanelProps) {
  const value = invitation.weddingDate.slice(0, 16);
  return (
    <div className="space-y-3">
      <PanelSection title="Ceremony start" description="Used for the cover date and the live countdown.">
        <Field label="Date & time" htmlFor="wedding-date">
          <TextInput
            id="wedding-date"
            type="datetime-local"
            value={value}
            onChange={(next) => update({ weddingDate: next }, "weddingDate")}
          />
        </Field>
        <Field label="Time zone" htmlFor="wedding-tz" hint="The countdown is calculated against this time zone, so guests in any country see the right moment.">
          <SelectInput
            id="wedding-tz"
            value={invitation.timezone}
            onChange={(next) => update({ timezone: next })}
            options={
              TIMEZONES.some((zone) => zone.value === invitation.timezone)
                ? TIMEZONES
                : [{ value: invitation.timezone, label: invitation.timezone }, ...TIMEZONES]
            }
          />
        </Field>
      </PanelSection>

      <PanelSection title="How it will read">
        <div className="rounded-xl bg-[#faf7f1] px-3.5 py-3 text-center">
          <p className="font-display text-lg text-ink">
            {formatWeddingDate(invitation.weddingDate, invitation.timezone, "en")}
          </p>
          <p className="text-[10px] uppercase tracking-[0.18em] text-ink/40">
            {formatWeddingTime(invitation.weddingDate, invitation.timezone)} · {invitation.timezone}
          </p>
        </div>
      </PanelSection>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Location
// ---------------------------------------------------------------------------

function LocationPanel({ invitation, update }: PanelProps) {
  const location = invitation.location;
  const setLocation = (patch: Partial<typeof location>, key: string) =>
    update({ location: { ...location, ...patch } }, key);

  const searchQuery = encodeURIComponent([location.venue, location.address].filter(Boolean).join(", ") || "Phnom Penh");

  return (
    <div className="space-y-3">
      <PanelSection title="Venue">
        <Field label="Venue name (English)" htmlFor="venue">
          <TextInput
            id="venue"
            value={location.venue}
            onChange={(value) => setLocation({ venue: value }, "location.venue")}
            maxLength={200}
            placeholder="Sokha Siem Reap Resort"
          />
        </Field>
        <Field label="Venue name (Khmer)" htmlFor="venue-km">
          <TextInput
            id="venue-km"
            value={location.venueKm}
            onChange={(value) => setLocation({ venueKm: value }, "location.venueKm")}
            maxLength={200}
            placeholder="សណ្ឋាគារសុខាសៀមរាប"
          />
        </Field>
        <Field label="Full address" htmlFor="address">
          <TextArea
            id="address"
            value={location.address}
            onChange={(value) => setLocation({ address: value }, "location.address")}
            rows={2}
            maxLength={400}
            placeholder="Road 60, Svay Dangkum, Siem Reap, Cambodia"
          />
        </Field>
        <Field
          label="Google Maps link (optional)"
          htmlFor="map-url"
          hint="Used for the “Get directions” button. Leave empty to search using the venue and address."
        >
          <TextInput
            id="map-url"
            value={location.mapUrl}
            onChange={(value) => setLocation({ mapUrl: value }, "location.mapUrl")}
            maxLength={2000}
            placeholder="https://maps.google.com/?q=…"
          />
        </Field>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${searchQuery}`}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-gold-800 hover:underline"
        >
          <ExternalLink className="h-3 w-3" /> Find this venue on Google Maps
        </a>
      </PanelSection>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Wedding programme
// ---------------------------------------------------------------------------

const EVENT_ICON_OPTIONS: { value: WeddingEvent["icon"]; label: string }[] = [
  { value: "rings", label: "Rings" },
  { value: "lotus", label: "Lotus" },
  { value: "temple", label: "Temple" },
  { value: "dinner", label: "Dinner" },
  { value: "sparkles", label: "Sparkles" },
];

function ProgramPanel({ invitation, update }: PanelProps) {
  const events = invitation.events;

  const setEvents = (next: WeddingEvent[], key?: string) => update({ events: next }, key);

  const addEvent = () => {
    const date = invitation.weddingDate.slice(0, 10);
    setEvents([
      ...events,
      {
        id: crypto.randomUUID(),
        title: "New ceremony",
        titleKm: "",
        date,
        time: "17:00",
        location: invitation.location.venue,
        description: "",
        icon: "sparkles",
      },
    ]);
  };

  const updateEvent = (id: string, patch: Partial<WeddingEvent>, key?: string) =>
    setEvents(events.map((event) => (event.id === id ? { ...event, ...patch } : event)), key);

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= events.length) return;
    const next = [...events];
    [next[index], next[target]] = [next[target], next[index]];
    setEvents(next);
  };

  return (
    <div className="space-y-3">
      {events.length === 0 && (
        <p className="rounded-2xl border border-dashed border-black/15 bg-white/60 p-5 text-center text-[11px] leading-5 text-ink/45">
          No ceremonies yet. Add the blessing ceremony, procession, reception — anything you
          wish to share.
        </p>
      )}

      {events.map((event, index) => (
        <div key={event.id} className="rounded-2xl border border-black/[0.06] bg-white p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink/40">
              Ceremony {index + 1}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => move(index, -1)}
                disabled={index === 0}
                className="flex h-6 w-6 items-center justify-center rounded-md border border-black/10 text-ink/50 disabled:opacity-25"
                aria-label="Move ceremony up"
              >
                <ArrowUp className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => move(index, 1)}
                disabled={index === events.length - 1}
                className="flex h-6 w-6 items-center justify-center rounded-md border border-black/10 text-ink/50 disabled:opacity-25"
                aria-label="Move ceremony down"
              >
                <ArrowDown className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Remove this ceremony?")) {
                    setEvents(events.filter((item) => item.id !== event.id));
                  }
                }}
                className="flex h-6 w-6 items-center justify-center rounded-md border border-wine-100 text-wine-700 hover:bg-wine-50"
                aria-label="Remove ceremony"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </div>

          <div className="mt-3 space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <Field label="Name (English)">
                <TextInput
                  value={event.title}
                  onChange={(value) => updateEvent(event.id, { title: value }, `${event.id}.title`)}
                  maxLength={120}
                />
              </Field>
              <Field label="Name (Khmer)">
                <TextInput
                  value={event.titleKm}
                  onChange={(value) => updateEvent(event.id, { titleKm: value }, `${event.id}.titleKm`)}
                  maxLength={120}
                  placeholder="ពិធីចម្រើនពរ"
                />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Date">
                <TextInput
                  type="date"
                  value={event.date}
                  onChange={(value) => updateEvent(event.id, { date: value }, `${event.id}.date`)}
                />
              </Field>
              <Field label="Time">
                <TextInput
                  type="time"
                  value={event.time}
                  onChange={(value) => updateEvent(event.id, { time: value }, `${event.id}.time`)}
                />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Location">
                <TextInput
                  value={event.location}
                  onChange={(value) => updateEvent(event.id, { location: value }, `${event.id}.location`)}
                  maxLength={240}
                />
              </Field>
              <Field label="Icon">
                <SelectInput
                  value={event.icon}
                  onChange={(value) => updateEvent(event.id, { icon: value })}
                  options={EVENT_ICON_OPTIONS}
                />
              </Field>
            </div>
            <Field label="Description">
              <TextArea
                value={event.description}
                onChange={(value) => updateEvent(event.id, { description: value }, `${event.id}.description`)}
                rows={2}
                maxLength={500}
              />
            </Field>
          </div>
        </div>
      ))}

      <button type="button" onClick={addEvent} className="btn-outline w-full !py-2.5 !text-xs">
        <Plus className="h-3.5 w-3.5" /> Add a ceremony
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Photos
// ---------------------------------------------------------------------------

const GALLERY_LAYOUTS: { value: GalleryLayout; label: string; description: string }[] = [
  { value: "masonry", label: "Masonry", description: "Flowing columns" },
  { value: "grid", label: "Grid", description: "Even squares" },
  { value: "slideshow", label: "Slideshow", description: "One large frame" },
  { value: "carousel", label: "Carousel", description: "Swipe sideways" },
  { value: "cinematic", label: "Cinematic", description: "Full-width film stills" },
];

function PhotosPanel({ invitation, update }: PanelProps) {
  return (
    <div className="space-y-3">
      <PanelSection title="Gallery photographs" description="Upload your own photographs. Drag to reorder, star one as the cover.">
        <PhotoManager
          photos={invitation.photos}
          coverPhoto={invitation.coverPhoto}
          onChange={(photos) => update({ photos })}
          onSetCover={(url) => update({ coverPhoto: url })}
        />
      </PanelSection>

      <PanelSection title="Gallery layout">
        <OptionCards
          value={invitation.galleryLayout}
          onChange={(layout) => update({ galleryLayout: layout })}
          options={GALLERY_LAYOUTS}
        />
      </PanelSection>

      <PanelSection title="Feature images">
        <ImageUpload
          label="Cover photograph"
          value={invitation.coverPhoto}
          onChange={(url) => update({ coverPhoto: url })}
          aspect="wide"
          hint="Appears behind your names on the opening screen. Leave empty to use the template artwork."
        />
        <ImageUpload
          label="Thank-you photograph"
          value={invitation.thankYouPhoto}
          onChange={(url) => update({ thankYouPhoto: url })}
          aspect="wide"
          hint="Softly faded behind the closing message."
        />
      </PanelSection>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Music
// ---------------------------------------------------------------------------

function MusicPanel({ invitation, update }: PanelProps) {
  return (
    <div className="space-y-3">
      <PanelSection title="Background music" description="Upload your song. Guests hear it after tapping “Open invitation”.">
        <MusicManager
          music={invitation.music}
          onChange={(music) => update({ music })}
        />
      </PanelSection>
      <div className="rounded-2xl border border-gold-400/25 bg-gold-50/60 p-4 text-[11px] leading-5 text-ink/55">
        <p className="font-semibold text-ink/75">Why an “Open invitation” screen?</p>
        <p className="mt-1">
          Modern browsers block sound until a visitor interacts with the page. The cover screen
          gives them a beautiful way to begin — and lets your music start reliably.
        </p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Colours
// ---------------------------------------------------------------------------

function ColorsPanel({ invitation, update }: PanelProps) {
  const theme = invitation.theme;
  const setTheme = (patch: Partial<typeof theme>, key: string) =>
    update({ theme: { ...theme, ...patch } }, key);

  const applyPalette = (templateId: TemplateId) => {
    const template = getTemplate(templateId);
    update({
      theme: {
        ...theme,
        primary: template.theme.primary,
        secondary: template.theme.secondary,
        background: template.theme.background,
        surface: template.theme.surface,
        ink: template.theme.ink,
        accentText: template.theme.accentText,
      },
    });
  };

  return (
    <div className="space-y-3">
      <PanelSection title="Palette presets" description="Start from a curated Khmer palette, then fine-tune.">
        <div className="grid grid-cols-3 gap-2">
          {TEMPLATES.map((template) => (
            <button
              key={template.id}
              type="button"
              onClick={() => applyPalette(template.id)}
              className="rounded-xl border border-black/[0.07] bg-white p-2 text-left transition hover:border-gold-400"
            >
              <span className="flex gap-1">
                {template.swatches.map((colour) => (
                  <span
                    key={colour}
                    className="h-5 flex-1 rounded-full border border-black/5"
                    style={{ backgroundColor: colour }}
                  />
                ))}
              </span>
              <span className="mt-1.5 block truncate text-[9px] font-semibold text-ink/60">
                {template.name}
              </span>
            </button>
          ))}
        </div>
      </PanelSection>

      <PanelSection title="Colours">
        <div className="grid grid-cols-2 gap-x-3 gap-y-3">
          <ColorField label="Gold / accent" value={theme.primary} onChange={(value) => setTheme({ primary: value }, "theme.primary")} />
          <ColorField label="Secondary" value={theme.secondary} onChange={(value) => setTheme({ secondary: value }, "theme.secondary")} />
          <ColorField label="Background" value={theme.background} onChange={(value) => setTheme({ background: value }, "theme.background")} />
          <ColorField label="Card surface" value={theme.surface} onChange={(value) => setTheme({ surface: value }, "theme.surface")} />
          <ColorField label="Body text" value={theme.ink} onChange={(value) => setTheme({ ink: value }, "theme.ink")} />
          <ColorField label="Text on background" value={theme.accentText} onChange={(value) => setTheme({ accentText: value }, "theme.accentText")} />
        </div>
        <p className="text-[10px] leading-4 text-ink/40">
          Tip: keep the text-on-background colour light for dark backgrounds, and dark for light
          backgrounds.
        </p>
      </PanelSection>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Typography
// ---------------------------------------------------------------------------

function TypographyPanel({ invitation, update }: PanelProps) {
  const theme = invitation.theme;
  const headingFonts: { value: typeof theme.headingFont; label: string; description: string }[] = [
    { value: "serif", label: "Cormorant", description: "Elegant editorial serif" },
    { value: "khmer-serif", label: "Noto Serif Khmer", description: "Classic Khmer serif" },
    { value: "koulen", label: "Koulen", description: "Bold Khmer display" },
    { value: "sans", label: "Inter", description: "Clean modern sans" },
  ];
  const bodyFonts: { value: typeof theme.bodyFont; label: string; description: string }[] = [
    { value: "serif", label: "Cormorant", description: "Romantic serif" },
    { value: "sans", label: "Inter + Noto Sans Khmer", description: "Clear & readable" },
    { value: "khmer-serif", label: "Noto Serif Khmer", description: "Traditional Khmer" },
  ];

  return (
    <div className="space-y-3">
      <PanelSection title="Heading font" description="Used for names, titles and numbers.">
        <OptionCards
          value={theme.headingFont}
          onChange={(value) => update({ theme: { ...theme, headingFont: value } })}
          options={headingFonts}
        />
      </PanelSection>

      <PanelSection title="Body font" description="Used for descriptions and messages.">
        <OptionCards
          value={theme.bodyFont}
          onChange={(value) => update({ theme: { ...theme, bodyFont: value } })}
          options={bodyFonts}
        />
      </PanelSection>

      <PanelSection title="Live specimen">
        <div
          className="rounded-2xl border border-black/[0.06] p-4 text-center"
          style={{ backgroundColor: theme.background, color: theme.accentText }}
        >
          <p className="text-[9px] font-semibold uppercase tracking-[0.3em]" style={{ color: theme.primary }}>
            Save the date
          </p>
          <p
            className="mt-2 text-2xl leading-tight"
            style={{
              fontFamily:
                theme.headingFont === "serif"
                  ? "'Cormorant Garamond', 'Noto Serif Khmer', serif"
                  : theme.headingFont === "koulen"
                    ? "Koulen, 'Noto Sans Khmer', sans-serif"
                    : theme.headingFont === "sans"
                      ? "Inter, 'Noto Sans Khmer', sans-serif"
                      : "'Noto Serif Khmer', 'Battambang', serif",
            }}
          >
            Sok Dara &amp; Srey Neang
          </p>
          <p className="font-khmer mt-1 text-sm leading-8" style={{ color: theme.accentText }}>
            សុខ ដារ៉ា និង ស្រី នាង
          </p>
        </div>
        <p className="text-[10px] leading-4 text-ink/40">
          Khmer text always falls back to a Khmer font, so it renders correctly with every
          heading choice.
        </p>
      </PanelSection>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Animations
// ---------------------------------------------------------------------------

function AnimationsPanel({ invitation, update }: PanelProps) {
  const animations = invitation.animations;
  const setAnimations = (patch: Partial<typeof animations>, key?: string) =>
    update({ animations: { ...animations, ...patch } }, key);

  return (
    <div className="space-y-3">
      <PanelSection title="Motion">
        <Toggle
          checked={animations.enabled}
          onChange={(enabled) => setAnimations({ enabled })}
          label="Enable entrance animations"
          description="Sections and the cover gently fade in as guests scroll."
        />
        <Field label="Animation style">
          <OptionCards
            value={animations.style}
            onChange={(style: AnimationStyle) => setAnimations({ style })}
            options={[
              { value: "soft", label: "Soft", description: "Quiet fade & rise" },
              { value: "cinematic", label: "Cinematic", description: "Slow, filmic reveals" },
              { value: "playful", label: "Playful", description: "Light and lively" },
            ]}
          />
        </Field>
        <Field label="Speed">
          <OptionCards
            columns={3}
            value={animations.speed}
            onChange={(speed: AnimationSpeed) => setAnimations({ speed })}
            options={[
              { value: "slow", label: "Slow" },
              { value: "normal", label: "Normal" },
              { value: "fast", label: "Fast" },
            ]}
          />
        </Field>
      </PanelSection>

      <PanelSection title="Decorative motion" description="Subtle elements that bring the cover to life.">
        <Toggle
          checked={animations.petals}
          onChange={(petals) => setAnimations({ petals })}
          label="Floating petals"
          description="Soft petals drift across the cover and closing section."
        />
        <Toggle
          checked={animations.goldDust}
          onChange={(goldDust) => setAnimations({ goldDust })}
          label="Golden dust"
          description="Tiny gold sparkles glow gently around the cover."
        />
      </PanelSection>

      <p className="rounded-2xl border border-black/[0.06] bg-white/70 p-3.5 text-[10px] leading-4 text-ink/45">
        Animations are always disabled automatically for guests who prefer reduced motion on
        their device.
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Language & messages
// ---------------------------------------------------------------------------

const LANGUAGE_HINTS: Record<Language, { label: string; placeholder: string }> = {
  km: { label: "Khmer · ភាសាខ្មែរ", placeholder: "សរសេរសារអញ្ជើញជាភាសាខ្មែរ…" },
  en: { label: "English", placeholder: "Write your invitation message in English…" },
  zh: { label: "Chinese · 中文", placeholder: "用中文写下您的邀请…" },
};

function LanguagePanel({ invitation, update }: PanelProps) {
  const setMessage = (language: Language, value: string) =>
    update({ messages: { ...invitation.messages, [language]: value } }, `messages.${language}`);

  return (
    <div className="space-y-3">
      <PanelSection title="Default language" description="Guests can switch language on the invitation at any time.">
        <div className="grid grid-cols-3 gap-2">
          {LANGUAGE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => update({ language: option.value })}
              className={`rounded-xl border px-3 py-2.5 text-[11px] font-semibold transition ${
                invitation.language === option.value
                  ? "border-gold-500 bg-gold-50 text-ink"
                  : "border-black/10 bg-white text-ink/50 hover:border-ink/25"
              }`}
              aria-pressed={invitation.language === option.value}
            >
              {option.label}
            </button>
          ))}
        </div>
      </PanelSection>

      {(["km", "en", "zh"] as Language[]).map((language) => (
        <PanelSection key={language} title={LANGUAGE_HINTS[language].label}>
          <TextArea
            value={invitation.messages[language]}
            onChange={(value) => setMessage(language, value)}
            rows={5}
            maxLength={4000}
            placeholder={LANGUAGE_HINTS[language].placeholder}
            id={`message-${language}`}
          />
          <div className="flex items-center justify-between">
            <span className="text-[9px] text-ink/35">{invitation.messages[language].length} / 4000</span>
            <button
              type="button"
              onClick={() =>
                setMessage(
                  language,
                  DEFAULT_MESSAGES[language](invitation.groom.name, invitation.bride.name),
                )
              }
              className="text-[9px] font-semibold text-gold-800 hover:underline"
            >
              Insert default wording
            </button>
          </div>
        </PanelSection>
      ))}

      <p className="rounded-2xl border border-black/[0.06] bg-white/70 p-3.5 text-[10px] leading-4 text-ink/45">
        Names and personal details are never translated automatically. Edit the Khmer names in
        the Couple section.
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// RSVP
// ---------------------------------------------------------------------------

function RsvpPanel({ invitation, update }: PanelProps) {
  const rsvp = invitation.rsvp;
  const setRsvp = (patch: Partial<typeof rsvp>, key?: string) =>
    update({ rsvp: { ...rsvp, ...patch } }, key);

  return (
    <div className="space-y-3">
      <PanelSection title="RSVP form">
        <Toggle
          checked={rsvp.enabled}
          onChange={(enabled) => setRsvp({ enabled })}
          label="Accept RSVP responses"
          description="Guests can respond directly on the invitation."
        />
        <Toggle
          checked={rsvp.allowPlusOnes}
          onChange={(allowPlusOnes) => setRsvp({ allowPlusOnes })}
          label="Allow guests to bring others"
          description="Guests choose how many people are attending."
        />
        {rsvp.allowPlusOnes && (
          <Field label="Maximum guests per response" htmlFor="max-attendees">
            <TextInput
              id="max-attendees"
              type="number"
              min={1}
              max={20}
              value={rsvp.maxAttendees}
              onChange={(value) =>
                setRsvp({ maxAttendees: Math.min(20, Math.max(1, Number(value) || 1)) }, "rsvp.max")
              }
            />
          </Field>
        )}
        <Toggle
          checked={rsvp.phoneRequired}
          onChange={(phoneRequired) => setRsvp({ phoneRequired })}
          label="Require a phone number"
        />
        <Field label="Thank-you note shown after responding" htmlFor="rsvp-thanks">
          <TextArea
            id="rsvp-thanks"
            value={rsvp.thankYou}
            onChange={(value) => setRsvp({ thankYou: value }, "rsvp.thanks")}
            rows={3}
            maxLength={600}
          />
        </Field>
      </PanelSection>

      <Link
        href={`/dashboard/invitations/${invitation.id}/guests`}
        className="btn-outline w-full !py-2.5 !text-xs"
      >
        <Users className="h-3.5 w-3.5" /> Open guest list &amp; responses
      </Link>
    </div>
  );
}

// ---------------------------------------------------------------------------
// QR & gifts
// ---------------------------------------------------------------------------

function QrPanel({ invitation, update }: PanelProps) {
  const [origin, setOrigin] = useState("");
  useEffect(() => {
    setOrigin(process.env.NEXT_PUBLIC_SITE_URL || window.location.origin);
  }, []);
  const url = `${origin.replace(/\/$/, "")}/invitation/${invitation.slug || ""}`;

  return (
    <div className="space-y-3">
      <PanelSection title="Invitation QR code">
        <Toggle
          checked={invitation.qr.showInvitationQr}
          onChange={(showInvitationQr) => update({ qr: { ...invitation.qr, showInvitationQr } })}
          label="Show an invitation QR code"
          description="Guests can scan it from another phone to open your invitation."
        />
        {invitation.qr.showInvitationQr && (
          <div className="flex flex-col items-center rounded-2xl border border-black/[0.06] bg-[#faf7f1] p-4">
            <div className="rounded-xl bg-white p-2.5 shadow-sm">
              <QrPreview
                value={url || "https://khmervows.com"}
                size={144}
                bgColor="#ffffff"
                fgColor="#241a10"
                level="M"
                marginSize={2}
              />
            </div>
            <p className="mt-2 max-w-full truncate text-[9px] text-ink/40">{url}</p>
          </div>
        )}
      </PanelSection>

      <PanelSection
        title="Wedding gift QR (optional)"
        description="Upload a payment QR image (for example ABA, ACLEDA or Wing). It appears beside your invitation QR."
      >
        <ImageUpload
          label="Payment QR image"
          kind="payment"
          value={invitation.qr.paymentImage}
          onChange={(paymentImage) => update({ qr: { ...invitation.qr, paymentImage } })}
          aspect="square"
          hint="JPG, PNG or WEBP up to 4 MB."
        />
        <Field label="Gift label" htmlFor="qr-label">
          <TextInput
            id="qr-label"
            value={invitation.qr.paymentLabel}
            onChange={(value) => update({ qr: { ...invitation.qr, paymentLabel: value } }, "qr.label")}
            maxLength={160}
            placeholder="Wedding gift · ABA Bank"
          />
        </Field>
      </PanelSection>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Publish
// ---------------------------------------------------------------------------

function PublishPanel({ invitation, update, saveNow }: PanelProps) {
  const router = useRouter();
  const [origin, setOrigin] = useState("");
  const [busy, setBusy] = useState<"publish" | "unpublish" | "delete" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setOrigin(process.env.NEXT_PUBLIC_SITE_URL || window.location.origin);
  }, []);

  const shareUrl = `${origin.replace(/\/$/, "")}/invitation/${invitation.slug}`;
  const isPublished = invitation.status === "published";

  const checks = [
    { label: "Invitation title", ok: invitation.title.trim().length > 0, required: true },
    { label: "Groom & bride names", ok: invitation.groom.name.trim().length > 0 && invitation.bride.name.trim().length > 0, required: true },
    { label: "Wedding date & time", ok: invitation.weddingDate.length >= 10, required: true },
    { label: "Valid invitation link", ok: isValidSlug(invitation.slug), required: true },
    { label: "Venue and address", ok: Boolean(invitation.location.venue || invitation.location.address), required: false },
    { label: "Photo gallery", ok: invitation.photos.length > 0, required: false },
    { label: "Background music", ok: Boolean(invitation.music?.url), required: false },
    { label: "RSVP enabled", ok: invitation.rsvp.enabled, required: false },
  ];
  const ready = checks.filter((check) => check.required).every((check) => check.ok);

  const publish = async () => {
    setError(null);
    setBusy("publish");
    try {
      const saved = await saveNow();
      if (!saved) {
        setError("Please fix the unsaved changes before publishing.");
        return;
      }
      const response = await fetch(`/api/invitations/${invitation.id}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "published" }),
      });
      const data = (await response.json()) as {
        invitation?: { status: "published"; publishedAt: string | null };
        error?: string;
      };
      if (!response.ok || !data.invitation) {
        setError(data.error ?? "The invitation could not be published.");
        return;
      }
      update({ status: data.invitation.status, publishedAt: data.invitation.publishedAt });
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  const unpublish = async () => {
    setError(null);
    setBusy("unpublish");
    try {
      const response = await fetch(`/api/invitations/${invitation.id}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "draft" }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "The invitation could not be unpublished.");
        return;
      }
      update({ status: "draft", publishedAt: null });
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(shareUrl).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const remove = async () => {
    if (!window.confirm("Delete this invitation permanently, including its photos, music and RSVP responses?")) return;
    setBusy("delete");
    try {
      const response = await fetch(`/api/invitations/${invitation.id}`, { method: "DELETE" });
      if (!response.ok) {
        setError("The invitation could not be deleted.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-3">
      <PanelSection title="Status">
        <div
          className={`rounded-2xl border p-4 ${
            isPublished ? "border-emerald-200 bg-emerald-50/70" : "border-amber-200 bg-amber-50/70"
          }`}
        >
          <p className="flex items-center gap-2 text-xs font-semibold text-ink">
            <span className={`h-2 w-2 rounded-full ${isPublished ? "bg-emerald-500" : "bg-amber-500"}`} />
            {isPublished ? "Published — live for guests" : "Draft — only visible to you"}
          </p>
          {isPublished ? (
            <div className="mt-3 space-y-2">
              <p className="truncate rounded-lg bg-white/70 px-2.5 py-2 font-mono text-[9px] text-ink/50">{shareUrl}</p>
              <div className="flex gap-2">
                <Link
                  href={`/invitation/${invitation.slug}`}
                  target="_blank"
                  className="btn-primary flex-1 !px-3 !py-2 !text-[10px]"
                >
                  <ExternalLink className="h-3 w-3" /> Open live invitation
                </Link>
                <button type="button" onClick={copyLink} className="btn-outline !px-3 !py-2 !text-[10px]">
                  {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <a
                  href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent("You are warmly invited to our wedding.")}`}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-white px-2.5 py-1 text-[9px] font-medium text-ink/60 hover:text-ink"
                >
                  <Send className="h-3 w-3" /> Telegram
                </a>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`You are warmly invited to our wedding. ${shareUrl}`)}`}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-white px-2.5 py-1 text-[9px] font-medium text-ink/60 hover:text-ink"
                >
                  <MessageCircle className="h-3 w-3" /> WhatsApp
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-white px-2.5 py-1 text-[9px] font-medium text-ink/60 hover:text-ink"
                >
                  <Facebook className="h-3 w-3" /> Facebook
                </a>
              </div>
            </div>
          ) : (
            <p className="mt-1.5 text-[11px] leading-5 text-ink/50">
              Publishing creates your public link. Your latest edits are saved first.
            </p>
          )}
        </div>

        {isPublished ? (
          <button
            type="button"
            onClick={unpublish}
            disabled={busy !== null}
            className="btn-outline w-full !py-2.5 !text-xs"
          >
            {busy === "unpublish" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Unpublish (return to draft)
          </button>
        ) : (
          <button
            type="button"
            onClick={publish}
            disabled={busy !== null || !ready}
            className="btn-gold w-full !py-3 !text-xs"
          >
            {busy === "publish" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Publish invitation
          </button>
        )}
        {error && (
          <p className="flex items-start gap-1.5 rounded-lg bg-wine-50 px-3 py-2 text-[10px] leading-4 text-wine-700">
            <TriangleAlert className="mt-0.5 h-3 w-3 shrink-0" /> {error}
          </p>
        )}
      </PanelSection>

      <PanelSection title="Publish checklist">
        <ul className="space-y-2">
          {checks.map((check) => (
            <li key={check.label} className="flex items-center gap-2 text-[11px]">
              <span
                className={`flex h-4 w-4 items-center justify-center rounded-full ${
                  check.ok ? "bg-emerald-100 text-emerald-700" : check.required ? "bg-wine-100 text-wine-700" : "bg-black/[0.06] text-ink/30"
                }`}
              >
                <Check className="h-2.5 w-2.5" />
              </span>
              <span className={check.ok ? "text-ink/65" : "text-ink/40"}>
                {check.label}
                {!check.required && <span className="ml-1 text-[9px] text-ink/30">optional</span>}
              </span>
            </li>
          ))}
        </ul>
      </PanelSection>

      <div className="rounded-2xl border border-wine-200/60 bg-wine-50/40 p-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-wine-700">Danger zone</p>
        <p className="mt-1 text-[10px] leading-4 text-ink/45">
          Deleting removes the invitation, its guest list and every RSVP response.
        </p>
        <button
          type="button"
          onClick={remove}
          disabled={busy !== null}
          className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-wine-200 bg-white px-3.5 py-2 text-[10px] font-semibold text-wine-700 hover:bg-wine-50"
        >
          {busy === "delete" ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
          Delete invitation
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Dispatcher
// ---------------------------------------------------------------------------

export function PanelContent(props: PanelProps) {
  switch (props.category) {
    case "general":
      return <GeneralPanel {...props} />;
    case "couple":
      return <CouplePanel {...props} />;
    case "datetime":
      return <DateTimePanel {...props} />;
    case "location":
      return <LocationPanel {...props} />;
    case "program":
      return <ProgramPanel {...props} />;
    case "photos":
      return <PhotosPanel {...props} />;
    case "music":
      return <MusicPanel {...props} />;
    case "colors":
      return <ColorsPanel {...props} />;
    case "typography":
      return <TypographyPanel {...props} />;
    case "animations":
      return <AnimationsPanel {...props} />;
    case "language":
      return <LanguagePanel {...props} />;
    case "rsvp":
      return <RsvpPanel {...props} />;
    case "qr":
      return <QrPanel {...props} />;
    case "publish":
      return <PublishPanel {...props} />;
    case "sections":
      return (
        <SectionsPanel
          sections={props.invitation.sections}
          onChange={(sections) => props.update({ sections })}
        />
      );
    default:
      return null;
  }
}

export type { EditorUpdate };
export type { PanelProps };
