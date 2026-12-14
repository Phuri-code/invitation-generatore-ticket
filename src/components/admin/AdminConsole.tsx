"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Archive,
  Check,
  Database,
  ExternalLink,
  Eye,
  FileText,
  HardDrive,
  Loader2,
  Rocket,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from "lucide-react";
import type { Invitation, PublicUser } from "@/types/invitation";
import { TEMPLATES, getTemplate } from "@/lib/templates";
import { TemplateArt } from "@/components/templates/TemplateArt";
import { cn, formatBytes, formatDateShort, formatNumber, relativeTime } from "@/lib/utils";

type AdminTab = "overview" | "users" | "invitations" | "templates" | "settings";

interface AdminConsoleProps {
  currentUserId: string;
  users: PublicUser[];
  invitations: Invitation[];
  rsvpCount: number;
  guestCount: number;
  storage: { uploads: number; database: number };
}

const TABS: { id: AdminTab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "users", label: "Users" },
  { id: "invitations", label: "Invitations" },
  { id: "templates", label: "Templates" },
  { id: "settings", label: "Platform settings" },
];

export function AdminConsole({
  currentUserId,
  users,
  invitations,
  rsvpCount,
  guestCount,
  storage,
}: AdminConsoleProps) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(process.env.NEXT_PUBLIC_SITE_URL || window.location.origin);
  }, []);

  const notify = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 2800);
  };

  const userMap = useMemo(() => new Map(users.map((user) => [user.id, user])), [users]);
  const invitationsByOwner = useMemo(() => {
    const counts = new Map<string, number>();
    for (const invitation of invitations) {
      counts.set(invitation.userId, (counts.get(invitation.userId) ?? 0) + 1);
    }
    return counts;
  }, [invitations]);
  const templateUsage = useMemo(() => {
    const counts = new Map<string, number>();
    for (const invitation of invitations) {
      counts.set(invitation.templateId, (counts.get(invitation.templateId) ?? 0) + 1);
    }
    return counts;
  }, [invitations]);

  const published = invitations.filter((invitation) => invitation.status === "published");
  const drafts = invitations.filter((invitation) => invitation.status === "draft");
  const totalVisits = invitations.reduce((sum, invitation) => sum + invitation.visits, 0);
  const totalStorage = storage.uploads + storage.database;

  const act = async (id: string, action: () => Promise<Response>, success: string) => {
    setBusy(id);
    try {
      const response = await action();
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        notify(data.error ?? "That action could not be completed.");
        return;
      }
      notify(success);
      router.refresh();
    } catch {
      notify("Network error. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  const setRole = (user: PublicUser, role: "user" | "admin") =>
    act(
      user.id,
      () =>
        fetch(`/api/admin/users/${user.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role }),
        }),
      `${user.fullName} is now ${role === "admin" ? "an administrator" : "a regular user"}.`,
    );

  const removeUser = (user: PublicUser) => {
    if (!window.confirm(`Delete ${user.fullName} (${user.email}) and every invitation they own? This cannot be undone.`)) return;
    void act(
      user.id,
      () => fetch(`/api/admin/users/${user.id}`, { method: "DELETE" }),
      "User and their invitations were deleted.",
    );
  };

  const togglePublish = (invitation: Invitation) => {
    const next = invitation.status === "published" ? "draft" : "published";
    void act(
      invitation.id,
      () =>
        fetch(`/api/invitations/${invitation.id}/publish`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: next }),
        }),
      next === "published" ? "Invitation published." : "Invitation unpublished.",
    );
  };

  const removeInvitation = (invitation: Invitation) => {
    if (!window.confirm(`Delete “${invitation.title}”? This removes its guest list and RSVPs too.`)) return;
    void act(
      invitation.id,
      () => fetch(`/api/invitations/${invitation.id}`, { method: "DELETE" }),
      "Invitation deleted.",
    );
  };

  const filteredInvitations = invitations.filter((invitation) => {
    const matchesStatus = statusFilter === "all" || invitation.status === statusFilter;
    const owner = userMap.get(invitation.userId);
    const haystack = `${invitation.title} ${invitation.slug} ${invitation.groom.name} ${invitation.bride.name} ${owner?.email ?? ""}`.toLowerCase();
    return matchesStatus && haystack.includes(query.toLowerCase());
  });

  const stats = [
    { label: "Total users", value: formatNumber(users.length), icon: Users, tint: "bg-[#e9eef5] text-[#43577d]" },
    { label: "Invitations", value: formatNumber(invitations.length), icon: FileText, tint: "bg-[#f7edda] text-gold-700" },
    { label: "Published", value: formatNumber(published.length), icon: Rocket, tint: "bg-emerald-50 text-emerald-700" },
    { label: "Drafts", value: formatNumber(drafts.length), icon: Archive, tint: "bg-amber-50 text-amber-700" },
    { label: "RSVP responses", value: formatNumber(rsvpCount), icon: Check, tint: "bg-[#f2e7ef] text-[#8d4c5e]" },
    { label: "Storage used", value: formatBytes(totalStorage), icon: HardDrive, tint: "bg-[#efeaf5] text-[#5b3b79]" },
  ];

  return (
    <div>
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Administration</p>
          <h1 className="mt-2 font-display text-4xl font-medium tracking-tight sm:text-5xl">
            Platform <span className="italic text-gold-700">overview</span>
          </h1>
          <p className="mt-2 text-sm text-ink/50">
            Manage couples, moderate invitations and keep an eye on the platform.
          </p>
        </div>
        <span className="chip w-fit">
          <ShieldCheck className="h-3.5 w-3.5 text-gold-700" /> Administrator access
        </span>
      </header>

      <div className="hide-scrollbar mt-7 flex gap-1.5 overflow-x-auto rounded-full border border-black/[0.08] bg-white p-1 sm:w-fit">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-2 text-[11px] font-semibold transition",
              tab === item.id ? "bg-ink text-cream" : "text-ink/50 hover:text-ink",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <>
          <section className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-black/[0.06] bg-white p-4">
                <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl", stat.tint)}>
                  <stat.icon className="h-4 w-4" />
                </span>
                <p className="mt-3 font-display text-3xl font-medium leading-none">{stat.value}</p>
                <p className="mt-1.5 text-[10px] font-semibold text-ink/50">{stat.label}</p>
              </div>
            ))}
          </section>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <section className="rounded-3xl border border-black/[0.06] bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-medium">Recent invitations</h2>
                <button type="button" onClick={() => setTab("invitations")} className="text-[10px] font-semibold text-gold-800 hover:underline">
                  View all
                </button>
              </div>
              <div className="mt-3 divide-y divide-black/[0.05]">
                {[...invitations]
                  .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
                  .slice(0, 5)
                  .map((invitation) => (
                    <div key={invitation.id} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-ink">{invitation.title}</p>
                        <p className="truncate text-[10px] text-ink/40">
                          {userMap.get(invitation.userId)?.email ?? "Unknown owner"} · {relativeTime(invitation.updatedAt)}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide",
                          invitation.status === "published" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700",
                        )}
                      >
                        {invitation.status}
                      </span>
                    </div>
                  ))}
                {invitations.length === 0 && <p className="py-6 text-center text-xs text-ink/35">No invitations yet.</p>}
              </div>
            </section>

            <section className="rounded-3xl border border-black/[0.06] bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-medium">Newest couples</h2>
                <button type="button" onClick={() => setTab("users")} className="text-[10px] font-semibold text-gold-800 hover:underline">
                  Manage users
                </button>
              </div>
              <div className="mt-3 divide-y divide-black/[0.05]">
                {[...users]
                  .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                  .slice(0, 5)
                  .map((user) => (
                    <div key={user.id} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-ink">{user.fullName}</p>
                        <p className="truncate text-[10px] text-ink/40">{user.email}</p>
                      </div>
                      <span className="chip shrink-0 !py-0.5 !text-[9px]">{invitationsByOwner.get(user.id) ?? 0} invitations</span>
                    </div>
                  ))}
              </div>
            </section>
          </div>

          <section className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-black/[0.06] bg-white p-4">
              <Eye className="h-4 w-4 text-gold-700" />
              <p className="mt-2 font-display text-2xl">{formatNumber(totalVisits)}</p>
              <p className="text-[10px] font-semibold text-ink/45">Invitation visits</p>
            </div>
            <div className="rounded-2xl border border-black/[0.06] bg-white p-4">
              <Users className="h-4 w-4 text-gold-700" />
              <p className="mt-2 font-display text-2xl">{formatNumber(guestCount)}</p>
              <p className="text-[10px] font-semibold text-ink/45">Guests on lists</p>
            </div>
            <div className="rounded-2xl border border-black/[0.06] bg-white p-4">
              <HardDrive className="h-4 w-4 text-gold-700" />
              <p className="mt-2 font-display text-2xl">{formatBytes(storage.uploads)}</p>
              <p className="text-[10px] font-semibold text-ink/45">Uploaded media</p>
            </div>
          </section>
        </>
      )}

      {tab === "users" && (
        <section className="mt-6 overflow-hidden rounded-3xl border border-black/[0.06] bg-white">
          <div className="hidden grid-cols-[1.6fr_0.8fr_0.7fr_0.8fr_auto] gap-3 border-b border-black/[0.06] bg-[#faf7f1] px-5 py-3 text-[9px] font-bold uppercase tracking-[0.16em] text-ink/35 md:grid">
            <span>User</span>
            <span>Role</span>
            <span>Invitations</span>
            <span>Joined</span>
            <span className="text-right">Actions</span>
          </div>
          {users.map((user) => (
            <div key={user.id} className="grid gap-3 border-b border-black/[0.05] px-4 py-4 last:border-0 md:grid-cols-[1.6fr_0.8fr_0.7fr_0.8fr_auto] md:items-center md:px-5">
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-ink">
                  {user.fullName}
                  {user.id === currentUserId && <span className="ml-2 rounded-full bg-gold-100 px-2 py-0.5 text-[8px] font-bold uppercase text-gold-800">You</span>}
                </p>
                <p className="truncate text-[10px] text-ink/40">{user.email}</p>
              </div>
              <div>
                <select
                  value={user.role}
                  onChange={(event) => void setRole(user, event.target.value as "user" | "admin")}
                  disabled={user.id === currentUserId || busy === user.id}
                  className="rounded-lg border border-black/10 bg-white px-2 py-1 text-[10px] text-ink/60 outline-none disabled:opacity-50"
                  aria-label={`Role for ${user.fullName}`}
                >
                  <option value="user">User</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>
              <p className="text-[11px] text-ink/50">{invitationsByOwner.get(user.id) ?? 0}</p>
              <p className="text-[10px] text-ink/40">{formatDateShort(user.createdAt)}</p>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => removeUser(user)}
                  disabled={user.id === currentUserId || busy === user.id}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-wine-100 px-2.5 py-1.5 text-[10px] font-medium text-wine-700 hover:bg-wine-50 disabled:opacity-30"
                >
                  {busy === user.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
                  Delete
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {tab === "invitations" && (
        <section className="mt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink/30" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search invitations or owners…"
                className="field pl-9"
              />
            </div>
            <div className="flex gap-1.5">
              {(["all", "published", "draft"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setStatusFilter(value)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-[10px] font-semibold capitalize transition",
                    statusFilter === value ? "border-ink bg-ink text-cream" : "border-black/10 bg-white text-ink/50",
                  )}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-3xl border border-black/[0.06] bg-white">
            <div className="hidden grid-cols-[1.5fr_1fr_0.6fr_0.5fr_0.7fr_auto] gap-3 border-b border-black/[0.06] bg-[#faf7f1] px-5 py-3 text-[9px] font-bold uppercase tracking-[0.16em] text-ink/35 lg:grid">
              <span>Invitation</span>
              <span>Owner</span>
              <span>Status</span>
              <span>Visits</span>
              <span>Updated</span>
              <span className="text-right">Actions</span>
            </div>
            {filteredInvitations.length === 0 && (
              <p className="px-6 py-12 text-center text-xs text-ink/35">No invitations match this view.</p>
            )}
            {filteredInvitations.map((invitation) => (
              <div key={invitation.id} className="grid gap-3 border-b border-black/[0.05] px-4 py-4 last:border-0 lg:grid-cols-[1.5fr_1fr_0.6fr_0.5fr_0.7fr_auto] lg:items-center lg:px-5">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="hidden h-12 w-9 shrink-0 overflow-hidden rounded-md border border-black/10 sm:block">
                    <TemplateArt template={getTemplate(invitation.templateId)} compact />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-ink">{invitation.title}</p>
                    <p className="truncate text-[10px] text-ink/40">/invitation/{invitation.slug}</p>
                  </div>
                </div>
                <p className="truncate text-[10px] text-ink/50">{userMap.get(invitation.userId)?.email ?? "Deleted user"}</p>
                <span
                  className={cn(
                    "w-fit rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide",
                    invitation.status === "published" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700",
                  )}
                >
                  {invitation.status}
                </span>
                <p className="text-[10px] text-ink/45">{formatNumber(invitation.visits)}</p>
                <p className="text-[10px] text-ink/40">{relativeTime(invitation.updatedAt)}</p>
                <div className="flex flex-wrap items-center justify-end gap-1.5">
                  {invitation.status === "published" ? (
                    <Link
                      href={`/invitation/${invitation.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 rounded-lg border border-black/10 px-2 py-1.5 text-[10px] text-ink/55 hover:text-ink"
                    >
                      <ExternalLink className="h-3 w-3" /> Open
                    </Link>
                  ) : (
                    <Link
                      href={`/preview/${invitation.id}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 rounded-lg border border-black/10 px-2 py-1.5 text-[10px] text-ink/55 hover:text-ink"
                    >
                      <Eye className="h-3 w-3" /> Preview
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => togglePublish(invitation)}
                    disabled={busy === invitation.id}
                    className="inline-flex items-center gap-1 rounded-lg border border-black/10 px-2 py-1.5 text-[10px] text-ink/55 hover:text-ink disabled:opacity-40"
                  >
                    {busy === invitation.id ? <Loader2 className="h-3 w-3 animate-spin" /> : invitation.status === "published" ? <Archive className="h-3 w-3" /> : <Rocket className="h-3 w-3" />}
                    {invitation.status === "published" ? "Unpublish" : "Publish"}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeInvitation(invitation)}
                    disabled={busy === invitation.id}
                    className="inline-flex items-center gap-1 rounded-lg border border-wine-100 px-2 py-1.5 text-[10px] text-wine-700 hover:bg-wine-50 disabled:opacity-40"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === "templates" && (
        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TEMPLATES.map((template) => (
            <article key={template.id} className="overflow-hidden rounded-3xl border border-black/[0.06] bg-white">
              <div className="aspect-[16/10] overflow-hidden">
                <TemplateArt template={template} compact />
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-xl font-medium">{template.name}</h2>
                    <p className="font-khmer text-[10px] text-ink/40">{template.khmerName}</p>
                  </div>
                  <span className="chip shrink-0">{template.category}</span>
                </div>
                <p className="mt-2 text-[11px] leading-5 text-ink/50">{template.tagline}</p>
                <div className="mt-3 flex items-center justify-between border-t border-black/[0.05] pt-3">
                  <span className="text-[10px] text-ink/40">
                    {templateUsage.get(template.id) ?? 0} invitation{(templateUsage.get(template.id) ?? 0) === 1 ? "" : "s"} using it
                  </span>
                  <Link href={`/templates/${template.id}`} className="text-[10px] font-semibold text-gold-800 hover:underline">
                    View template
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {tab === "settings" && (
        <section className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="rounded-3xl border border-black/[0.06] bg-white p-6">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f7edda] text-gold-700">
              <Database className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-display text-2xl font-medium">Data &amp; storage</h2>
            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-ink/45">Persistence engine</dt>
                <dd className="font-medium">Local JSON store (data/db.json)</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink/45">Database size</dt>
                <dd className="font-medium">{formatBytes(storage.database)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink/45">Uploaded media</dt>
                <dd className="font-medium">{formatBytes(storage.uploads)} · public/uploads</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink/45">Hosted alternative</dt>
                <dd className="font-medium">Supabase (schema included)</dd>
              </div>
            </dl>
            <p className="mt-4 rounded-xl bg-[#faf7f1] p-3 text-[10px] leading-5 text-ink/45">
              This deployment is running in local-first mode, so it works without external
              credentials. For multi-instance hosting, apply <code className="font-mono">supabase/schema.sql</code> and follow the README&apos;s deployment section.
            </p>
          </div>

          <div className="rounded-3xl border border-black/[0.06] bg-white p-6">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#e9eef5] text-[#43577d]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-display text-2xl font-medium">Security &amp; limits</h2>
            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-ink/45">Authentication</dt>
                <dd className="font-medium">Scrypt passwords, signed HttpOnly session</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink/45">Image uploads</dt>
                <dd className="font-medium">JPG / PNG / WEBP · 8 MB</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink/45">Audio uploads</dt>
                <dd className="font-medium">MP3 / WAV / M4A / OGG · 20 MB</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink/45">RSVP rate limit</dt>
                <dd className="font-medium">6 responses / 10 min per device</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink/45">Public site URL</dt>
                <dd className="max-w-[220px] truncate font-medium">{origin || "http://localhost:3000"}</dd>
              </div>
            </dl>
          </div>
        </section>
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[80] flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-[11px] font-medium text-cream shadow-lift">
          {toast}
          <button type="button" onClick={() => setToast(null)} aria-label="Dismiss notification">
            <X className="h-3 w-3 opacity-60" />
          </button>
        </div>
      )}
    </div>
  );
}
