"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Download,
  Loader2,
  Mail,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import type { Guest, Invitation, RsvpResponse } from "@/types/invitation";
import { cn, formatDateShort, formatNumber } from "@/lib/utils";

type RsvpFilter = "all" | "attending" | "not_attending" | "maybe" | "pending";

interface GuestDraft {
  name: string;
  phone: string;
  email: string;
  note: string;
}

const EMPTY_DRAFT: GuestDraft = { name: "", phone: "", email: "", note: "" };

function rsvpFor(guest: Guest, rsvps: RsvpResponse[]): RsvpResponse | undefined {
  return rsvps.find((rsvp) => rsvp.guestId === guest.id);
}

function StatusBadge({ status }: { status: RsvpResponse["attendanceStatus"] | "pending" }) {
  const styles = {
    attending: "bg-emerald-50 text-emerald-700",
    not_attending: "bg-wine-50 text-wine-700",
    maybe: "bg-amber-50 text-amber-700",
    pending: "bg-black/[0.05] text-ink/45",
  } as const;
  const labels = {
    attending: "Attending",
    not_attending: "Not attending",
    maybe: "Maybe",
    pending: "Awaiting reply",
  } as const;
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.1em]", styles[status])}>
      {labels[status]}
    </span>
  );
}

function GuestModal({
  title,
  initial,
  onClose,
  onSave,
  busy,
}: {
  title: string;
  initial: GuestDraft;
  onClose: () => void;
  onSave: (draft: GuestDraft) => Promise<void>;
  busy: boolean;
}) {
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft.name.trim()) {
      setError("Please enter the guest's name.");
      return;
    }
    setError(null);
    await onSave(draft);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-black/45 backdrop-blur-sm" onClick={onClose} aria-label="Close dialog" />
      <form onSubmit={submit} className="relative w-full max-w-md rounded-3xl border border-black/[0.06] bg-cream p-6 shadow-lift">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Guest list</p>
            <h2 className="mt-1 font-display text-2xl font-medium">{title}</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-full p-1.5 text-ink/40 hover:bg-black/5 hover:text-ink" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-3">
          <div>
            <label className="field-label" htmlFor="guest-name">Guest name</label>
            <input
              id="guest-name"
              className="field"
              value={draft.name}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              maxLength={120}
              placeholder="Chanthou Meas"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="field-label" htmlFor="guest-phone">Phone</label>
              <input
                id="guest-phone"
                className="field"
                value={draft.phone}
                onChange={(event) => setDraft({ ...draft, phone: event.target.value })}
                maxLength={40}
                placeholder="+855 12 345 678"
                inputMode="tel"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="guest-email">Email</label>
              <input
                id="guest-email"
                type="email"
                className="field"
                value={draft.email}
                onChange={(event) => setDraft({ ...draft, email: event.target.value })}
                maxLength={160}
                placeholder="guest@email.com"
              />
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="guest-note">Private note</label>
            <textarea
              id="guest-note"
              className="field resize-none"
              rows={2}
              value={draft.note}
              onChange={(event) => setDraft({ ...draft, note: event.target.value })}
              maxLength={400}
              placeholder="Table 4, university friend…"
            />
          </div>
          {error && <p className="rounded-lg bg-wine-50 px-3 py-2 text-[10px] text-wine-700">{error}</p>}
        </div>

        <div className="mt-5 flex gap-2">
          <button type="submit" disabled={busy} className="btn-primary flex-1">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Save guest
          </button>
          <button type="button" onClick={onClose} className="btn-outline">Cancel</button>
        </div>
      </form>
    </div>
  );
}

export function GuestManager({
  invitation,
  guests,
  rsvps,
}: {
  invitation: Invitation;
  guests: Guest[];
  rsvps: RsvpResponse[];
}) {
  const router = useRouter();
  const importRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<RsvpFilter>("all");
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<Guest | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [importing, setImporting] = useState(false);

  const notify = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 3200);
  };

  const summary = useMemo(() => {
    const attending = rsvps.filter((rsvp) => rsvp.attendanceStatus === "attending");
    const expected = attending.reduce((sum, rsvp) => sum + Math.max(1, rsvp.attendeeCount), 0);
    return {
      invited: guests.length,
      attending: attending.length,
      notAttending: rsvps.filter((rsvp) => rsvp.attendanceStatus === "not_attending").length,
      pending: guests.filter((guest) => !rsvps.some((rsvp) => rsvp.guestId === guest.id)).length,
      expected,
      responses: rsvps.length,
    };
  }, [guests, rsvps]);

  const rows = guests.filter((guest) => {
    const rsvp = rsvpFor(guest, rsvps);
    const status = rsvp?.attendanceStatus ?? "pending";
    const matchesFilter = filter === "all" || status === filter;
    const haystack = `${guest.name} ${guest.phone} ${guest.email} ${guest.note}`.toLowerCase();
    return matchesFilter && haystack.includes(query.toLowerCase());
  });

  const addGuest = async (draft: GuestDraft) => {
    setBusy("add");
    try {
      const response = await fetch(`/api/invitations/${invitation.id}/guests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        notify(data.error ?? "The guest could not be added.");
        return;
      }
      setAddOpen(false);
      notify("Guest added.");
      router.refresh();
    } finally {
      setBusy(null);
    }
  };

  const updateGuest = async (guest: Guest, patch: Partial<Guest>, success: string) => {
    setBusy(guest.id);
    try {
      const response = await fetch(`/api/guests/${guest.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        notify(data.error ?? "The guest could not be updated.");
        return;
      }
      notify(success);
      router.refresh();
    } finally {
      setBusy(null);
    }
  };

  const deleteGuest = async (guest: Guest) => {
    if (!window.confirm(`Remove ${guest.name} from the guest list?`)) return;
    setBusy(guest.id);
    try {
      const response = await fetch(`/api/guests/${guest.id}`, { method: "DELETE" });
      if (!response.ok) {
        notify("The guest could not be removed.");
        return;
      }
      notify("Guest removed.");
      router.refresh();
    } finally {
      setBusy(null);
    }
  };

  const importCsv = async (csv: string) => {
    if (!csv.trim()) {
      notify("Paste or choose a CSV file first.");
      return;
    }
    setImporting(true);
    try {
      const response = await fetch(`/api/invitations/${invitation.id}/guests/import`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csv }),
      });
      const data = (await response.json()) as { imported?: number; skipped?: number; error?: string };
      if (!response.ok) {
        notify(data.error ?? "The CSV could not be imported.");
        return;
      }
      setImportOpen(false);
      setImportText("");
      notify(`${data.imported ?? 0} guests imported${data.skipped ? `, ${data.skipped} skipped` : ""}.`);
      router.refresh();
    } finally {
      setImporting(false);
    }
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    await importCsv(text);
  };

  const statCards = [
    { label: "Invited", value: summary.invited, hint: "On your guest list" },
    { label: "Attending", value: summary.attending, hint: `${summary.expected} seats expected` },
    { label: "Declined", value: summary.notAttending, hint: "Unable to attend" },
    { label: "Awaiting reply", value: summary.pending, hint: `${summary.responses} total responses` },
  ];

  return (
    <div>
      <Link href="/dashboard" className="inline-flex items-center gap-2 text-xs font-semibold text-ink/50 transition hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to dashboard
      </Link>

      <header className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Guest management</p>
          <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">
            {invitation.groom.name} &amp; {invitation.bride.name}
          </h1>
          <p className="mt-1 text-xs text-ink/45">
            {formatDateShort(invitation.weddingDate)} · /invitation/{invitation.slug}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setImportOpen(true)} className="btn-outline !px-4 !py-2.5 !text-xs">
            <Upload className="h-3.5 w-3.5" /> Import CSV
          </button>
          <a href={`/api/invitations/${invitation.id}/guests/export`} className="btn-outline !px-4 !py-2.5 !text-xs">
            <Download className="h-3.5 w-3.5" /> Export
          </a>
          <button type="button" onClick={() => setAddOpen(true)} className="btn-primary !px-4 !py-2.5 !text-xs">
            <UserPlus className="h-3.5 w-3.5" /> Add guest
          </button>
        </div>
      </header>

      <section className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {statCards.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-black/[0.06] bg-white p-4">
            <p className="font-display text-3xl font-medium leading-none">{formatNumber(stat.value)}</p>
            <p className="mt-1.5 text-[11px] font-semibold text-ink/65">{stat.label}</p>
            <p className="mt-0.5 text-[10px] text-ink/35">{stat.hint}</p>
          </div>
        ))}
      </section>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink/30" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search guests…"
            className="field pl-9"
          />
        </div>
        <div className="hide-scrollbar flex gap-1.5 overflow-x-auto">
          {(
            [
              ["all", "All"],
              ["attending", "Attending"],
              ["not_attending", "Declined"],
              ["maybe", "Maybe"],
              ["pending", "Pending"],
            ] as [RsvpFilter, string][]
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-semibold transition",
                filter === value
                  ? "border-ink bg-ink text-cream"
                  : "border-black/10 bg-white text-ink/50 hover:text-ink",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-3xl border border-black/[0.06] bg-white">
        <div className="hidden grid-cols-[1.5fr_1fr_0.8fr_0.9fr_auto] gap-3 border-b border-black/[0.06] bg-[#faf7f1] px-5 py-3 text-[9px] font-bold uppercase tracking-[0.16em] text-ink/35 md:grid">
          <span>Guest</span>
          <span>Contact</span>
          <span>Invitation</span>
          <span>RSVP</span>
          <span className="text-right">Actions</span>
        </div>

        {rows.length === 0 && (
          <div className="px-6 py-14 text-center">
            <Users className="mx-auto h-7 w-7 text-ink/20" />
            <p className="mt-3 text-sm font-medium text-ink/50">
              {guests.length === 0 ? "Your guest list is empty" : "No guests match this view"}
            </p>
            <p className="mx-auto mt-1 max-w-xs text-[11px] text-ink/35">
              Add guests one by one, or import a CSV exported from a spreadsheet.
            </p>
            <button type="button" onClick={() => setAddOpen(true)} className="btn-primary mt-4 !px-4 !py-2 !text-xs">
              <Plus className="h-3.5 w-3.5" /> Add your first guest
            </button>
          </div>
        )}

        {rows.map((guest) => {
          const rsvp = rsvpFor(guest, rsvps);
          return (
            <div
              key={guest.id}
              className="grid gap-3 border-b border-black/[0.05] px-4 py-4 last:border-0 md:grid-cols-[1.5fr_1fr_0.8fr_0.9fr_auto] md:items-center md:px-5"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-ink">{guest.name}</p>
                {guest.note && <p className="mt-0.5 truncate text-[10px] text-ink/35">{guest.note}</p>}
              </div>
              <div className="min-w-0 text-[10px] text-ink/50">
                {guest.phone && <p className="truncate">{guest.phone}</p>}
                {guest.email && <p className="truncate text-ink/35">{guest.email}</p>}
                {!guest.phone && !guest.email && <p className="text-ink/25">—</p>}
              </div>
              <div>
                <select
                  value={guest.invitationStatus}
                  onChange={(event) =>
                    void updateGuest(guest, { invitationStatus: event.target.value as Guest["invitationStatus"] }, "Invitation status updated.")
                  }
                  disabled={busy === guest.id}
                  className="rounded-lg border border-black/10 bg-white px-2 py-1 text-[10px] text-ink/60 outline-none"
                  aria-label={`Invitation status for ${guest.name}`}
                >
                  <option value="pending">Not sent</option>
                  <option value="sent">Sent</option>
                  <option value="opened">Opened</option>
                </select>
              </div>
              <div>
                <StatusBadge status={rsvp?.attendanceStatus ?? "pending"} />
                {rsvp && rsvp.attendanceStatus === "attending" && (
                  <p className="mt-1 text-[9px] text-ink/35">+{Math.max(0, rsvp.attendeeCount - 1)} plus-ones</p>
                )}
              </div>
              <div className="flex items-center justify-end gap-1">
                <button
                  type="button"
                  onClick={() => setEditing(guest)}
                  disabled={busy === guest.id}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-black/10 text-ink/45 hover:text-ink"
                  aria-label={`Edit ${guest.name}`}
                >
                  <Pencil className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => void deleteGuest(guest)}
                  disabled={busy === guest.id}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-wine-100 text-wine-700 hover:bg-wine-50"
                  aria-label={`Delete ${guest.name}`}
                >
                  {busy === guest.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-medium">RSVP responses</h2>
        <p className="mt-1 text-[11px] text-ink/40">Messages and plus-one details from your guests.</p>
        <div className="mt-4 space-y-2">
          {rsvps.length === 0 && (
            <p className="rounded-2xl border border-black/[0.06] bg-white/70 py-10 text-center text-xs text-ink/35">
              No responses yet. Share your invitation link to start receiving RSVPs.
            </p>
          )}
          {rsvps.map((rsvp) => (
            <div key={rsvp.id} className="flex flex-col gap-2 rounded-2xl border border-black/[0.06] bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 text-xs font-semibold text-ink">
                  {rsvp.guestName}
                  <StatusBadge status={rsvp.attendanceStatus} />
                  {rsvp.attendanceStatus === "attending" && (
                    <span className="text-[9px] font-normal text-ink/40">{rsvp.attendeeCount} attending</span>
                  )}
                </p>
                {rsvp.message && <p className="mt-1 text-[11px] leading-5 text-ink/50">“{rsvp.message}”</p>}
                {rsvp.phone && (
                  <p className="mt-0.5 inline-flex items-center gap-1 text-[9px] text-ink/30">
                    <Mail className="h-2.5 w-2.5" /> {rsvp.phone}
                  </p>
                )}
              </div>
              <p className="shrink-0 text-[9px] text-ink/30">{formatDateShort(rsvp.createdAt)}</p>
            </div>
          ))}
        </div>
      </section>

      {addOpen && (
        <GuestModal
          title="Add a guest"
          initial={EMPTY_DRAFT}
          onClose={() => setAddOpen(false)}
          onSave={addGuest}
          busy={busy === "add"}
        />
      )}

      {editing && (
        <GuestModal
          title="Edit guest"
          initial={{ name: editing.name, phone: editing.phone, email: editing.email, note: editing.note }}
          onClose={() => setEditing(null)}
          busy={busy === editing.id}
          onSave={async (draft) => {
            await updateGuest(editing, draft, "Guest updated.");
            setEditing(null);
          }}
        />
      )}

      {importOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <button type="button" className="absolute inset-0 bg-black/45 backdrop-blur-sm" onClick={() => setImportOpen(false)} aria-label="Close import dialog" />
          <div className="relative w-full max-w-lg rounded-3xl border border-black/[0.06] bg-cream p-6 shadow-lift">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow">Import guests</p>
                <h2 className="mt-1 font-display text-2xl font-medium">Add guests from CSV</h2>
              </div>
              <button type="button" onClick={() => setImportOpen(false)} className="rounded-full p-1.5 text-ink/40 hover:bg-black/5 hover:text-ink" aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => importRef.current?.click()}
              className="mt-5 flex w-full flex-col items-center gap-1.5 rounded-2xl border border-dashed border-black/15 bg-white/60 p-5"
            >
              <Upload className="h-5 w-5 text-gold-700" />
              <span className="text-xs font-semibold text-ink/65">Choose a CSV file</span>
              <span className="text-[10px] text-ink/35">Columns: name, phone, email, note</span>
            </button>
            <input
              ref={importRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(event) => void onFile(event.target.files?.[0])}
            />

            <div className="my-4 flex items-center gap-3 text-[9px] uppercase tracking-[0.2em] text-ink/25">
              <span className="h-px flex-1 bg-black/10" /> or paste <span className="h-px flex-1 bg-black/10" />
            </div>

            <textarea
              value={importText}
              onChange={(event) => setImportText(event.target.value)}
              rows={6}
              placeholder={"Name,Phone,Email,Note\nChanthou Meas,+855 12 345 678,,\nVibol Sok,+855 92 111 222,Family friend"}
              className="field resize-none font-mono text-[10px] leading-5"
            />

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => void importCsv(importText)}
                disabled={importing}
                className="btn-primary flex-1"
              >
                {importing && <Loader2 className="h-4 w-4 animate-spin" />}
                Import guests
              </button>
              <button type="button" onClick={() => setImportOpen(false)} className="btn-outline">Cancel</button>
            </div>
            <p className="mt-3 flex items-center gap-1 text-[9px] text-ink/35">
              <Check className="h-3 w-3" /> Up to 1,000 guests per import. Duplicates are kept as entered.
            </p>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 rounded-full bg-ink px-4 py-2.5 text-[11px] font-medium text-cream shadow-lift">
          {toast}
        </div>
      )}
    </div>
  );
}
