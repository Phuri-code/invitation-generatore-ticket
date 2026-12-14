import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Language, RsvpResponse } from "@/types/invitation";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Turn a name into a clean, URL-safe slug (ASCII fallback for Khmer). */
export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function makeSlug(groom: string, bride: string): string {
  const base = slugify(`${groom}-and-${bride}`);
  return base || `wedding-${Math.random().toString(36).slice(2, 8)}`;
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length >= 3 && slug.length <= 80;
}

export function formatBytes(bytes: number): string {
  if (!bytes) return "0 KB";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/**
 * Convert a wall-clock date string ("2027-12-20T17:00") in an IANA timezone
 * to a real UTC instant. Used by the countdown so it is correct worldwide.
 */
export function zonedTimeToUtc(localDateTime: string, timeZone: string): Date {
  const match = localDateTime
    .replace(" ", "T")
    .match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2}))?)?/);
  if (!match) return new Date(localDateTime);

  const [, y, mo, d, h = "00", mi = "00", s = "00"] = match;
  const utcGuess = Date.UTC(+y, +mo - 1, +d, +h, +mi, +s);

  const offsetAt = (instant: number) => {
    try {
      const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone,
        hour12: false,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
      const parts = Object.fromEntries(
        formatter.formatToParts(new Date(instant)).map((part) => [part.type, part.value]),
      );
      const asUtc = Date.UTC(
        Number(parts.year),
        Number(parts.month) - 1,
        Number(parts.day),
        Number(parts.hour === "24" ? 0 : parts.hour),
        Number(parts.minute),
        Number(parts.second),
      );
      return asUtc - instant;
    } catch {
      return 0;
    }
  };

  let result = utcGuess - offsetAt(utcGuess);
  result = utcGuess - offsetAt(result);
  return new Date(result);
}

const MONTHS = {
  en: [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ],
  enShort: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  km: [
    "មករា", "កុម្ភៈ", "មីនា", "មេសា", "ឧសភា", "មិថុនា",
    "កក្កដា", "សីហា", "កញ្ញា", "តុលា", "វិច្ឆិកា", "ធ្នូ",
  ],
  zh: ["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"],
} as const;

const WEEKDAYS = {
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  km: ["ថ្ងៃអាទិត្យ", "ថ្ងៃច័ន្ទ", "ថ្ងៃអង្គារ", "ថ្ងៃពុធ", "ថ្ងៃព្រហស្បតិ៍", "ថ្ងៃសុក្រ", "ថ្ងៃសៅរ៍"],
  zh: ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"],
} as const;

/** Numeric calendar parts in a specific IANA time zone (locale-independent). */
function zonedDateParts(instant: Date, timeZone: string) {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(instant);
    const map = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    return {
      year: Number(map.year),
      month: Number(map.month),
      day: Number(map.day),
      hour: Number(map.hour === "24" ? "0" : map.hour),
      minute: Number(map.minute),
    };
  } catch {
    return {
      year: instant.getUTCFullYear(),
      month: instant.getUTCMonth() + 1,
      day: instant.getUTCDate(),
      hour: instant.getUTCHours(),
      minute: instant.getUTCMinutes(),
    };
  }
}

export function formatWeddingDate(
  weddingDate: string,
  timeZone: string,
  language: Language,
  style: "long" | "short" = "long",
): string {
  const parts = zonedDateParts(zonedTimeToUtc(weddingDate, timeZone), timeZone);
  if (!parts.year || !parts.month || !parts.day) return weddingDate.slice(0, 10);

  const weekday = new Date(Date.UTC(parts.year, parts.month - 1, parts.day)).getUTCDay();
  const month = parts.month - 1;

  if (language === "km") {
    return style === "short"
      ? `${parts.day} ${MONTHS.km[month]} ${parts.year}`
      : `${WEEKDAYS.km[weekday]} ទី ${parts.day} ខែ${MONTHS.km[month]} ឆ្នាំ ${parts.year}`;
  }
  if (language === "zh") {
    const base = `${parts.year}年${parts.month}月${parts.day}日`;
    return style === "short" ? base : `${base} ${WEEKDAYS.zh[weekday]}`;
  }
  return style === "short"
    ? `${parts.day} ${MONTHS.enShort[month]} ${parts.year}`
    : `${WEEKDAYS.en[weekday]}, ${parts.day} ${MONTHS.en[month]} ${parts.year}`;
}

export function formatWeddingTime(weddingDate: string, timeZone: string): string {
  const parts = zonedDateParts(zonedTimeToUtc(weddingDate, timeZone), timeZone);
  const hour = parts.hour % 12 || 12;
  const suffix = parts.hour >= 12 ? "PM" : "AM";
  return `${hour}:${String(parts.minute).padStart(2, "0")} ${suffix}`;
}

export function formatEventDate(date: string, language: Language): string {
  const match = date.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return date;
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  const weekday = new Date(Date.UTC(year, monthIndex, day)).getUTCDay();

  if (language === "km") return `${WEEKDAYS.km[weekday]} ទី ${day} ខែ${MONTHS.km[monthIndex]} ឆ្នាំ ${year}`;
  if (language === "zh") return `${year}年${monthIndex + 1}月${day}日`;
  return `${day} ${MONTHS.en[monthIndex]} ${year}`;
}

export function formatEventTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  if (Number.isNaN(h)) return time;
  const suffix = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${String(m || 0).padStart(2, "0")} ${suffix}`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export function formatDateShort(value: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function relativeTime(value: string): string {
  const seconds = Math.round((Date.now() - new Date(value).getTime()) / 1000);
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return formatter.format(-Math.round(seconds / size), unit);
  }
  return "just now";
}

export function rsvpSummary(
  rsvps: RsvpResponse[],
  invited: number,
): { attending: number; notAttending: number; maybe: number; pending: number; expectedGuests: number } {
  const attending = rsvps.filter((r) => r.attendanceStatus === "attending");
  const expectedGuests = attending.reduce((sum, r) => sum + Math.max(1, r.attendeeCount), 0);
  return {
    attending: attending.length,
    notAttending: rsvps.filter((r) => r.attendanceStatus === "not_attending").length,
    maybe: rsvps.filter((r) => r.attendanceStatus === "maybe").length,
    pending: Math.max(0, invited - rsvps.length),
    expectedGuests,
  };
}

export function absoluteUrl(path: string): string {
  const base =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function readInitialsColor(seed: string): string {
  const palette = ["#8d2237", "#a86f24", "#5b3b79", "#2f6b54", "#8d4c5e", "#43577d"];
  const hash = [...seed].reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return palette[hash % palette.length];
}

export function escapeCsvCell(value: string | number): string {
  const text = String(value ?? "");
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}
