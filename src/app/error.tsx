"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Logo } from "@/components/shared/Logo";
import { LotusMark } from "@/components/decorations/Khmer";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cream px-6 text-center">
      <Logo />
      <LotusMark className="mt-14 h-12 w-12 text-gold-600" />
      <h1 className="mt-6 font-display text-4xl font-medium tracking-tight text-ink sm:text-5xl">
        Something interrupted the celebration
      </h1>
      <p className="mt-4 max-w-md text-sm leading-7 text-ink/55">
        An unexpected error occurred. Your saved work is safe. Please try again — if the
        problem continues, contact hello@khmervows.com.
      </p>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={reset} className="btn-primary">
          Try again
        </button>
        <Link href="/" className="btn-outline">
          Return home
        </Link>
      </div>
      <p className="mt-8 text-[10px] uppercase tracking-[0.2em] text-ink/30">
        Khmer Vows · អញ្ជើញមង្គលការ
      </p>
    </main>
  );
}
