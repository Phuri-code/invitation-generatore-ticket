"use client";

import { useEffect, useState } from "react";
import { zonedTimeToUtc } from "@/lib/utils";
import type { InvitationCopy } from "@/lib/i18n";

interface CountdownProps {
  weddingDate: string;
  timeZone: string;
  copy: InvitationCopy;
  accent: string;
}

interface Remaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  arrived: boolean;
}

function calculate(target: number): Remaining {
  const distance = target - Date.now();
  if (distance <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, arrived: true };
  return {
    days: Math.floor(distance / 86_400_000),
    hours: Math.floor((distance / 3_600_000) % 24),
    minutes: Math.floor((distance / 60_000) % 60),
    seconds: Math.floor((distance / 1000) % 60),
    arrived: false,
  };
}

export function Countdown({ weddingDate, timeZone, copy, accent }: CountdownProps) {
  const [remaining, setRemaining] = useState<Remaining | null>(null);

  useEffect(() => {
    const target = zonedTimeToUtc(weddingDate, timeZone).getTime();
    setRemaining(calculate(target));
    const timer = setInterval(() => setRemaining(calculate(target)), 1000);
    return () => clearInterval(timer);
  }, [weddingDate, timeZone]);

  const units = remaining
    ? [
        { value: remaining.days, label: copy.days },
        { value: remaining.hours, label: copy.hours },
        { value: remaining.minutes, label: copy.minutes },
        { value: remaining.seconds, label: copy.seconds },
      ]
    : [
        { value: 0, label: copy.days },
        { value: 0, label: copy.hours },
        { value: 0, label: copy.minutes },
        { value: 0, label: copy.seconds },
      ];

  if (remaining?.arrived) {
    return (
      <p className="mx-auto max-w-lg text-center text-sm leading-7 opacity-75">{copy.almostHere}</p>
    );
  }

  return (
    <div className="mx-auto grid max-w-xl grid-cols-4 gap-2 @md:gap-3">
      {units.map((unit) => (
        <div
          key={unit.label}
          className="relative flex flex-col items-center justify-center rounded-2xl border px-1 py-4 backdrop-blur-sm @md:py-5"
          style={{ borderColor: `${accent}4d`, backgroundColor: "rgba(255,255,255,0.28)" }}
        >
          <span className="font-body text-3xl font-semibold leading-none tabular-nums @md:text-4xl">
            {String(unit.value).padStart(2, "0")}
          </span>
          <span
            className="mt-2 text-[8px] font-semibold uppercase tracking-[0.2em] @md:text-[9px]"
            style={{ color: accent }}
          >
            {unit.label}
          </span>
          <span
            className="absolute left-1/2 top-0 h-1 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ backgroundColor: accent, opacity: 0.55 }}
            aria-hidden="true"
          />
        </div>
      ))}
    </div>
  );
}
