import Link from "next/link";
import { LotusMark } from "@/components/decorations/Khmer";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  tone = "dark",
  compact = false,
}: {
  className?: string;
  tone?: "dark" | "light";
  compact?: boolean;
}) {
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-2.5", className)} aria-label="Khmer Vows home">
      <span
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-full border transition group-hover:rotate-6",
          tone === "dark" ? "border-gold-500/40 bg-gold-100/50 text-gold-700" : "border-white/30 bg-white/10 text-gold-200",
        )}
      >
        <LotusMark className="h-6 w-6" />
      </span>
      <span className="leading-none">
        <span
          className={cn(
            "block font-display text-[22px] font-semibold tracking-tight",
            tone === "dark" ? "text-ink" : "text-cream",
          )}
        >
          Khmer Vows
        </span>
        {!compact && (
          <span
            className={cn(
              "mt-0.5 block text-[10px] font-medium uppercase tracking-[0.28em]",
              tone === "dark" ? "text-ink/45" : "text-cream/60",
            )}
          >
            អញ្ជើញមង្គលការ
          </span>
        )}
      </span>
    </Link>
  );
}
