"use client";

import { useCallback, useDeferredValue, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  CloudOff,
  Eye,
  FileText,
  Heart,
  Images,
  Languages,
  Layers,
  ListOrdered,
  Loader2,
  MapPin,
  Monitor,
  Music4,
  Palette,
  QrCode,
  Redo2,
  Rocket,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Type,
  Undo2,
  Users,
} from "lucide-react";
import type { Invitation } from "@/types/invitation";
import { DEFAULT_MESSAGES, getTemplate } from "@/lib/templates";
import { defaultSections } from "@/lib/demo";
import { cn } from "@/lib/utils";
import { InvitationExperience } from "@/components/invitation/InvitationExperience";
import { MusicPlayer } from "@/components/invitation/MusicPlayer";
import { PanelContent } from "@/components/editor/panels";
import { CATEGORIES, categoryMeta } from "@/components/editor/categories";
import type { CategoryId } from "@/components/editor/types";

type SaveState = "saved" | "unsaved" | "saving" | "error";
type MobileView = "preview" | "sections" | "edit";
type Device = "desktop" | "mobile";

const GROUP_ORDER = ["Content", "Design", "Experience", "Publish"] as const;

const CATEGORY_ICONS: Record<CategoryId, typeof FileText> = {
  general: FileText,
  couple: Heart,
  datetime: CalendarDays,
  location: MapPin,
  program: ListOrdered,
  language: Languages,
  photos: Images,
  music: Music4,
  colors: Palette,
  typography: Type,
  animations: Sparkles,
  sections: Layers,
  rsvp: Users,
  qr: QrCode,
  publish: Rocket,
};

const RESETTABLE = new Set<CategoryId>([
  "general",
  "couple",
  "location",
  "program",
  "photos",
  "music",
  "colors",
  "typography",
  "animations",
  "language",
  "rsvp",
  "qr",
  "sections",
]);

/** Only editable content is sent to the server — never ownership or counters. */
function toPatch(invitation: Invitation) {
  return {
    title: invitation.title,
    slug: invitation.slug,
    templateId: invitation.templateId,
    language: invitation.language,
    weddingDate: invitation.weddingDate,
    timezone: invitation.timezone,
    groom: invitation.groom,
    bride: invitation.bride,
    hashtag: invitation.hashtag,
    coverPhoto: invitation.coverPhoto,
    thankYouPhoto: invitation.thankYouPhoto,
    messages: invitation.messages,
    seo: invitation.seo ?? { title: "", description: "" },
    theme: invitation.theme,
    music: invitation.music,
    animations: invitation.animations,
    galleryLayout: invitation.galleryLayout,
    location: invitation.location,
    events: invitation.events,
    photos: invitation.photos,
    sections: invitation.sections,
    rsvp: invitation.rsvp,
    qr: invitation.qr,
  };
}

export function EditorShell({ initialInvitation }: { initialInvitation: Invitation }) {
  const [invitation, setInvitation] = useState(initialInvitation);
  const invitationRef = useRef(initialInvitation);
  invitationRef.current = invitation;
  // Keep typing responsive: the heavy invitation preview catches up after input.
  const previewInvitation = useDeferredValue(invitation);

  const [category, setCategory] = useState<CategoryId>("general");
  const [mobileView, setMobileView] = useState<MobileView>("preview");
  const [device, setDevice] = useState<Device>("desktop");
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [, setHistoryVersion] = useState(0);

  const savedJsonRef = useRef(JSON.stringify(toPatch(initialInvitation)));
  const saveQueue = useRef<Promise<unknown>>(Promise.resolve());
  const lastCoalesceRef = useRef<{ key: string; time: number } | null>(null);
  const historyRef = useRef<{ past: Invitation[]; future: Invitation[] }>({ past: [], future: [] });
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const update = useCallback(
    (patch: Partial<Invitation>, coalesceKey?: string) => {
      const previous = invitationRef.current;
      const next = { ...previous, ...patch };
      const now = Date.now();
      const coalesce = Boolean(
        coalesceKey &&
          lastCoalesceRef.current?.key === coalesceKey &&
          now - lastCoalesceRef.current.time < 900,
      );

      if (!coalesce) {
        const past = historyRef.current.past;
        past.push(previous);
        if (past.length > 60) past.shift();
        historyRef.current.future = [];
        setHistoryVersion((version) => version + 1);
      }
      lastCoalesceRef.current = coalesceKey ? { key: coalesceKey, time: now } : null;

      invitationRef.current = next;
      setInvitation(next);
      setSaveState("unsaved");
    },
    [],
  );

  const undo = useCallback(() => {
    const { past, future } = historyRef.current;
    const target = past.pop();
    if (!target) return;
    const current = invitationRef.current;
    future.unshift(current);
    if (future.length > 60) future.pop();
    invitationRef.current = target;
    setInvitation(target);
    setSaveState("unsaved");
    setHistoryVersion((version) => version + 1);
    lastCoalesceRef.current = null;
  }, []);

  const redo = useCallback(() => {
    const { past, future } = historyRef.current;
    const target = future.shift();
    if (!target) return;
    past.push(invitationRef.current);
    invitationRef.current = target;
    setInvitation(target);
    setSaveState("unsaved");
    setHistoryVersion((version) => version + 1);
    lastCoalesceRef.current = null;
  }, []);

  const performSave = useCallback(async (): Promise<Invitation | null> => {
    const snapshot = invitationRef.current;
    const payload = toPatch(snapshot);
    const payloadJson = JSON.stringify(payload);

    if (payloadJson === savedJsonRef.current) {
      setSaveState("saved");
      setSaveError(null);
      return snapshot;
    }

    setSaveState("saving");
    setSaveError(null);
    try {
      const response = await fetch(`/api/invitations/${snapshot.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: payloadJson,
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setSaveState("error");
        setSaveError(data.error ?? "Your changes could not be saved.");
        return null;
      }
      savedJsonRef.current = payloadJson;
      setLastSavedAt(new Date());
      const stillDirty = JSON.stringify(toPatch(invitationRef.current)) !== payloadJson;
      setSaveState(stillDirty ? "unsaved" : "saved");
      return snapshot;
    } catch {
      setSaveState("error");
      setSaveError("Network error. Your changes are kept locally — retry when you are online.");
      return null;
    }
  }, []);

  const enqueueSave = useCallback((): Promise<Invitation | null> => {
    const task = saveQueue.current.then(() => performSave());
    saveQueue.current = task.catch(() => undefined);
    return task;
  }, [performSave]);

  const saveNow = useCallback(async (): Promise<Invitation | null> => {
    let result = await enqueueSave();
    for (
      let attempt = 0;
      attempt < 3 &&
      result &&
      JSON.stringify(toPatch(invitationRef.current)) !== savedJsonRef.current;
      attempt += 1
    ) {
      result = await enqueueSave();
    }
    return result;
  }, [enqueueSave]);

  // Debounced auto-save.
  useEffect(() => {
    if (saveState !== "unsaved") return;
    const timer = setTimeout(() => {
      void saveNow();
    }, 1200);
    return () => clearTimeout(timer);
  }, [invitation, saveState, saveNow]);

  // Warn before leaving with unsaved work.
  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (saveState === "unsaved" || saveState === "saving") {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [saveState]);

  // Keyboard undo / redo.
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return;
      }
      const modifier = event.metaKey || event.ctrlKey;
      if (!modifier) return;
      if (event.key.toLowerCase() === "z") {
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
      } else if (event.key.toLowerCase() === "y") {
        event.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [undo, redo]);

  const publishFromTop = async () => {
    if (invitation.status === "published") return;
    setPublishing(true);
    try {
      const saved = await saveNow();
      if (!saved) {
        setCategory("publish");
        setMobileView("edit");
        notify("Please fix the unsaved changes before publishing.");
        return;
      }
      const response = await fetch(`/api/invitations/${invitation.id}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "published" }),
      });
      const data = (await response.json()) as {
        invitation?: { publishedAt: string | null };
        error?: string;
      };
      if (!response.ok || !data.invitation) {
        setCategory("publish");
        setMobileView("edit");
        notify(data.error ?? "The invitation could not be published.");
        return;
      }
      update({ status: "published", publishedAt: data.invitation.publishedAt });
      setCategory("publish");
      notify("Published! Your invitation is now live.");
    } catch {
      notify("Network error. Please try again.");
    } finally {
      setPublishing(false);
    }
  };

  const resetSection = () => {
    if (!RESETTABLE.has(category)) return;
    if (!window.confirm("Reset this section? Your changes here will be replaced by the template defaults.")) {
      return;
    }
    const template = getTemplate(invitation.templateId);
    let patch: Partial<Invitation> | null = null;

    switch (category) {
      case "general":
        patch = {
          title: `${invitation.groom.name} & ${invitation.bride.name}`.trim(),
          hashtag: "#ForeverTogether",
        };
        break;
      case "couple":
        patch = {
          groom: { ...invitation.groom, nameKm: "", parents: "", bio: "", photo: "" },
          bride: { ...invitation.bride, nameKm: "", parents: "", bio: "", photo: "" },
        };
        break;
      case "location":
        patch = { location: { venue: "", venueKm: "", address: "", mapUrl: "" } };
        break;
      case "program":
        patch = { events: [] };
        break;
      case "photos":
        patch = { photos: [], coverPhoto: "", thankYouPhoto: "", galleryLayout: "masonry" };
        break;
      case "music":
        patch = { music: null };
        break;
      case "colors":
        patch = { theme: { ...template.theme } };
        break;
      case "typography":
        patch = {
          theme: { ...invitation.theme, headingFont: template.theme.headingFont, bodyFont: template.theme.bodyFont },
        };
        break;
      case "animations":
        patch = { animations: { ...template.animations } };
        break;
      case "language":
        patch = {
          language: "km",
          messages: {
            km: DEFAULT_MESSAGES.km(invitation.groom.name, invitation.bride.name),
            en: DEFAULT_MESSAGES.en(invitation.groom.name, invitation.bride.name),
            zh: DEFAULT_MESSAGES.zh(invitation.groom.name, invitation.bride.name),
          },
        };
        break;
      case "rsvp":
        patch = {
          rsvp: {
            enabled: true,
            allowPlusOnes: true,
            maxAttendees: 5,
            phoneRequired: false,
            thankYou: "Thank you for celebrating with us. We cannot wait to see you!",
          },
        };
        break;
      case "qr":
        patch = { qr: { showInvitationQr: true, paymentImage: "", paymentLabel: "Wedding gift · ABA" } };
        break;
      case "sections":
        patch = { sections: defaultSections() };
        break;
      default:
        patch = null;
    }

    if (patch) {
      update(patch);
      notify("Section reset to defaults.");
    }
  };

  const meta = categoryMeta(category);
  const saveLabel =
    saveState === "saving"
      ? "Saving…"
      : saveState === "unsaved"
        ? "Unsaved changes"
        : saveState === "error"
          ? "Save failed"
          : lastSavedAt
            ? `Saved ${lastSavedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
            : "All changes saved";

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#f1ece2]">
      {/* Top bar */}
      <header className="z-30 flex h-16 shrink-0 items-center gap-2 border-b border-black/[0.07] bg-white px-2.5 sm:gap-3 sm:px-4">
        <Link
          href="/dashboard"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink/50 transition hover:bg-black/[0.04] hover:text-ink"
          aria-label="Back to dashboard"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="min-w-0 max-w-[180px] sm:max-w-[260px]">
          <p className="truncate text-[12px] font-semibold text-ink">{invitation.title || "Untitled invitation"}</p>
          <p className="truncate text-[9px] text-ink/40">
            {invitation.status === "published" ? "Published" : "Draft"} · /{invitation.slug}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void saveNow()}
          className={cn(
            "ml-1 hidden items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] font-medium transition sm:inline-flex",
            saveState === "error" ? "bg-wine-50 text-wine-700" : "text-ink/45 hover:bg-black/[0.04] hover:text-ink/70",
          )}
          title="Save now"
        >
          {saveState === "saving" ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : saveState === "error" ? (
            <CloudOff className="h-3 w-3" />
          ) : (
            <Check className="h-3 w-3 text-emerald-600" />
          )}
          {saveLabel}
        </button>

        <div className="ml-auto flex items-center gap-1">
          <div className="flex items-center rounded-full border border-black/[0.08] bg-[#faf8f4] p-0.5">
            <button
              type="button"
              onClick={undo}
              disabled={historyRef.current.past.length === 0}
              className="flex h-7 w-7 items-center justify-center rounded-full text-ink/50 transition hover:bg-white disabled:opacity-25"
              aria-label="Undo"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={historyRef.current.future.length === 0}
              className="flex h-7 w-7 items-center justify-center rounded-full text-ink/50 transition hover:bg-white disabled:opacity-25"
              aria-label="Redo"
              title="Redo (Ctrl+Shift+Z)"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="hidden items-center rounded-full border border-black/[0.08] bg-[#faf8f4] p-0.5 lg:flex">
            <button
              type="button"
              onClick={() => setDevice("desktop")}
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-full transition",
                device === "desktop" ? "bg-white text-ink shadow-sm" : "text-ink/35",
              )}
              aria-label="Desktop preview"
              aria-pressed={device === "desktop"}
            >
              <Monitor className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setDevice("mobile")}
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-full transition",
                device === "mobile" ? "bg-white text-ink shadow-sm" : "text-ink/35",
              )}
              aria-label="Mobile preview"
              aria-pressed={device === "mobile"}
            >
              <Smartphone className="h-3.5 w-3.5" />
            </button>
          </div>

          <Link
            href={`/preview/${invitation.id}`}
            target="_blank"
            onClick={() => void saveNow()}
            className="hidden h-9 items-center gap-1.5 rounded-full border border-black/10 px-3 text-[10px] font-semibold text-ink/60 transition hover:border-ink/25 hover:text-ink sm:flex"
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Preview</span>
          </Link>

          {invitation.status === "published" ? (
            <Link
              href={`/invitation/${invitation.slug}`}
              target="_blank"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 text-[10px] font-semibold text-white transition hover:bg-emerald-700"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-white/80" />
              <span className="hidden sm:inline">Live invitation</span>
              <span className="sm:hidden">Live</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={publishFromTop}
              disabled={publishing}
              className="btn-gold inline-flex h-9 items-center gap-1.5 !px-3.5 !py-0 text-[10px]"
            >
              {publishing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Rocket className="h-3.5 w-3.5" />}
              Publish
            </button>
          )}

          <button
            type="button"
            onClick={() => void saveNow()}
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-black/10 text-ink/50 transition hover:text-ink sm:flex"
            aria-label="Save draft"
            title="Save draft"
          >
            <Save className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {saveState === "error" && (
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-wine-200 bg-wine-50 px-4 py-1.5 text-[10px] text-wine-700">
          <span className="truncate">{saveError}</span>
          <button type="button" onClick={() => void saveNow()} className="shrink-0 font-semibold underline">
            Retry
          </button>
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        {/* Left panel */}
        <aside
          className={cn(
            "min-h-0 w-full shrink-0 overflow-y-auto border-r border-black/[0.06] bg-white lg:block lg:w-[230px]",
            mobileView === "sections" ? "block" : "hidden",
          )}
        >
          <div className="p-3">
            <p className="px-2 pb-2 pt-1 text-[9px] font-bold uppercase tracking-[0.2em] text-ink/30">
              Customise
            </p>
            <nav className="space-y-3" aria-label="Editor categories">
              {GROUP_ORDER.map((group) => (
                <div key={group}>
                  <p className="px-2 pb-1 text-[8px] font-semibold uppercase tracking-[0.18em] text-ink/25">{group}</p>
                  <div className="space-y-0.5">
                    {CATEGORIES.filter((item) => item.group === group).map((item) => {
                      const Icon = CATEGORY_ICONS[item.id];
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setCategory(item.id);
                            setMobileView("edit");
                          }}
                          className={cn(
                            "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[11px] font-medium transition",
                            category === item.id
                              ? "bg-[#f6ecda] text-gold-800"
                              : "text-ink/55 hover:bg-black/[0.03] hover:text-ink",
                          )}
                          aria-current={category === item.id ? "true" : undefined}
                        >
                          <Icon className={cn("h-3.5 w-3.5 shrink-0", category === item.id ? "text-gold-700" : "text-ink/30")} />
                          <span className="truncate">{item.label}</span>
                          {!invitation.sections.find((section) => section.type === "rsvp")?.isVisible && item.id === "rsvp" && (
                            <span className="ml-auto h-1.5 w-1.5 rounded-full bg-amber-400" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>

            <div className="mt-4 rounded-xl border border-gold-400/20 bg-gold-50/60 p-3">
              <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-gold-800/60">Auto-save is on</p>
              <p className="mt-1 text-[10px] leading-4 text-ink/45">
                Everything is saved as you type. You can safely close this tab.
              </p>
            </div>
          </div>
        </aside>

        {/* Centre preview */}
        <section
          className={cn(
            "min-h-0 min-w-0 flex-1 overflow-y-auto bg-[#e7e0d3] px-3 py-4 lg:px-6",
            mobileView === "preview" ? "block" : "hidden lg:block",
          )}
          aria-label="Live invitation preview"
        >
          <div className="flex h-full flex-col items-center">
            <div className="mb-2 flex w-full max-w-[980px] items-center justify-between px-1">
              <span className="inline-flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink/35">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Live preview
              </span>
              <span className="text-[9px] text-ink/30">
                {device === "mobile" ? "Mobile · 390 px" : "Desktop · responsive"}
              </span>
            </div>

            {device === "mobile" ? (
              <div className="w-[390px] max-w-full">
                <div className="relative h-[calc(100dvh-10.5rem)] overflow-hidden rounded-[2rem] border-[6px] border-[#241d16] bg-black shadow-lift lg:h-[calc(100dvh-7.5rem)]">
                  <div className="h-full overflow-y-auto" id="editor-preview-scroll">
                    <InvitationExperience invitation={previewInvitation} mode="preview" showMusicPlayer={false} />
                  </div>
                  {invitation.music?.url && (
                    <MusicPlayer
                      music={invitation.music}
                      autoPlay={false}
                      accent={invitation.theme.primary}
                      surface={invitation.theme.surface}
                      contained
                    />
                  )}
                </div>
              </div>
            ) : (
              <div className="relative h-[calc(100dvh-10.5rem)] w-full max-w-[980px] overflow-hidden rounded-2xl border border-black/10 bg-white shadow-lift lg:h-[calc(100dvh-7.5rem)]">
                <div className="h-full overflow-y-auto" id="editor-preview-scroll">
                  <InvitationExperience invitation={invitation} mode="preview" showMusicPlayer={false} />
                </div>
                {invitation.music?.url && (
                  <MusicPlayer
                    music={invitation.music}
                    autoPlay={false}
                    accent={invitation.theme.primary}
                    surface={invitation.theme.surface}
                    contained
                  />
                )}
              </div>
            )}
          </div>
        </section>

        {/* Right panel */}
        <aside
          className={cn(
            "min-h-0 w-full shrink-0 overflow-y-auto border-l border-black/[0.06] bg-[#f8f4ec] lg:block lg:w-[372px]",
            mobileView === "edit" ? "block" : "hidden",
          )}
          aria-label="Customisation controls"
        >
          <div className="sticky top-0 z-10 border-b border-black/[0.06] bg-[#f8f4ec]/95 px-4 py-3 backdrop-blur">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-gold-800/50">{meta.group}</p>
                <h2 className="mt-0.5 font-display text-lg font-medium leading-tight text-ink">{meta.label}</h2>
                <p className="mt-0.5 text-[10px] leading-4 text-ink/40">{meta.description}</p>
              </div>
              <button
                type="button"
                onClick={() => setMobileView("preview")}
                className="rounded-full border border-black/10 p-1.5 text-ink/40 transition hover:text-ink lg:hidden"
                aria-label="Back to preview"
              >
                <Eye className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="p-3">
            <PanelContent
              invitation={invitation}
              update={update}
              saveNow={saveNow}
              category={category}
            />
          </div>

          <div className="sticky bottom-0 border-t border-black/[0.06] bg-[#f8f4ec]/95 p-3 backdrop-blur">
            <button
              type="button"
              onClick={resetSection}
              disabled={!RESETTABLE.has(category)}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-black/10 bg-white py-2.5 text-[10px] font-semibold text-ink/50 transition hover:text-ink disabled:opacity-35"
              title={RESETTABLE.has(category) ? "Reset this section to template defaults" : "This section has no resettable defaults"}
            >
              <RotateCcw className="h-3 w-3" /> Reset section
            </button>
          </div>
        </aside>
      </div>

      {/* Mobile bottom navigation */}
      <nav className="flex h-14 shrink-0 items-center justify-around border-t border-black/[0.08] bg-white px-4 lg:hidden" aria-label="Editor views">
        {(
          [
            { value: "sections", label: "Sections", icon: Layers },
            { value: "preview", label: "Preview", icon: Eye },
            { value: "edit", label: "Edit", icon: SlidersHorizontal },
          ] as { value: MobileView; label: string; icon: typeof Eye }[]
        ).map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setMobileView(item.value)}
            className={cn(
              "flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[9px] font-semibold transition",
              mobileView === item.value ? "text-gold-800" : "text-ink/35",
            )}
            aria-current={mobileView === item.value ? "page" : undefined}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </button>
        ))}
      </nav>

      {toast && (
        <div className="pointer-events-none fixed bottom-20 left-1/2 z-[95] -translate-x-1/2 rounded-full bg-ink px-4 py-2.5 text-[11px] font-medium text-cream shadow-lift lg:bottom-6">
          {toast}
        </div>
      )}

    </div>
  );
}
