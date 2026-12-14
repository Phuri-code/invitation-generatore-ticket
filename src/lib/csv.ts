import { escapeCsvCell } from "@/lib/utils";

/** Parse CSV text (supports quoted cells, escaped quotes and CRLF). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (inQuotes) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          cell += '"';
          index += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cell += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(cell.trim());
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[index + 1] === "\n") index += 1;
      row.push(cell.trim());
      if (row.some((value) => value.length > 0)) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }

  row.push(cell.trim());
  if (row.some((value) => value.length > 0)) rows.push(row);
  return rows;
}

export interface ParsedGuestRow {
  name: string;
  phone: string;
  email: string;
  note: string;
}

const HEADER_ALIASES: Record<keyof ParsedGuestRow, string[]> = {
  name: ["name", "guest", "guest name", "full name", "ឈ្មោះ"],
  phone: ["phone", "phone number", "mobile", "telephone", "លេខទូរស័ព្ទ"],
  email: ["email", "e-mail", "mail"],
  note: ["note", "notes", "message", "remark", "កំណត់សម្គាល់"],
};

/** Convert CSV into guest rows. Falls back to name,phone,email,note column order. */
export function csvToGuests(text: string): { guests: ParsedGuestRow[]; skipped: number } {
  const rows = parseCsv(text).filter((row) => row.some((cell) => cell.trim().length > 0));
  if (rows.length === 0) return { guests: [], skipped: 0 };

  const headerRow = rows[0].map((cell) => cell.trim().toLowerCase());
  const looksLikeHeader = headerRow.some((cell) => HEADER_ALIASES.name.includes(cell));
  const columns: Record<keyof ParsedGuestRow, number> = {
    name: 0,
    phone: 1,
    email: 2,
    note: 3,
  };

  if (looksLikeHeader) {
    for (const key of Object.keys(HEADER_ALIASES) as (keyof ParsedGuestRow)[]) {
      const index = headerRow.findIndex((cell) => HEADER_ALIASES[key].includes(cell));
      columns[key] = index;
    }
  }

  const dataRows = looksLikeHeader ? rows.slice(1) : rows;
  const guests: ParsedGuestRow[] = [];
  let skipped = 0;

  for (const row of dataRows) {
    const name = (columns.name >= 0 ? row[columns.name] : "")?.trim() ?? "";
    if (!name) {
      skipped += 1;
      continue;
    }
    guests.push({
      name: name.slice(0, 120),
      phone: (columns.phone >= 0 ? row[columns.phone] : "")?.trim().slice(0, 40) ?? "",
      email: (columns.email >= 0 ? row[columns.email] : "")?.trim().slice(0, 160) ?? "",
      note: (columns.note >= 0 ? row[columns.note] : "")?.trim().slice(0, 400) ?? "",
    });
    if (guests.length >= 1000) break;
  }

  return { guests, skipped };
}

export function guestsToCsv(
  rows: { name: string; phone: string; email: string; invitationStatus: string; rsvp?: string; attendees?: number }[],
): string {
  const header = ["Name", "Phone", "Email", "Invitation status", "RSVP", "Attendees"];
  const lines = [header.map(escapeCsvCell).join(",")];
  for (const row of rows) {
    lines.push(
      [
        escapeCsvCell(row.name),
        escapeCsvCell(row.phone),
        escapeCsvCell(row.email),
        escapeCsvCell(row.invitationStatus),
        escapeCsvCell(row.rsvp ?? "pending"),
        escapeCsvCell(row.attendees ?? 0),
      ].join(","),
    );
  }
  return `\uFEFF${lines.join("\r\n")}`;
}
