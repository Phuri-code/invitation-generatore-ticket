import { requireUser } from "@/lib/auth";
import { AccountForm } from "@/components/dashboard/AccountForm";
import { formatDateShort } from "@/lib/utils";

export const metadata = { title: "Account settings" };

export default async function SettingsPage() {
  const user = await requireUser("/dashboard/settings");

  return (
    <div>
      <header>
        <p className="eyebrow">Your account</p>
        <h1 className="mt-2 font-display text-4xl font-medium tracking-tight sm:text-5xl">Settings</h1>
        <p className="mt-2 text-sm text-ink/50">Manage your profile and the password used to sign in.</p>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <AccountForm user={user} />

        <aside className="space-y-3">
          <div className="rounded-3xl border border-black/[0.06] bg-white p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/40">Account</p>
            <dl className="mt-4 space-y-3 text-xs">
              <div>
                <dt className="text-ink/40">Member since</dt>
                <dd className="mt-0.5 font-medium">{formatDateShort(user.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-ink/40">Role</dt>
                <dd className="mt-0.5 font-medium capitalize">{user.role}</dd>
              </div>
              <div>
                <dt className="text-ink/40">Account ID</dt>
                <dd className="mt-0.5 truncate font-mono text-[10px] text-ink/40">{user.id}</dd>
              </div>
            </dl>
          </div>
          <div className="rounded-3xl border border-gold-400/20 bg-gold-50/60 p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-800/60">Privacy</p>
            <p className="mt-2 text-[11px] leading-5 text-ink/50">
              Only you can see drafts and guest responses. Published invitations are publicly
              viewable by anyone with the link. Administrators can moderate content but never see
              your password.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
