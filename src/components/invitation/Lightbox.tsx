"use client";

import { useCallback, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { GalleryPhoto } from "@/types/invitation";
import type { InvitationCopy } from "@/lib/i18n";

interface LightboxProps {
  photos: GalleryPhoto[];
  index: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
  copy: InvitationCopy;
}

export function Lightbox({ photos, index, onClose, onNavigate, copy }: LightboxProps) {
  const ordered = [...photos].sort((a, b) => a.order - b.order);
  const open = index !== null && ordered.length > 0;

  const next = useCallback(() => {
    if (index === null) return;
    onNavigate((index + 1) % ordered.length);
  }, [index, onNavigate, ordered.length]);

  const previous = useCallback(() => {
    if (index === null) return;
    onNavigate((index - 1 + ordered.length) % ordered.length);
  }, [index, onNavigate, ordered.length]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") next();
      if (event.key === "ArrowLeft") previous();
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, next, previous, onClose]);

  const photo = index !== null ? ordered[index] : null;

  return (
    <AnimatePresence>
      {open && photo && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={copy.photos}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[90] flex flex-col bg-[#0c0806]/95 backdrop-blur-sm"
          onClick={onClose}
        >
          <div className="flex items-center justify-between px-4 py-4 text-white/70 sm:px-6">
            <span className="text-[11px] uppercase tracking-[0.28em]">
              {index! + 1} / {ordered.length}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.close}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:border-white/40 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative flex flex-1 items-center justify-center px-3 pb-4 sm:px-16">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                previous();
              }}
              aria-label={copy.previous}
              className="absolute left-2 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/30 text-white/80 transition hover:bg-black/50 sm:left-5"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <motion.img
              key={photo.id}
              src={photo.url}
              alt={photo.caption || "Wedding photograph"}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              onClick={(event) => event.stopPropagation()}
              className="max-h-[76vh] max-w-full rounded-lg object-contain shadow-2xl"
            />

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                next();
              }}
              aria-label={copy.next}
              className="absolute right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/30 text-white/80 transition hover:bg-black/50 sm:right-5"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {photo.caption && (
            <p className="pb-6 text-center text-xs tracking-wide text-white/60">{photo.caption}</p>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
