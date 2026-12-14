"use client";

import { useRef, useState } from "react";
import { HexColorPicker } from "react-colorful";
import { ImagePlus, Loader2, Trash2, Upload, X } from "lucide-react";
import { uploadToServer, type ClientUploadKind } from "@/lib/client-upload";
import { cn } from "@/lib/utils";

export function PanelSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-black/[0.06] bg-white p-4">
      <h3 className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink/45">{title}</h3>
      {description && <p className="mt-1 text-[11px] leading-5 text-ink/40">{description}</p>}
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}

export function Field({
  label,
  hint,
  children,
  htmlFor,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  htmlFor?: string;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="field-label">{label}</label>
      {children}
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  );
}

export function TextInput({
  value,
  onChange,
  placeholder,
  maxLength = 200,
  type = "text",
  id,
  min,
  max,
  step,
  disabled,
}: {
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  type?: string;
  id?: string;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
}) {
  return (
    <input
      id={id}
      type={type}
      value={value}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      placeholder={placeholder}
      maxLength={type === "number" ? undefined : maxLength}
      onChange={(event) => onChange(event.target.value)}
      className="field"
    />
  );
}

export function TextArea({
  value,
  onChange,
  placeholder,
  rows = 4,
  maxLength = 3000,
  id,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
  id?: string;
}) {
  return (
    <textarea
      id={id}
      value={value}
      rows={rows}
      placeholder={placeholder}
      maxLength={maxLength}
      onChange={(event) => onChange(event.target.value)}
      className="field resize-y leading-6"
    />
  );
}

export function SelectInput<T extends string>({
  value,
  onChange,
  options,
  id,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  id?: string;
}) {
  return (
    <select id={id} value={value} onChange={(event) => onChange(event.target.value as T)} className="field">
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-start justify-between gap-3 text-left"
    >
      <span>
        <span className="block text-xs font-semibold text-ink/80">{label}</span>
        {description && <span className="mt-0.5 block text-[10px] leading-4 text-ink/40">{description}</span>}
      </span>
      <span
        className={cn(
          "relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition",
          checked ? "bg-gold-500" : "bg-black/15",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition",
            checked ? "left-[18px]" : "left-0.5",
          )}
        />
      </span>
    </button>
  );
}

export function OptionCards<T extends string>({
  value,
  onChange,
  options,
  columns = 2,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string; description?: string }[];
  columns?: 2 | 3;
}) {
  return (
    <div className={cn("grid gap-2", columns === 3 ? "grid-cols-3" : "grid-cols-2")}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          aria-pressed={value === option.value}
          className={cn(
            "rounded-xl border px-3 py-2.5 text-left transition",
            value === option.value
              ? "border-gold-500 bg-gold-50 text-ink shadow-sm"
              : "border-black/10 bg-white text-ink/60 hover:border-ink/25",
          )}
        >
          <span className="block text-[11px] font-semibold">{option.label}</span>
          {option.description && <span className="mt-0.5 block text-[9px] leading-3.5 opacity-55">{option.description}</span>}
        </button>
      ))}
    </div>
  );
}

export function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <span className="field-label">{label}</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          className="h-9 w-9 shrink-0 rounded-lg border border-black/10 shadow-inner"
          style={{ backgroundColor: value }}
          aria-label={`Choose ${label}`}
        />
        <input
          value={value}
          onChange={(event) => {
            const next = event.target.value;
            onChange(next.startsWith("#") ? next : `#${next}`);
          }}
          maxLength={7}
          className="field font-mono !text-xs uppercase"
          aria-label={`${label} hex value`}
        />
      </div>
      {open && (
        <div className="absolute right-0 z-30 mt-2 rounded-2xl border border-black/10 bg-white p-3 shadow-lift">
          <HexColorPicker color={value} onChange={onChange} style={{ width: 200, height: 160 }} />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-2 w-full rounded-lg bg-ink py-1.5 text-[10px] font-semibold text-cream"
          >
            Done
          </button>
        </div>
      )}
    </div>
  );
}

export function ImageUpload({
  label,
  value,
  onChange,
  kind = "image",
  aspect = "square",
  hint,
  compact = false,
}: {
  label?: string;
  value: string;
  onChange: (url: string) => void;
  kind?: ClientUploadKind;
  aspect?: "square" | "portrait" | "wide";
  hint?: string;
  compact?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const uploaded = await uploadToServer(file, kind);
      onChange(uploaded.url);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const aspectClass = aspect === "portrait" ? "aspect-[3/4]" : aspect === "wide" ? "aspect-[16/9]" : "aspect-square";

  return (
    <div>
      {label && <span className="field-label">{label}</span>}
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void handleFiles(event.dataTransfer.files);
        }}
        className={cn(
          "relative overflow-hidden rounded-xl border border-dashed transition",
          dragging ? "border-gold-500 bg-gold-50" : "border-black/15 bg-[#faf7f1]",
          value ? "" : compact ? "p-3" : "p-5",
        )}
      >
        {value ? (
          <>
            <img
              src={value}
              alt=""
              className={cn(
                "w-full rounded-lg object-cover",
                compact ? "h-20" : aspectClass,
                aspect === "portrait" && !compact && "max-h-72",
              )}
            />
            <div className="absolute inset-x-0 bottom-0 flex justify-end gap-1.5 bg-gradient-to-t from-black/60 to-transparent p-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={busy}
                className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[9px] font-semibold text-ink hover:bg-white"
              >
                {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />}
                Replace
              </button>
              <button
                type="button"
                onClick={() => onChange("")}
                disabled={busy}
                className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[9px] font-semibold text-wine-700 hover:bg-white"
              >
                <Trash2 className="h-3 w-3" /> Remove
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="flex w-full flex-col items-center justify-center gap-1.5 py-2 text-center"
          >
            {busy ? (
              <Loader2 className="h-5 w-5 animate-spin text-gold-700" />
            ) : (
              <ImagePlus className="h-5 w-5 text-gold-700" />
            )}
            <span className="text-[11px] font-semibold text-ink/70">
              {busy ? "Uploading…" : "Click or drop an image"}
            </span>
            <span className="text-[9px] text-ink/35">JPG, PNG or WEBP · up to 8 MB</span>
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept={kind === "payment" ? "image/jpeg,image/png,image/webp" : "image/jpeg,image/png,image/webp"}
          className="hidden"
          onChange={(event) => void handleFiles(event.target.files)}
        />
      </div>
      {hint && <p className="field-hint">{hint}</p>}
      {error && (
        <p className="mt-1.5 flex items-start gap-1 text-[10px] leading-4 text-wine-700">
          <X className="mt-0.5 h-3 w-3 shrink-0" /> {error}
        </p>
      )}
    </div>
  );
}
