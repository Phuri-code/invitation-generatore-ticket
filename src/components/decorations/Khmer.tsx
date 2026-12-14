import { cn } from "@/lib/utils";

/** Original geometric Khmer-inspired motifs, drawn as inline SVG. */

export function LotusMark({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 64 48" fill="none" aria-hidden="true" className={className} style={style}>
      <path
        d="M32 43C20 38 13 30 13 21c5 0 9 2 12 5-1-8 2-14 7-18 5 4 8 10 7 18 3-3 7-5 12-5 0 9-7 17-19 22Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M32 43c-6-6-9-13-8-20 3 1 6 3 8 6 2-3 5-5 8-6 1 7-2 14-8 20Z"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path d="M5 43h54" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

export function GoldDivider({ className, tone = "currentColor" }: { className?: string; tone?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-3", className)} aria-hidden="true">
      <span className="h-px w-14 bg-gradient-to-r from-transparent to-current opacity-50 sm:w-24" />
      <svg viewBox="0 0 72 20" className="h-4 w-16" fill="none" style={{ color: tone }}>
        <path d="M2 10h16M54 10h16" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity=".6" />
        <path d="M36 2l5 8-5 8-5-8 5-8Z" stroke="currentColor" strokeWidth="1.1" />
        <path d="M26 10c3-4 7-4 10 0-3 4-7 4-10 0ZM36 10c3-4 7-4 10 0-3 4-7 4-10 0Z" stroke="currentColor" strokeWidth=".9" opacity=".75" />
        <circle cx="36" cy="10" r="1.4" fill="currentColor" />
      </svg>
      <span className="h-px w-14 bg-gradient-to-l from-transparent to-current opacity-50 sm:w-24" />
    </div>
  );
}

export function CornerFlourish({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className={className}>
      <path d="M4 116V38C4 18 18 4 38 4h78" stroke="currentColor" strokeWidth="1.2" opacity=".65" />
      <path d="M4 96V60c0-12 8-20 20-20h36" stroke="currentColor" strokeWidth=".9" opacity=".45" />
      <path d="M12 116V72c0-8 5-13 13-13h31" stroke="currentColor" strokeWidth=".8" opacity=".3" />
      <path
        d="M32 52c0-10 7-18 18-22 3 12-2 22-12 26 8 0 14 4 16 11-10 2-18-3-22-15Z"
        stroke="currentColor"
        strokeWidth="1"
        opacity=".8"
      />
      <circle cx="30" cy="30" r="2" fill="currentColor" opacity=".8" />
      <circle cx="48" cy="14" r="1.3" fill="currentColor" opacity=".6" />
    </svg>
  );
}

export function TempleArch({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 48" fill="none" aria-hidden="true" className={className}>
      <path d="M4 44V26C4 12 14 2 28 2h264c14 0 24 10 24 24v18" stroke="currentColor" strokeWidth="1" opacity=".5" />
      <path d="M0 44h320M28 12c22 8 28 22 28 32M292 12c-22 8-28 22-28 32M80 6c8 14 10 26 8 38M240 6c-8 14-10 26-8 38M160 2c-6 14-6 28 0 42M120 4c4 14 4 28-4 40M200 4c-4 14-4 28 4 40" stroke="currentColor" strokeWidth=".7" opacity=".3" />
    </svg>
  );
}

export function SealMonogram({ initials, className }: { initials: string; className?: string }) {
  return (
    <div className={cn("relative flex h-20 w-20 items-center justify-center", className)}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
        <circle cx="50" cy="50" r="47" stroke="currentColor" strokeWidth=".8" opacity=".5" />
        <circle cx="50" cy="50" r="41" stroke="currentColor" strokeWidth="1.2" opacity=".8" strokeDasharray="1 4" />
        <path d="M50 3l4 7-4 7-4-7 4-7ZM50 83l4 7-4 7-4-7 4-7ZM3 50l7-4 7 4-7 4-7-4ZM83 50l7-4 7 4-7 4-7-4Z" fill="currentColor" opacity=".6" />
      </svg>
      <span className="font-display text-2xl tracking-[0.08em]">{initials}</span>
    </div>
  );
}

export function FloralSpray({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 200" fill="none" aria-hidden="true" className={className}>
      <path d="M80 196c0-48 2-96 12-138" stroke="currentColor" strokeWidth="1" opacity=".55" />
      <path d="M82 148c-16-4-28-15-34-32 17 0 30 9 36 24M88 112c14-4 24-14 29-29-15 1-27 9-32 22M84 86c-12-5-20-14-23-27 13 1 22 8 26 20" stroke="currentColor" strokeWidth="1" opacity=".6" />
      <path d="M94 58c0-14 7-26 20-34 5 16-1 30-14 38 10 2 18 8 22 18-14 2-25-5-28-22Z" stroke="currentColor" strokeWidth="1.1" opacity=".8" />
      <ellipse cx="44" cy="58" rx="12" ry="20" transform="rotate(-34 44 58)" stroke="currentColor" strokeWidth=".9" opacity=".55" />
      <ellipse cx="118" cy="140" rx="10" ry="17" transform="rotate(38 118 140)" stroke="currentColor" strokeWidth=".9" opacity=".45" />
      <circle cx="60" cy="122" r="1.6" fill="currentColor" opacity=".7" />
      <circle cx="104" cy="92" r="1.3" fill="currentColor" opacity=".6" />
    </svg>
  );
}

const PETAL_POSITIONS = [
  { left: "8%", delay: "0s", duration: "19s", scale: "0.7", opacity: "0.45" },
  { left: "17%", delay: "4s", duration: "24s", scale: "1", opacity: "0.35" },
  { left: "28%", delay: "9s", duration: "21s", scale: "0.55", opacity: "0.5" },
  { left: "38%", delay: "2s", duration: "27s", scale: "0.85", opacity: "0.3" },
  { left: "49%", delay: "12s", duration: "23s", scale: "0.65", opacity: "0.4" },
  { left: "58%", delay: "6s", duration: "26s", scale: "1.1", opacity: "0.28" },
  { left: "68%", delay: "14s", duration: "20s", scale: "0.6", opacity: "0.42" },
  { left: "78%", delay: "3s", duration: "25s", scale: "0.9", opacity: "0.32" },
  { left: "88%", delay: "10s", duration: "22s", scale: "0.75", opacity: "0.38" },
  { left: "95%", delay: "7s", duration: "28s", scale: "0.5", opacity: "0.3" },
];

/** Slow drifting petals. Deterministic positions avoid hydration mismatches. */
export function PetalField({ className, color = "#e7b6c2" }: { className?: string; color?: string }) {
  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden="true">
      {PETAL_POSITIONS.map((petal, index) => (
        <span
          key={index}
          className="absolute -top-10 block animate-drift"
          style={{
            left: petal.left,
            animationDelay: petal.delay,
            animationDuration: petal.duration,
            opacity: Number(petal.opacity),
            transform: `scale(${petal.scale})`,
          }}
        >
          <svg width="18" height="26" viewBox="0 0 18 26" fill="none">
            <path
              d="M9 1C14 6 17 11 17 16c0 5-3.6 9-8 9s-8-4-8-9C1 11 4 6 9 1Z"
              fill={color}
              opacity=".55"
            />
            <path d="M9 5c3 4 4 8 4 11 0 3-1.8 5-4 5s-4-2-4-5c0-3 1-7 4-11Z" fill="#fff" opacity=".2" />
          </svg>
        </span>
      ))}
    </div>
  );
}

const DUST_POSITIONS = [
  { left: "6%", top: "18%", delay: "0s", size: 3 },
  { left: "14%", top: "62%", delay: "2.4s", size: 2 },
  { left: "24%", top: "34%", delay: "1.2s", size: 4 },
  { left: "33%", top: "76%", delay: "3.6s", size: 2 },
  { left: "45%", top: "22%", delay: "0.8s", size: 3 },
  { left: "54%", top: "58%", delay: "4.4s", size: 2 },
  { left: "64%", top: "12%", delay: "2s", size: 4 },
  { left: "72%", top: "48%", delay: "5.2s", size: 3 },
  { left: "82%", top: "28%", delay: "1.6s", size: 2 },
  { left: "91%", top: "68%", delay: "3s", size: 3 },
  { left: "38%", top: "88%", delay: "4.8s", size: 2 },
  { left: "58%", top: "82%", delay: "0.4s", size: 3 },
];

/** Fine gold dust that gently twinkles. */
export function GoldDust({ className, color = "#e6c56b" }: { className?: string; color?: string }) {
  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden="true">
      {DUST_POSITIONS.map((dot, index) => (
        <span
          key={index}
          className="absolute rounded-full animate-pulse"
          style={{
            left: dot.left,
            top: dot.top,
            width: dot.size,
            height: dot.size,
            backgroundColor: color,
            boxShadow: `0 0 ${dot.size * 3}px ${color}`,
            animationDelay: dot.delay,
            animationDuration: "4s",
            opacity: 0.7,
          }}
        />
      ))}
    </div>
  );
}

/** Soft radial light used behind covers. */
export function Glow({ className, color = "#c9a227" }: { className?: string; color?: string }) {
  return (
    <div
      className={cn("pointer-events-none absolute inset-0", className)}
      aria-hidden="true"
      style={{
        background: `radial-gradient(60% 50% at 50% 40%, ${color}22 0%, transparent 70%)`,
      }}
    />
  );
}

export function EnvelopeFlap({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 300" fill="none" aria-hidden="true" className={className} preserveAspectRatio="none">
      <path d="M0 0l200 150L400 0" stroke="currentColor" strokeWidth="1" opacity=".35" />
    </svg>
  );
}
