import Link from "next/link";
import { CalendarHeart, Eye, Plus, Sparkles, Users, MailCheck } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { listGuests, listInvitations, listRsvps } from "@/lib/db";
import { InvitationManager, type ManagedInvitation } from "@/components/dashboard/InvitationManager";
import { formatNumber } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  const invitations = await listInvitations(user.role === "admin" ? undefined : user.id);

  const managed: ManagedInvitation[] = await Promise.all(
    invitations.map(async (invitation) => {
      const [rsvps, guests] = await Promise.all([
        listRsvps(invitation.id),
        listGuests(invitation.id),
      ]);
      return {
        invitation,
        rsvpCount: rsvps.length,
        attendingGuests: rsvps
          .filter((rsvp) => rsvp.attendanceStatus === "attending")
          .reduce((sum, rsvp) => sum + Math.max(1, rsvp.attendeeCount), 0),
        guestCount: guests.length,
      };
    }),
  );

  const totalVisitors = invitations.reduce((sum, invitation) => sum + invitation.visits, 0);
  const totalRsvps = managed.reduce((sum, item) => sum + item.rsvpCount, 0);
  const expectedGuests = managed.reduce((sum, item) => sum + item.attendingGuests, 0);
  const published = invitations.filter((invitation) => invitation.status === "published").length;
  const firstName = user.fullName.split(/\s+/)[0] || "there";

  const stats = [
    {
      label: "Invitations",
      value: invitations.length,
      hint: `${published} published`,
      icon: CalendarHeart,
      tint: "bg-[#f7edda] text-gold-700",
    },
    {
      label: "Total visitors",
      value: totalVisitors,
      hint: "Across all invitations",
      icon: Eye,
      tint: "bg-[#eaf0ec] text-[#2f6b54]",
    },
    {
      label: "RSVP replies",
      value: totalRsvps,
      hint: `${expectedGuests} guests attending`,
      icon: MailCheck,
      tint: "bg-[#f2e7ef] text-[#8d4c5e]",
    },
    {
      label: "Expected guests",
      value: expectedGuests,
      hint: "Including plus-ones",
      icon: Users,
      tint: "bg-[#e9eef5] text-[#43577d]",
    },
  ];

  return (
    <div>
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Your workspace</p>
          <h1 className="mt-2 font-display text-4xl font-medium tracking-tight sm:text-5xl">
            Welcome back, <span className="italic text-gold-700">{firstName}</span>
          </h1>
          <p className="mt-2 text-sm text-ink/50">
            Everything for your wedding celebration, in one calm place.
          </p>
        </div>
        <Link href="/dashboard/new" className="btn-gold w-fit">
          <Plus className="h-4 w-4" />
          New invitation
        </Link>
      </header>

      <section className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Overview statistics">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-3xl border border-black/[0.06] bg-white p-4 shadow-[0_12px_36px_-28px_rgba(50,30,8,0.45)] sm:p-5">
            <span className={`flex h-9 w-9 items-center justify-center rounded-2xl ${stat.tint}`}>
              <stat.icon className="h-4 w-4" />
            </span>
            <p className="mt-4 font-body text-4xl font-semibold leading-none tracking-tight tabular-nums">{formatNumber(stat.value)}</p>
            <p className="mt-2 text-xs font-semibold text-ink/70">{stat.label}</p>
            <p className="mt-0.5 text-[11px] text-ink/40">{stat.hint}</p>
          </div>
        ))}
      </section>

      <section className="mt-10" id="invitations">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-medium sm:text-3xl">My wedding invitations</h2>
            <p className="mt-1 text-xs text-ink/45">Create, edit, publish and share your invitations.</p>
          </div>
        </div>
        <InvitationManager items={managed} />
      </section>

      {invitations.length === 0 && (
        <section className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            { icon: Sparkles, title: "Pick a template", text: "Six original Khmer themes to begin with." },
            { icon: Users, title: "Invite your guests", text: "Import a CSV list and track every reply." },
            { icon: Eye, title: "Share one link", text: "Rich previews on Telegram, WhatsApp and Facebook." },
          ].map((tip) => (
            <div key={tip.title} className="rounded-2xl border border-black/[0.06] bg-white/70 p-4">
              <tip.icon className="h-4 w-4 text-gold-700" />
              <p className="mt-2 text-xs font-semibold">{tip.title}</p>
              <p className="mt-1 text-[11px] leading-5 text-ink/45">{tip.text}</p>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
