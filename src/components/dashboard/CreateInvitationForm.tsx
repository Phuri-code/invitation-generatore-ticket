"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Loader2, Sparkles } from "lucide-react";
import { TEMPLATES, getTemplate } from "@/lib/templates";
import type { Language, TemplateId } from "@/types/invitation";
import { TemplateArt } from "@/components/templates/TemplateArt";
import { LANGUAGE_OPTIONS } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function CreateInvitationForm({
  defaultTemplate,
  defaultDate,
}: {
  defaultTemplate: TemplateId;
  defaultDate: string;
}) {
  const router = useRouter();
  const [templateId, setTemplateId] = useState<TemplateId>(defaultTemplate);
  const [groom, setGroom] = useState("");
  const [bride, setBride] = useState("");
  const [title, setTitle] = useState("");
  const [titleTouched, setTitleTouched] = useState(false);
  const [weddingDate, setWeddingDate] = useState(defaultDate);
  const [language, setLanguage] = useState<Language>("km");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const template = useMemo(() => getTemplate(templateId), [templateId]);

  const displayTitle = titleTouched ? title : [groom, bride].filter(Boolean).join(" & ");
  const previewDate = useMemo(() => {
    const parsed = new Date(weddingDate);
    if (Number.isNaN(parsed.getTime())) return "20 · 12 · 2027";
    return `${String(parsed.getDate()).padStart(2, "0")} · ${String(parsed.getMonth() + 1).padStart(2, "0")} · ${parsed.getFullYear()}`;
  }, [weddingDate]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (groom.trim().length < 1 || bride.trim().length < 1) {
      setError("Please enter both the groom's and bride's names.");
      return;
    }
    if (!weddingDate) {
      setError("Please choose your wedding date and time.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: (titleTouched ? title : `${groom.trim()} & ${bride.trim()}`).trim(),
          groom: groom.trim(),
          bride: bride.trim(),
          weddingDate,
          templateId,
          language,
        }),
      });
      const data = (await response.json()) as { invitation?: { id: string }; error?: string };
      if (!response.ok || !data.invitation) {
        setError(data.error ?? "We could not create your invitation. Please try again.");
        return;
      }
      router.push(`/editor/${data.invitation.id}`);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <Link href="/dashboard" className="inline-flex items-center gap-2 text-xs font-semibold text-ink/50 transition hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to dashboard
      </Link>

      <div className="mt-5 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <form onSubmit={submit} className="space-y-7">
          <div>
            <p className="eyebrow">New invitation</p>
            <h1 className="mt-2 font-display text-4xl font-medium tracking-tight sm:text-5xl">
              Let&apos;s begin your <span className="italic text-gold-700">invitation</span>
            </h1>
            <p className="mt-2 text-sm text-ink/50">
              Start with the essentials. You can refine every detail in the editor right after.
            </p>
          </div>

          <div className="card p-5 sm:p-6">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink/45">
              1 · Choose a template
            </h2>
            <div className="hide-scrollbar mt-4 flex gap-3 overflow-x-auto pb-2">
              {TEMPLATES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTemplateId(item.id)}
                  className={cn(
                    "w-[118px] shrink-0 rounded-2xl border-2 p-1 text-left transition",
                    templateId === item.id
                      ? "border-gold-500 bg-gold-50 shadow-soft"
                      : "border-transparent bg-black/[0.03] hover:bg-black/[0.05]",
                  )}
                  aria-pressed={templateId === item.id}
                >
                  <span className="block aspect-[4/5] overflow-hidden rounded-xl">
                    <TemplateArt template={item} compact />
                  </span>
                  <span className="mt-2 block px-1 pb-1">
                    <span className="block truncate text-[11px] font-semibold text-ink">{item.name}</span>
                    <span className="block text-[9px] text-ink/40">{item.category}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="card space-y-4 p-5 sm:p-6">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink/45">
              2 · The happy couple
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="groom">Groom&apos;s name</label>
                <input
                  id="groom"
                  className="field"
                  placeholder="Sok Dara"
                  value={groom}
                  onChange={(event) => setGroom(event.target.value)}
                  maxLength={80}
                  required
                />
              </div>
              <div>
                <label className="field-label" htmlFor="bride">Bride&apos;s name</label>
                <input
                  id="bride"
                  className="field"
                  placeholder="Srey Neang"
                  value={bride}
                  onChange={(event) => setBride(event.target.value)}
                  maxLength={80}
                  required
                />
              </div>
            </div>
            <div>
              <label className="field-label" htmlFor="title">Invitation title</label>
              <input
                id="title"
                className="field"
                placeholder={displayTitle || "Sok Dara & Srey Neang"}
                value={displayTitle}
                onChange={(event) => {
                  setTitleTouched(true);
                  setTitle(event.target.value);
                }}
                maxLength={120}
              />
              <p className="field-hint">Shown on your dashboard and in browser tabs.</p>
            </div>
          </div>

          <div className="card space-y-4 p-5 sm:p-6">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink/45">
              3 · Date &amp; language
            </h2>
            <div>
              <label className="field-label" htmlFor="weddingDate">
                <CalendarDays className="mr-1 inline h-3.5 w-3.5" /> Wedding date &amp; start time
              </label>
              <input
                id="weddingDate"
                type="datetime-local"
                className="field"
                value={weddingDate}
                onChange={(event) => setWeddingDate(event.target.value)}
                required
              />
              <p className="field-hint">Times are shown in Cambodia time (Asia/Phnom_Penh) by default.</p>
            </div>
            <div>
              <span className="field-label">Main invitation language</span>
              <div className="grid grid-cols-3 gap-2">
                {LANGUAGE_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setLanguage(option.value)}
                    className={cn(
                      "rounded-xl border px-3 py-2.5 text-xs font-semibold transition",
                      language === option.value
                        ? "border-gold-500 bg-gold-50 text-gold-800"
                        : "border-black/10 bg-white text-ink/50 hover:border-ink/25",
                    )}
                    aria-pressed={language === option.value}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <p className="field-hint">Guests can switch language on the invitation at any time.</p>
            </div>
          </div>

          {error && (
            <p className="rounded-xl border border-wine-200 bg-wine-50 px-4 py-3 text-xs text-wine-700">{error}</p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" disabled={busy} className="btn-gold px-7 py-3.5">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Create &amp; open editor
              <ArrowRight className="h-4 w-4" />
            </button>
            <p className="text-[11px] text-ink/40">Saved as a private draft — only you can see it.</p>
          </div>
        </form>

        <aside className="lg:sticky lg:top-8 lg:self-start">
          <p className="mb-3 text-center text-[10px] font-semibold uppercase tracking-[0.24em] text-ink/35">
            Live preview
          </p>
          <div className="mx-auto max-w-[380px] overflow-hidden rounded-[1.75rem] border border-black/[0.08] shadow-lift">
            <div className="aspect-[3/4]">
              <TemplateArt
                template={template}
                groom={groom || "Sok Dara"}
                bride={bride || "Srey Neang"}
                date={previewDate}
              />
            </div>
          </div>
          <p className="mx-auto mt-4 max-w-xs text-center text-[11px] leading-5 text-ink/40">
            Your chosen template, names and date appear here. Colours, photos, music and
            fonts can all be personalised next.
          </p>
        </aside>
      </div>
    </div>
  );
}
