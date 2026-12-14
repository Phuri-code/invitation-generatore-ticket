import type { CSSProperties } from "react";
import type { Invitation } from "@/types/invitation";
import { getTemplate, type TemplateMeta } from "@/lib/templates";
import { cn } from "@/lib/utils";

const HEADING_FONTS: Record<string, string> = {
  serif: "'Cormorant Garamond', 'Noto Serif Khmer', 'Battambang', serif",
  sans: "Inter, 'Noto Sans Khmer', 'Battambang', sans-serif",
  "khmer-serif": "'Noto Serif Khmer', 'Cormorant Garamond', 'Battambang', serif",
  koulen: "Koulen, 'Noto Sans Khmer', 'Battambang', sans-serif",
};

const BODY_FONTS: Record<string, string> = {
  serif: "'Cormorant Garamond', 'Noto Serif Khmer', 'Battambang', serif",
  sans: "Inter, 'Noto Sans Khmer', 'Battambang', sans-serif",
  "khmer-serif": "'Noto Serif Khmer', 'Battambang', serif",
};

/** CSS custom properties consumed by the `.invite-*` utility classes. */
export function invitationThemeVars(invitation: Invitation): CSSProperties {
  const theme = invitation.theme;
  return {
    "--inv-bg": theme.background,
    "--inv-surface": theme.surface,
    "--inv-ink": theme.ink,
    "--inv-primary": theme.primary,
    "--inv-secondary": theme.secondary,
    "--inv-accent-text": theme.accentText,
    "--inv-heading-font": HEADING_FONTS[theme.headingFont] ?? HEADING_FONTS.serif,
    "--inv-body-font": BODY_FONTS[theme.bodyFont] ?? BODY_FONTS.sans,
  } as CSSProperties;
}

export function templateFor(invitation: Invitation): TemplateMeta {
  return getTemplate(invitation.templateId);
}

/** An uploaded cover wins; otherwise the original theme artwork is used. */
export function coverArtwork(invitation: Invitation): string {
  if (invitation.coverPhoto) return invitation.coverPhoto;
  const artwork: Record<string, string> = {
    "royal-khmer": "/images/demo/cover.svg",
    "luxury-floral": "/images/demo/gallery-3.svg",
    "modern-minimal": "/images/demo/groom.svg",
    "pink-romance": "/images/demo/bride.svg",
    "royal-purple": "/images/demo/gallery-4.svg",
    cinematic: "/images/demo/hero.svg",
  };
  return artwork[invitation.templateId] ?? "/images/demo/cover.svg";
}

export function sectionWrapperClass(language: string): string {
  return cn("relative px-5 sm:px-8", language === "km" ? "font-khmer" : "");
}

export function displayName(name: string, nameKm: string, language: string): string {
  if (language === "km" && nameKm.trim()) return nameKm;
  return name;
}

export function portraitFor(person: { photo?: string }, fallback: string): string {
  return person.photo || fallback;
}
