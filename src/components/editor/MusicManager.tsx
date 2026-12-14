"use client";

import { useRef, useState } from "react";
import { Loader2, Music4, Pause, Play, RefreshCw, Trash2, Volume2 } from "lucide-react";
import type { MusicSettings } from "@/types/invitation";
import { deleteUploadedFile, uploadToServer } from "@/lib/client-upload";
import { cn } from "@/lib/utils";

interface MusicManagerProps {
  music: MusicSettings | null;
  onChange: (music: MusicSettings | null) => void;
}

function formatSeconds(total: number): string {
  if (!Number.isFinite(total)) return "0:00";
  const minutes = Math.floor(total / 60);
  const seconds = Math.floor(total % 60);
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function MusicManager({ music, onChange }: MusicManagerProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const uploaded = await uploadToServer(file, "audio");
      onChange({
        url: uploaded.url,
        name: uploaded.name,
        loop: true,
        volume: music?.volume ?? 0.55,
        startAt: 0,
        endAt: null,
      });
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const remove = async () => {
    if (!music) return;
    if (!window.confirm("Remove this music from the invitation?")) return;
    audioRef.current?.pause();
    const url = music.url;
    onChange(null);
    setTimeout(() => void deleteUploadedFile(url), 2200);
  };

  if (!music) {
    return (
      <div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="flex w-full flex-col items-center gap-2 rounded-2xl border border-dashed border-black/15 bg-[#faf7f1] p-6 transition hover:border-gold-400 hover:bg-gold-50/40"
        >
          {busy ? (
            <Loader2 className="h-6 w-6 animate-spin text-gold-700" />
          ) : (
            <Music4 className="h-6 w-6 text-gold-700" />
          )}
          <span className="text-xs font-semibold text-ink/70">
            {busy ? "Uploading your music…" : "Upload background music"}
          </span>
          <span className="text-[10px] text-ink/35">MP3, WAV, M4A or OGG · up to 20 MB</span>
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="audio/mpeg,audio/mp3,audio/wav,audio/x-wav,audio/mp4,audio/x-m4a,audio/ogg"
          className="hidden"
          onChange={(event) => void upload(event.target.files?.[0])}
        />
        {error && <p className="mt-2 rounded-lg bg-wine-50 px-3 py-2 text-[10px] text-wine-700">{error}</p>}
        <p className="field-hint mt-2">
          Music starts only after a guest taps “Open invitation”, respecting browser autoplay
          rules.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-gold-500/25 bg-gradient-to-br from-[#2a1c12] to-[#3b2818] p-4 text-cream">
        <div className="flex items-center gap-3">
          <div className="relative flex h-12 w-12 items-center justify-center rounded-full border border-gold-300/40 bg-black/30 text-gold-200">
            <span
              className={cn(
                "absolute inset-1.5 rounded-full border border-dashed border-gold-300/30",
                playing && "animate-[spin_5s_linear_infinite]",
              )}
            />
            <Music4 className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold">{music.name}</p>
            <p className="mt-0.5 text-[10px] text-cream/45">
              {musicsizeLabel(music)} · loops {music.loop ? "on" : "off"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const audio = audioRef.current;
              if (!audio) return;
              if (audio.paused) void audio.play().catch(() => setPlaying(false));
              else audio.pause();
            }}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-400 text-[#2a2113] transition hover:bg-gold-300"
            aria-label={playing ? "Pause music" : "Play music"}
          >
            {playing ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
          </button>
        </div>

        <div className="mt-3">
          <div className="h-1 overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-gold-400 transition-[width]"
              style={{ width: `${duration ? Math.min(100, (current / duration) * 100) : 0}%` }}
            />
          </div>
          <div className="mt-1.5 flex justify-between text-[9px] tabular-nums text-cream/40">
            <span>{formatSeconds(current)}</span>
            <span>{formatSeconds(duration)}</span>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <Volume2 className="h-3.5 w-3.5 text-cream/50" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={music.volume}
            onChange={(event) => {
              const volume = Number(event.target.value);
              if (audioRef.current) audioRef.current.volume = volume;
              onChange({ ...music, volume });
            }}
            className="h-1 flex-1 cursor-pointer accent-gold-400"
            aria-label="Preview volume"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[9px] text-cream/70 hover:border-white/35"
          >
            <RefreshCw className="h-3 w-3" /> Replace
          </button>
          <button
            type="button"
            onClick={remove}
            className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[9px] text-rose-200/80 hover:border-rose-200/40"
          >
            <Trash2 className="h-3 w-3" /> Remove
          </button>
        </div>

        <audio
          ref={audioRef}
          src={music.url}
          loop={music.loop}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
          onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)}
        />
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="audio/mpeg,audio/mp3,audio/wav,audio/x-wav,audio/mp4,audio/x-m4a,audio/ogg"
        className="hidden"
        onChange={(event) => void upload(event.target.files?.[0])}
      />

      <label className="flex items-center justify-between rounded-xl border border-black/10 bg-white px-3.5 py-2.5">
        <span className="text-xs font-medium text-ink/70">Loop the music</span>
        <input
          type="checkbox"
          checked={music.loop}
          onChange={(event) => onChange({ ...music, loop: event.target.checked })}
          className="h-4 w-4 accent-gold-600"
        />
      </label>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="field-label" htmlFor="music-start">Start at (seconds)</label>
          <input
            id="music-start"
            type="number"
            min={0}
            max={3600}
            value={music.startAt}
            onChange={(event) => onChange({ ...music, startAt: Math.max(0, Number(event.target.value) || 0) })}
            className="field"
          />
        </div>
        <div>
          <label className="field-label" htmlFor="music-end">End at (optional)</label>
          <input
            id="music-end"
            type="number"
            min={0}
            max={3600}
            value={music.endAt ?? ""}
            placeholder="Full track"
            onChange={(event) =>
              onChange({
                ...music,
                endAt: event.target.value === "" ? null : Math.max(0, Number(event.target.value) || 0),
              })
            }
            className="field"
          />
        </div>
      </div>
      {music.endAt !== null && music.endAt <= music.startAt && (
        <p className="text-[10px] text-wine-700">End time must be after the start time.</p>
      )}
      {error && <p className="rounded-lg bg-wine-50 px-3 py-2 text-[10px] text-wine-700">{error}</p>}
    </div>
  );
}

function musicsizeLabel(music: MusicSettings): string {
  return music.name.split(".").pop()?.toUpperCase() || "Audio";
}
