"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Heart, Music4 } from "lucide-react";
import type { Invitation, Language } from "@/types/invitation";
import type { TemplateMeta } from "@/lib/templates";
import type { InvitationCopy } from "@/lib/i18n";
import { coverArtwork, displayName } from "@/lib/invitation-theme";
import { formatWeddingDate, formatWeddingTime } from "@/lib/utils";
import { GoldDivider, GoldDust, LotusMark, PetalField } from "@/components/decorations/Khmer";

interface EntranceGateProps {
  invitation: Invitation;
  template: TemplateMeta;
  language: Language;
  copy: InvitationCopy;
  onEnter: () => void;
}

/**
 * A deliberate, elegant cover screen. It also gives browsers the user gesture
 * required before audio playback can begin.
 */
export function EntranceGate({ invitation, template, language, copy, onEnter }: EntranceGateProps) {
  const groom = displayName(invitation.groom.name, invitation.groom.nameKm, language);
  const bride = displayName(invitation.bride.name, invitation.bride.nameKm, language);
  const date = formatWeddingDate(invitation.weddingDate, invitation.timezone, language);
  const time = formatWeddingTime(invitation.weddingDate, invitation.timezone);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  const light = (() => {
    const value = invitation.theme.background.replace("#", "");
    if (value.length !== 6) return false;
    const [r, g, b] = [0, 2, 4].map((offset) => parseInt(value.slice(offset, offset + 2), 16) / 255);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.62;
  })();

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.015 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[70] overflow-hidden"
      style={{ backgroundColor: invitation.theme.background }}
    >
      <img
        src={coverArtwork(invitation)}
        alt=""
        className="absolute inset-0 h-full w-full scale-105 object-cover"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0"
        style={{
          background: light
            ? `radial-gradient(110% 90% at 50% 40%, ${invitation.theme.background}66 0%, ${invitation.theme.background}f0 100%)`
            : `radial-gradient(110% 90% at 50% 40%, ${invitation.theme.background}cc 0%, ${invitation.theme.background}fa 100%)`,
        }}
      />
      <div className="absolute inset-0 khmer-pattern opacity-[0.12]" />
      {invitation.animations.enabled && invitation.animations.petals && (
        <PetalField color={`${invitation.theme.primary}99`} />
      )}
      {invitation.animations.enabled && invitation.animations.goldDust && (
        <GoldDust color={invitation.theme.primary} />
      )}

      <div className="relative flex h-full items-center justify-center px-5 py-8">
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full max-w-[400px] rounded-2xl border px-6 py-10 text-center shadow-2xl sm:px-10"
          style={{
            borderColor: `${invitation.theme.primary}77`,
            backgroundColor: `${invitation.theme.surface}f7`,
            color: invitation.theme.ink,
            outline: `1px solid ${invitation.theme.primary}33`,
            outlineOffset: "6px",
          }}
        >
          {[
            "left-2 top-2",
            "right-2 top-2 rotate-90",
            "bottom-2 right-2 rotate-180",
            "bottom-2 left-2 -rotate-90",
          ].map((position) => (
            <svg
              key={position}
              viewBox="0 0 60 60"
              className={`absolute h-8 w-8 ${position}`}
              style={{ color: invitation.theme.primary }}
              fill="none"
              aria-hidden="true"
            >
              <path d="M2 58V26C2 14 14 2 26 2h32" stroke="currentColor" strokeWidth="1" opacity=".7" />
              <path d="M14 46c0-8 5-14 13-17 2 9-2 16-9 19 7 0 11 3 12 8-7 1-13-3-16-10Z" stroke="currentColor" strokeWidth=".8" />
            </svg>
          ))}

          <span style={{ color: invitation.theme.primary }}>
            <LotusMark className="mx-auto h-10 w-10" />
          </span>
          <p className="mt-4 text-[8px] font-semibold uppercase tracking-[0.32em]" style={{ color: invitation.theme.primary }}>
            {template.coverEyebrow}
          </p>

          <h1 className="mt-4 font-display text-[clamp(1.9rem,7vw,2.7rem)] font-medium leading-[1.08]" style={{ fontFamily: "var(--inv-heading-font)" }}>
            <span className="block">{groom}</span>
            <span className="my-1.5 flex items-center justify-center gap-3 text-[0.45em]" style={{ color: invitation.theme.primary }}>
              <span className="h-px w-10 bg-current opacity-50" />
              <Heart className="h-4 w-4 fill-current" />
              <span className="h-px w-10 bg-current opacity-50" />
            </span>
            <span className="block">{bride}</span>
          </h1>

          <p className="mt-2 text-[9px] uppercase tracking-[0.24em] opacity-45">
            {invitation.groom.name} · {invitation.bride.name}
          </p>

          <GoldDivider className="mt-6" tone={invitation.theme.primary} />

          <p className="mt-5 font-display text-base" style={{ fontFamily: "var(--inv-heading-font)" }}>{date}</p>
          <p className="mt-1 text-[9px] uppercase tracking-[0.22em] opacity-50">
            {time}
            {invitation.location.venue ? ` · ${invitation.location.venue}` : ""}
          </p>

          <motion.button
            type="button"
            onClick={onEnter}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] shadow-lg"
            style={{ backgroundColor: invitation.theme.primary, color: "#221a0e" }}
          >
            {invitation.music?.url && <Music4 className="h-4 w-4" />}
            {copy.openInvitation}
          </motion.button>

          <p className="mt-4 text-[9px] tracking-wide opacity-35">{copy.scroll}</p>
        </motion.div>
      </div>
    </motion.div>
  );
}
