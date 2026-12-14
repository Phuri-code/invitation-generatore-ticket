"use client";

import { useState } from "react";
import { CheckCircle2, Heart, Loader2 } from "lucide-react";
import type { RsvpSettings } from "@/types/invitation";
import type { Language } from "@/types/invitation";
import type { InvitationCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface RsvpFormProps {
  invitationId: string;
  settings: RsvpSettings;
  copy: InvitationCopy;
  language: Language;
  accent: string;
  preview: boolean;
}

type Attendance = "attending" | "not_attending" | "maybe";

export function RsvpForm({ invitationId, settings, copy, language, accent, preview }: RsvpFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [attendance, setAttendance] = useState<Attendance>("attending");
  const [guests, setGuests] = useState(1);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const maxGuests = settings.allowPlusOnes ? Math.max(1, settings.maxAttendees) : 1;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (preview) {
      setError(copy.previewNote);
      return;
    }
    if (name.trim().length < 2) {
      setError(copy.yourName);
      return;
    }
    if (settings.phoneRequired && !phone.trim()) {
      setError(copy.phone);
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invitationId,
          guestName: name.trim(),
          phone: phone.trim(),
          attendanceStatus: attendance,
          attendeeCount: attendance === "attending" ? guests : 0,
          message: message.trim(),
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Your response could not be saved. Please try again.");
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (submitted) {
    return (
      <div
        className="mx-auto max-w-md rounded-3xl border px-6 py-10 text-center"
        style={{ borderColor: `${accent}55`, backgroundColor: "rgba(255,255,255,0.55)" }}
      >
        <span
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-full"
          style={{ backgroundColor: `${accent}22`, color: accent }}
        >
          <CheckCircle2 className="h-7 w-7" />
        </span>
        <p className="mt-4 font-display text-2xl">{copy.rsvpThanks}</p>
        {settings.thankYou && <p className="mt-2 text-sm leading-6 opacity-60">{settings.thankYou}</p>}
        <Heart className="mx-auto mt-5 h-4 w-4" style={{ color: accent }} />
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="mx-auto max-w-xl rounded-3xl border p-5 text-left backdrop-blur-sm @md:p-7"
      style={{ borderColor: `${accent}55`, backgroundColor: "rgba(255,255,255,0.5)" }}
    >
      <p className="text-center text-sm leading-6 opacity-60">{copy.rsvpIntro}</p>

      <div className="mt-6 grid gap-4 @md:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] opacity-60">
            {copy.yourName}
          </span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Sok Chanthou"
            required
            maxLength={120}
            className="w-full rounded-xl border bg-white/80 px-3.5 py-2.5 text-sm text-[#2a2118] outline-none transition placeholder:text-black/25 focus:ring-4"
            style={{ borderColor: `${accent}44`, ["--tw-ring-color" as string]: `${accent}22` }}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] opacity-60">
            {settings.phoneRequired ? copy.phone : copy.phoneOptional}
          </span>
          <input
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="+855 12 345 678"
            inputMode="tel"
            maxLength={40}
            required={settings.phoneRequired}
            className="w-full rounded-xl border bg-white/80 px-3.5 py-2.5 text-sm text-[#2a2118] outline-none transition placeholder:text-black/25 focus:ring-4"
            style={{ borderColor: `${accent}44`, ["--tw-ring-color" as string]: `${accent}22` }}
          />
        </label>
      </div>

      <fieldset className="mt-5">
        <legend className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] opacity-60">
          {copy.attendance}
        </legend>
        <div className="grid gap-2 @md:grid-cols-3">
          {(
            [
              { value: "attending", label: copy.attending },
              { value: "not_attending", label: copy.notAttending },
              { value: "maybe", label: copy.maybe },
            ] as { value: Attendance; label: string }[]
          ).map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setAttendance(option.value)}
              aria-pressed={attendance === option.value}
              className={cn(
                "rounded-xl border px-3 py-2.5 text-xs font-medium transition",
                attendance === option.value ? "text-[#2a2118] shadow-sm" : "bg-white/40 text-black/50 hover:bg-white/70",
              )}
              style={{
                borderColor: attendance === option.value ? accent : `${accent}33`,
                backgroundColor: attendance === option.value ? `${accent}22` : undefined,
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      </fieldset>

      {attendance === "attending" && settings.allowPlusOnes && maxGuests > 1 && (
        <label className="mt-5 block">
          <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] opacity-60">
            {copy.numberOfGuests}
          </span>
          <select
            value={guests}
            onChange={(event) => setGuests(Number(event.target.value))}
            className="w-full rounded-xl border bg-white/80 px-3.5 py-2.5 text-sm text-[#2a2118] outline-none"
            style={{ borderColor: `${accent}44` }}
          >
            {Array.from({ length: maxGuests }, (_, index) => index + 1).map((count) => (
              <option key={count} value={count}>
                {language === "km"
                  ? `${count} នាក់`
                  : language === "zh"
                    ? `${count} 位`
                    : `${count} ${count === 1 ? "guest" : "guests"}`}
              </option>
            ))}
          </select>
        </label>
      )}

      <label className="mt-5 block">
        <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] opacity-60">
          {copy.guestNote}
        </span>
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          rows={3}
          maxLength={600}
          placeholder="Congratulations!"
          className="w-full resize-none rounded-xl border bg-white/80 px-3.5 py-2.5 text-sm text-[#2a2118] outline-none transition placeholder:text-black/25"
          style={{ borderColor: `${accent}44` }}
        />
      </label>

      {error && (
        <p className="mt-4 rounded-xl border border-wine-200 bg-wine-50 px-3 py-2 text-xs text-wine-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-[#241b10] transition hover:brightness-105 disabled:opacity-60"
        style={{ backgroundColor: accent }}
      >
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        {busy ? copy.sending : copy.sendRsvp}
      </button>
      {preview && <p className="mt-3 text-center text-[10px] opacity-40">{copy.previewNote}</p>}
    </form>
  );
}
