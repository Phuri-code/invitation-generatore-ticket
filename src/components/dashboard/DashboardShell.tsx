"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { cn, initials } from "@/lib/utils";

interface DashboardUser {
  id: string;
  fullName: string;
  email: string;
  role: "user" | "admin";
}

const NAV = [
  { href: "/dashboard", label: "My invitations", icon: LayoutDashboard, exact: true },
  { href: "/templates", label: "Templates", icon: Sparkles, exact: false },
  { href: "/dashboard/settings", label: "Account settings", icon: Settings, exact: true },
];

export function DashboardShell({
  user,
  children,
}: {
  user: DashboardUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const signOut = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  const links = user.role === "admin"
    ? [...NAV, { href: "/admin", label: "Admin console", icon: ShieldCheck, exact: true }]
    : NAV;

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="px-6 pb-6 pt-7">
        <Logo tone="light" />
      </div>

      <nav className="flex-1 space-y-1 px-4" aria-label="Dashboard navigation">
        <p className="px-3 pb-2 text-[9px] font-semibold uppercase tracking-[0.28em] text-cream/30">
          Workspace
        </p>
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-medium transition",
              isActive(link.href, link.exact)
                ? "bg-gold-400/15 text-gold-200"
                : "text-cream/60 hover:bg-white/[0.05] hover:text-cream",
            )}
          >
            <link.icon className="h-4 w-4" />
            {link.label}
          </Link>
        ))}

        <div className="pt-5">
          <p className="px-3 pb-2 text-[9px] font-semibold uppercase tracking-[0.28em] text-cream/30">
            Shortcuts
          </p>
          <Link
            href="/dashboard/new"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-medium text-cream/60 transition hover:bg-white/[0.05] hover:text-cream"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full border border-gold-400/50 text-gold-300">
              +
            </span>
            New invitation
          </Link>
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-medium text-cream/60 transition hover:bg-white/[0.05] hover:text-cream"
          >
            <ExternalLink className="h-4 w-4" />
            Back to website
          </Link>
        </div>
      </nav>

      <div className="m-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-400/20 font-display text-sm text-gold-200">
            {initials(user.fullName)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-cream">{user.fullName}</p>
            <p className="truncate text-[10px] text-cream/40">{user.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={signOut}
          disabled={signingOut}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 py-2 text-[11px] font-medium text-cream/60 transition hover:border-white/25 hover:text-cream disabled:opacity-50"
        >
          <LogOut className="h-3.5 w-3.5" />
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f7f2e8]">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] bg-[#1c1510] lg:block">
        <div className="absolute inset-0 khmer-pattern opacity-10" aria-hidden="true" />
        <div className="relative h-full">{sidebar}</div>
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-black/[0.06] bg-cream/90 px-4 backdrop-blur-xl lg:hidden">
        <Logo compact />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white"
          aria-label="Open dashboard menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-label="Close dashboard menu"
          />
          <div className="absolute inset-y-0 left-0 w-[280px] bg-[#1c1510] shadow-2xl">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-3 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full text-cream/60 hover:bg-white/10"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebar}
          </div>
        </div>
      )}

      <div className="lg:pl-[264px]">
        <main className="mx-auto w-full max-w-[1240px] px-5 py-8 sm:px-8 sm:py-10">{children}</main>
      </div>
    </div>
  );
}
