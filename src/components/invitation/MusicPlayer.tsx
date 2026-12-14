"use client";

import { useEffect, useRef, useState } from "react";
import { Music2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import type { MusicSettings } from "@/types/invitation";
import { cn } from "@/lib/utils";

interface MusicPlayerProps {
  music: MusicSettings;
  autoPlay: boolean;
  accent: string;
  surface: string;
  contained?: boolean;
}

/**
 * Floating music player. Audio only ever starts after a visitor interaction
 * (the entrance gate), respecting browser autoplay policies.
 */
export function MusicPlayer({ music, autoPlay, accent, surface, contained = false }: MusicPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(music.volume);
  const [expanded, setExpanded] = useState(false);
  const attemptedAutoPlay = useRef(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = muted;
  }, [volume, muted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.loop = music.loop && !music.endAt;
    if (audio.readyState >= 1 && music.startAt > 0) {
      audio.currentTime = Math.min(music.startAt, audio.duration || music.startAt);
    }
  }, [music.loop, music.startAt, music.endAt, music.url]);

  useEffect(() => {
    if (!autoPlay || attemptedAutoPlay.current) return;
    attemptedAutoPlay.current = true;
    const audio = audioRef.current;
    if (!audio) return;
    void audio.play().catch(() => setPlaying(false));
  }, [autoPlay]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      void audio.play().catch(() => setPlaying(false));
    } else {
      audio.pause();
    }
  };

  const onTimeUpdate = () => {
    const audio = audioRef.current;
    if (!audio || !music.endAt) return;
    if (audio.currentTime >= music.endAt) {
      if (music.loop) {
        audio.currentTime = music.startAt || 0;
        void audio.play().catch(() => setPlaying(false));
      } else {
        audio.pause();
      }
    }
  };

  return (
    <div
      className={cn(
        "z-40 flex items-center gap-2",
        contained ? "absolute bottom-4 right-3 sm:bottom-6 sm:right-5" : "fixed bottom-5 right-4 sm:bottom-7 sm:right-7",
      )}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      <div
        className={cn(
          "flex items-center overflow-hidden rounded-full border shadow-lg backdrop-blur-xl transition-all duration-500",
          expanded ? "w-[230px] opacity-100" : "w-0 border-transparent opacity-0",
        )}
        style={{
          backgroundColor: `${surface}e8`,
          borderColor: `${accent}44`,
          color: "#2a2118",
        }}
      >
        <div className="min-w-0 flex-1 px-4">
          <p className="truncate text-[10px] font-semibold uppercase tracking-[0.18em]" style={{ color: accent }}>
            Now playing
          </p>
          <p className="truncate text-[11px] text-black/55">{music.name || "Wedding music"}</p>
        </div>
        <button
          type="button"
          onClick={() => setMuted((value) => !value)}
          className="flex h-8 w-8 items-center justify-center rounded-full text-black/45 transition hover:text-black"
          aria-label={muted ? "Unmute music" : "Mute music"}
        >
          {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={muted ? 0 : volume}
          onChange={(event) => {
            const next = Number(event.target.value);
            setVolume(next);
            setMuted(next === 0);
          }}
          aria-label="Music volume"
          className="mr-4 h-1 w-14 cursor-pointer accent-current"
          style={{ accentColor: accent }}
        />
      </div>

      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause background music" : "Play background music"}
        className="relative flex h-13 w-13 items-center justify-center rounded-full border shadow-lg transition hover:scale-105"
        style={{
          backgroundColor: surface,
          borderColor: `${accent}66`,
          color: accent,
          width: 52,
          height: 52,
        }}
      >
        <span
          className={cn(
            "absolute inset-1.5 rounded-full border border-dashed opacity-60",
            playing && "animate-[spin_6s_linear_infinite]",
          )}
          style={{ borderColor: `${accent}55` }}
        />
        {playing ? <Pause className="relative h-4 w-4" /> : <Play className="relative ml-0.5 h-4 w-4" />}
        {!playing && <Music2 className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-current p-0.5 text-white" />}
      </button>

      <audio
        ref={audioRef}
        src={music.url}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={onTimeUpdate}
      />
    </div>
  );
}
