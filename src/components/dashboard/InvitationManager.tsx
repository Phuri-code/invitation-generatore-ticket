"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  Copy,
  Eye,
  Loader2,
  MoreHorizontal,
  Pencil,
  Trash2,
  Users,
  Globe2,
  Archive,
} from "lucide-react";
import type { Invitation } from "@/types/invitation";
import { TemplateArt } from "@/components/templates/TemplateArt";
import { getTemplate } from "@/lib/templates";
import { cn, formatDateShort, formatNumber, relativeTime } from "@/lib/utils";

export interface ManagedInvitation {
  invitation: Invitation;
  rsvpCount: number;
  attendingGuests: number;
  guestCount: number;
}

type Filter = "all" | "draft" | "published";

export function InvitationManager({ items }: { items: ManagedInvitation[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);

  const notify = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 2600);
  };

  const counts = useMemo(
    () => ({
      all: items.length,
      draft: items.filter((item) => item.invitation.status === "draft").length,
      published: items.filter((item) => item.invitation.status === "published").length,
    }),
    [items],
  );

  const visible = items.filter((item) => {
    const matchesFilter = filter === "all" || item.invitation.status === filter;
    const haystack = `${item.invitation.title} ${item.invitation.groom.name} ${item.invitation.bride.name} ${item.invitation.slug}`.toLowerCase();
    return matchesFilter && haystack.includes(query.toLowerCase());
  });

  const run = async (id: string, action: () => Promise<Response>, success: string) => {
    setBusy(id);
    try {
      const response = await action();
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        notify(data.error ?? "That action could not be completed.");
        return;
      }
      notify(success);
      router.refresh();
    } catch {
      notify("Network error. Please try again.");
    } finally {
      setBusy(null);
      setMenuOpen(null);
    }
  };

  const togglePublish = (item: ManagedInvitation) => {
    const next = item.invitation.status === "published" ? "draft" : "published";
    void run(
      item.invitation.id,
      () =>
        fetch(`/api/invitations/${item.invitation.id}/publish`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: next }),
        }),
      next === "published" ? "Invitation is live." : "Invitation unpublished.",
    );
  };

  const duplicate = (item: ManagedInvitation) => {
    void run(
      item.invitation.id,
      () => fetch(`/api/invitations/${item.invitation.id}/duplicate`, { method: "POST" }),
      "A copy has been created.",
    );
  };

  const remove = (item: ManagedInvitation) => {
    if (!window.confirm("Delete this invitation and all of its RSVP responses? This cannot be undone.")) {
      return;
    }
    void run(
      item.invitation.id,
      () => fetch(`/api/invitations/${item.invitation.id}`, { method: "DELETE" }),
      "Invitation deleted.",
    );
  };

  const copyLink = async (item: ManagedInvitation) => {
    const base = window.location.origin;
    await navigator.clipboard.writeText(`${base}/invitation/${item.invitation.slug}`).catch(() => undefined);
    notify("Invitation link copied.");
    setMenuOpen(null);
  };

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-black/15 bg-white/60 px-6 py-16 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gold-100 text-gold-700">
          <CalendarDays className="h-7 w-7" />
        </span>
        <h2 className="mt-5 font-display text-2xl font-medium">Your first invitation begins here</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-ink/50">
          Choose a template, add your names and date, then make it entirely yours. It only takes
          a few minutes.
        </p>
        <Link href="/dashboard/new" className="btn-primary mt-6">
          Create an invitation
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-black/[0.08] bg-white p-1">
          {(
            [
              ["all", "All", counts.all],
              ["draft", "Drafts", counts.draft],
              ["published", "Published", counts.published],
            ] as [Filter, string, number][]
          ).map(([value, label, count]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              className={cn(
                "rounded-full px-3.5 py-2 text-[11px] font-semibold transition",
                filter === value ? "bg-ink text-cream" : "text-ink/50 hover:text-ink",
              )}
            >
              {label} <span className="opacity-50">{count}</span>
            </button>
          ))}
        </div>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by couple or link…"
          className="field sm:max-w-xs"
        />
      </div>

      <div className="mt-5 space-y-3">
        {visible.length === 0 && (
          <p className="rounded-2xl border border-black/[0.06] bg-white/70 py-12 text-center text-sm text-ink/40">
            No invitations match this view.
          </p>
        )}

        {visible.map((item) => {
          const template = getTemplate(item.invitation.templateId);
          const invitation = item.invitation;
          const isBusy = busy === invitation.id;

          return (
            <article
              key={invitation.id}
              className="relative flex flex-col gap-4 rounded-3xl border border-black/[0.06] bg-white p-4 shadow-[0_10px_30px_-24px_rgba(40,25,8,0.4)] transition hover:shadow-soft sm:flex-row sm:items-center sm:p-5"
            >
              <Link
                href={`/editor/${invitation.id}`}
                className="relative aspect-[4/5] w-[104px] shrink-0 self-center overflow-hidden rounded-2xl border border-black/[0.06] sm:w-[92px]"
              >
                <TemplateArt
                  template={template}
                  groom={invitation.groom.name}
                  bride={invitation.bride.name}
                  date={formatDateShort(invitation.weddingDate)}
                  compact
                />
              </Link>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em]",
                      invitation.status === "published"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700",
                    )}
                  >
                    <span className={cn("h-1.5 w-1.5 rounded-full", invitation.status === "published" ? "bg-emerald-500" : "bg-amber-500")} />
                    {invitation.status === "published" ? "Live" : "Draft"}
                  </span>
                  <span className="chip !py-0.5 !text-[9px]">{template.name}</span>
                  <span className="text-[10px] text-ink/35">Edited {relativeTime(invitation.updatedAt)}</span>
                </div>

                <h3 className="mt-2 truncate font-display text-xl font-medium text-ink sm:text-2xl">
                  {invitation.groom.name} &amp; {invitation.bride.name}
                </h3>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink/45">
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="h-3 w-3" /> {formatDateShort(invitation.weddingDate)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3 w-3" /> {formatNumber(item.guestCount)} guests · {formatNumber(item.rsvpCount)} replies
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3 w-3" /> {formatNumber(invitation.visits)} visits
                  </span>
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Link href={`/editor/${invitation.id}`} className="btn-primary !px-4 !py-2 !text-[11px]">
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Link>
                  <Link
                    href={`/dashboard/invitations/${invitation.id}/guests`}
                    className="btn-outline !px-4 !py-2 !text-[11px]"
                  >
                    <Users className="h-3.5 w-3.5" /> Guests
                  </Link>
                  {invitation.status === "published" ? (
                    <Link
                      href={`/invitation/${invitation.slug}`}
                      target="_blank"
                      className="btn-ghost !px-3 !py-2 !text-[11px]"
                    >
                      <Globe2 className="h-3.5 w-3.5" /> View live
                    </Link>
                  ) : (
                    <Link
                      href={`/preview/${invitation.id}`}
                      target="_blank"
                      className="btn-ghost !px-3 !py-2 !text-[11px]"
                    >
                      <Eye className="h-3.5 w-3.5" /> Preview
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => togglePublish(item)}
                    disabled={isBusy}
                    className="btn-ghost !px-3 !py-2 !text-[11px]"
                  >
                    {invitation.status === "published" ? (
                      <>
                        <Archive className="h-3.5 w-3.5" /> Unpublish
                      </>
                    ) : (
                      <>Publish</>
                    )}
                  </button>

                  <div className="relative ml-auto">
                    <button
                      type="button"
                      onClick={() => setMenuOpen(menuOpen === invitation.id ? null : invitation.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 text-ink/45 transition hover:text-ink"
                      aria-label="More invitation actions"
                    >
                      {isBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <MoreHorizontal className="h-4 w-4" />}
                    </button>
                    {menuOpen === invitation.id && (
                      <>
                        <button
                          type="button"
                          className="fixed inset-0 z-10 cursor-default"
                          onClick={() => setMenuOpen(null)}
                          aria-label="Close menu"
                        />
                        <div className="absolute bottom-10 right-0 z-20 w-44 overflow-hidden rounded-xl border border-black/10 bg-white py-1 shadow-lift">
                          <button
                            type="button"
                            onClick={() => copyLink(item)}
                            className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-[11px] text-ink/70 hover:bg-black/[0.03]"
                          >
                            <Copy className="h-3.5 w-3.5" /> Copy link
                          </button>
                          <button
                            type="button"
                            onClick={() => duplicate(item)}
                            className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-[11px] text-ink/70 hover:bg-black/[0.03]"
                          >
                            <Copy className="h-3.5 w-3.5" /> Duplicate
                          </button>
                          <button
                            type="button"
                            onClick={() => remove(item)}
                            className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-[11px] text-wine-700 hover:bg-wine-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-4 py-2.5 text-xs font-medium text-cream shadow-lift">
          {toast}
        </div>
      )}
    </div>
  );
}
