"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Globe2 } from "lucide-react";
import type { Invitation, Language } from "@/types/invitation";
import { getCopy, LANGUAGE_OPTIONS } from "@/lib/i18n";
import { invitationThemeVars, templateFor } from "@/lib/invitation-theme";
import { cn } from "@/lib/utils";
import { InvitationSectionView } from "@/components/invitation/Sections";
import { EntranceGate } from "@/components/invitation/EntranceGate";
import { MusicPlayer } from "@/components/invitation/MusicPlayer";
import { Lightbox } from "@/components/invitation/Lightbox";

interface InvitationExperienceProps {
  invitation: Invitation;
  mode: "public" | "preview";
  className?: string;
  /** The editor renders its own contained music player over the preview frame. */
  showMusicPlayer?: boolean;
}

const SPEEDS = { slow: 1.05, normal: 0.72, fast: 0.45 } as const;

export function InvitationExperience({
  invitation,
  mode,
  className,
  showMusicPlayer = true,
}: InvitationExperienceProps) {
  const template = templateFor(invitation);
  const reduceMotion = useReducedMotion();
  const [language, setLanguage] = useState<Language>(invitation.language);
  const [entered, setEntered] = useState(mode === "preview");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [shareUrl, setShareUrl] = useState("");

  const copy = useMemo(() => getCopy(language), [language]);

  useEffect(() => {
    setLanguage(invitation.language);
  }, [invitation.language]);

  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
    setShareUrl(`${base.replace(/\/$/, "")}/invitation/${invitation.slug}`);
  }, [invitation.slug]);

  useEffect(() => {
    if (mode !== "public") return;
    const key = `kv_visit_${invitation.id}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // storage can be blocked in private mode — still count the visit
    }
    void fetch("/api/visits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: invitation.slug }),
      keepalive: true,
    }).catch(() => undefined);
  }, [mode, invitation.id, invitation.slug]);

  const orderedSections = [...invitation.sections]
    .filter((section) => section.isVisible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const animate = invitation.animations.enabled && !reduceMotion && mode === "public";
  const duration = SPEEDS[invitation.animations.speed] ?? SPEEDS.normal;

  return (
    <div
      className={cn("invite-surface @container relative", className)}
      style={invitationThemeVars(invitation)}
      lang={language}
    >
      <div className={cn("relative", mode === "public" && !entered && "max-h-screen overflow-hidden")}>
        {orderedSections.map((section) => {
          const content = (
            <InvitationSectionView
              invitation={invitation}
              template={template}
              language={language}
              copy={copy}
              section={section}
              onOpenPhoto={setLightboxIndex}
              preview={mode === "preview"}
              shareUrl={shareUrl}
            />
          );

          if (!animate || section.type === "cover") {
            return <div key={section.id}>{content}</div>;
          }

          return (
            <motion.div
              key={section.id}
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration, ease: [0.22, 1, 0.36, 1] }}
            >
              {content}
            </motion.div>
          );
        })}
      </div>

      {mode === "public" && (
        <AnimatePresence>
          {!entered && (
            <EntranceGate
              invitation={invitation}
              template={template}
              language={language}
              copy={copy}
              onEnter={() => setEntered(true)}
            />
          )}
        </AnimatePresence>
      )}

      {entered && (
        <div
          className={cn(
            "z-40 flex items-center gap-1 rounded-full border p-1 shadow-lg backdrop-blur-xl",
            mode === "preview"
              ? "absolute right-3 top-3"
              : "fixed right-4 top-4 sm:right-6 sm:top-6",
          )}
          style={{
            backgroundColor: `${invitation.theme.surface}d9`,
            borderColor: `${invitation.theme.primary}4d`,
            color: invitation.theme.ink,
          }}
          role="group"
          aria-label="Invitation language"
        >
          <span className="pl-2 pr-1 opacity-40">
            <Globe2 className="h-3.5 w-3.5" />
          </span>
          {LANGUAGE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setLanguage(option.value)}
              className="rounded-full px-2.5 py-1.5 text-[10px] font-semibold transition"
              style={{
                backgroundColor: language === option.value ? invitation.theme.primary : "transparent",
                color: language === option.value ? "#241b0f" : "inherit",
              }}
              aria-pressed={language === option.value}
              title={option.label}
            >
              {option.short}
            </button>
          ))}
        </div>
      )}

      {showMusicPlayer && invitation.music?.url && (
        <MusicPlayer
          music={invitation.music}
          autoPlay={mode === "public" && entered}
          accent={invitation.theme.primary}
          surface={invitation.theme.surface}
          contained={mode === "preview"}
        />
      )}

      <Lightbox
        photos={invitation.photos}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
        copy={copy}
      />
    </div>
  );
}
