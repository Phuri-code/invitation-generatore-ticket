import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { GoldDivider, LotusMark } from "@/components/decorations/Khmer";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#1c1510] px-6 text-center text-cream">
      <div className="absolute inset-0 khmer-pattern opacity-15" aria-hidden="true" />
      <div className="relative">
        <Logo tone="light" />
        <LotusMark className="mx-auto mt-14 h-12 w-12 text-gold-400" />
        <p className="mt-8 text-[10px] font-semibold uppercase tracking-[0.34em] text-gold-300">404 · Page not found</p>
        <h1 className="mt-4 font-display text-4xl font-medium tracking-tight sm:text-6xl">
          This page has wandered off
          <span className="block italic text-gold-300">to another celebration.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-cream/55">
          The link may have changed, or the invitation may have been unpublished. If a couple
          shared a link with you, please ask them for an updated one.
        </p>
        <GoldDivider className="my-8 text-gold-400/50" />
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="btn-gold">
            Return home <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/templates" className="btn border border-cream/20 text-cream hover:bg-white/[0.06]">
            Explore templates
          </Link>
        </div>
      </div>
    </main>
  );
}
