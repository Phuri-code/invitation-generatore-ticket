"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import type { GalleryLayout, GalleryPhoto } from "@/types/invitation";
import { cn } from "@/lib/utils";

interface GalleryProps {
  photos: GalleryPhoto[];
  layout: GalleryLayout;
  accent: string;
  onOpen: (index: number) => void;
}

function focalPosition(photo: GalleryPhoto): string {
  if (photo.focalPoint === "top") return "50% 0%";
  if (photo.focalPoint === "bottom") return "50% 100%";
  return "50% 50%";
}

export function Gallery({ photos, layout, accent, onOpen }: GalleryProps) {
  const ordered = [...photos].sort((a, b) => a.order - b.order);
  const [active, setActive] = useState(0);
  const trackRef = useRef<HTMLDivElement | null>(null);

  if (ordered.length === 0) {
    return (
      <p className="text-center text-sm opacity-50">
        Photographs will appear here once the couple uploads their favourites.
      </p>
    );
  }

  if (layout === "masonry") {
    return (
      <div className="columns-2 gap-3 @md:columns-3 @md:gap-4 [&>*]:mb-3 @md:[&>*]:mb-4">
        {ordered.map((photo, index) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => onOpen(index)}
            className="group relative block w-full break-inside-avoid overflow-hidden rounded-xl border border-black/[0.06] bg-black/5 text-left"
            style={{ borderColor: `${accent}33` }}
          >
            <img
              src={photo.url}
              alt={photo.caption || `Wedding photograph ${index + 1}`}
              loading="lazy"
              className={cn(
                "w-full object-cover transition duration-700 group-hover:scale-[1.03]",
                index % 5 === 0 ? "aspect-[3/4]" : index % 3 === 0 ? "aspect-square" : "aspect-[4/5]",
              )}
              style={{ objectPosition: focalPosition(photo) }}
            />
            <span className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
            {photo.caption && (
              <span className="absolute bottom-2.5 left-3 right-3 translate-y-1 text-[10px] font-medium text-white/90 opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
                {photo.caption}
              </span>
            )}
          </button>
        ))}
      </div>
    );
  }

  if (layout === "grid") {
    return (
      <div className="grid grid-cols-2 gap-2.5 @md:grid-cols-3 @md:gap-3">
        {ordered.map((photo, index) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => onOpen(index)}
            className="group relative aspect-square overflow-hidden rounded-xl border bg-black/5"
            style={{ borderColor: `${accent}33` }}
          >
            <img
              src={photo.url}
              alt={photo.caption || `Wedding photograph ${index + 1}`}
              loading="lazy"
              className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              style={{ objectPosition: focalPosition(photo) }}
            />
            <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition group-hover:bg-black/20 group-hover:opacity-100">
              <Expand className="h-4 w-4" />
            </span>
          </button>
        ))}
      </div>
    );
  }

  if (layout === "slideshow") {
    const photo = ordered[Math.min(active, ordered.length - 1)];
    return (
      <div className="relative mx-auto max-w-2xl">
        <button
          type="button"
          onClick={() => onOpen(active)}
          className="relative block w-full overflow-hidden rounded-2xl border"
          style={{ borderColor: `${accent}44` }}
        >
          <img
            src={photo.url}
            alt={photo.caption || "Wedding photograph"}
            className="aspect-[4/3] w-full object-cover transition duration-500"
            style={{ objectPosition: focalPosition(photo) }}
          />
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent px-5 pb-4 pt-16 text-left text-xs text-white/80">
            {photo.caption}
          </span>
        </button>
        <div className="mt-3 flex items-center justify-between">
          <button
            type="button"
            aria-label="Previous photograph"
            onClick={() => setActive((value) => (value - 1 + ordered.length) % ordered.length)}
            className="flex h-9 w-9 items-center justify-center rounded-full border transition hover:bg-white/40"
            style={{ borderColor: `${accent}55` }}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-1.5">
            {ordered.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Go to photograph ${index + 1}`}
                className="h-1.5 rounded-full transition-all"
                style={{
                  width: index === active ? 22 : 6,
                  backgroundColor: index === active ? accent : `${accent}55`,
                }}
              />
            ))}
          </div>
          <button
            type="button"
            aria-label="Next photograph"
            onClick={() => setActive((value) => (value + 1) % ordered.length)}
            className="flex h-9 w-9 items-center justify-center rounded-full border transition hover:bg-white/40"
            style={{ borderColor: `${accent}55` }}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  if (layout === "carousel") {
    return (
      <div className="relative">
        <div
          ref={trackRef}
          className="hide-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 @md:gap-4"
        >
          {ordered.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => onOpen(index)}
              className="relative w-[76%] shrink-0 snap-center overflow-hidden rounded-2xl border @md:w-[46%]"
              style={{ borderColor: `${accent}33` }}
            >
              <img
                src={photo.url}
                alt={photo.caption || `Wedding photograph ${index + 1}`}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
                style={{ objectPosition: focalPosition(photo) }}
              />
            </button>
          ))}
        </div>
        <div className="mt-3 flex justify-end gap-2">
          <button
            type="button"
            aria-label="Scroll gallery left"
            onClick={() => trackRef.current?.scrollBy({ left: -320, behavior: "smooth" })}
            className="flex h-9 w-9 items-center justify-center rounded-full border"
            style={{ borderColor: `${accent}55` }}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Scroll gallery right"
            onClick={() => trackRef.current?.scrollBy({ left: 320, behavior: "smooth" })}
            className="flex h-9 w-9 items-center justify-center rounded-full border"
            style={{ borderColor: `${accent}55` }}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  // Cinematic: full-width stacked frames.
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {ordered.map((photo, index) => (
        <button
          key={photo.id}
          type="button"
          onClick={() => onOpen(index)}
          className="group relative block w-full overflow-hidden rounded-2xl border"
          style={{ borderColor: `${accent}33` }}
        >
          <img
            src={photo.url}
            alt={photo.caption || `Wedding photograph ${index + 1}`}
            loading="lazy"
            className="aspect-[16/10] w-full object-cover transition duration-[1.2s] group-hover:scale-[1.02]"
            style={{ objectPosition: focalPosition(photo) }}
          />
          <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <span className="absolute bottom-4 left-5 text-left text-xs tracking-wide text-white/85">
            {photo.caption}
          </span>
        </button>
      ))}
    </div>
  );
}
