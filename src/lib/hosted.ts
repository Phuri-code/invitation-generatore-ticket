import type { Database } from "@/types/invitation";

/**
 * Hosted mode adapter (Supabase).
 *
 * When SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are configured the app stores
 * its JSON state in the `app_state` table and media files in the public
 * `wedding-media` storage bucket, instead of the local filesystem. This is
 * what makes the app safe to deploy on serverless hosts (Vercel) where the
 * local disk is ephemeral and read-only.
 *
 * The server-only service-role key bypasses RLS; it must never be exposed to
 * the browser. Setup SQL lives in `supabase/hosted.sql`.
 */

const STATE_TABLE = "app_state";
const STATE_ID = "main";
export const MEDIA_BUCKET = "wedding-media";
const MAX_MUTATE_ATTEMPTS = 10;

function supabaseUrl(): string {
  return (process.env.SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
}

function serviceKey(): string {
  return (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
}

/** True when hosted storage is configured. Local mode is used otherwise. */
export function isHosted(): boolean {
  return Boolean(supabaseUrl() && serviceKey());
}

function authHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const key = serviceKey();
  return { apikey: key, Authorization: `Bearer ${key}`, ...extra };
}

function emptyDatabase(): Database {
  return { users: [], invitations: [], guests: [], rsvps: [] };
}

function normaliseDatabase(raw: unknown): Database {
  const source = (raw ?? {}) as Partial<Database>;
  return {
    users: Array.isArray(source.users) ? source.users : [],
    invitations: Array.isArray(source.invitations) ? source.invitations : [],
    guests: Array.isArray(source.guests) ? source.guests : [],
    rsvps: Array.isArray(source.rsvps) ? source.rsvps : [],
  };
}

async function describeFailure(response: Response): Promise<string> {
  const text = await response.text().catch(() => "");
  return `HTTP ${response.status}${text ? `: ${text.slice(0, 300)}` : ""}`;
}

interface StateRow {
  data: Database;
  version: number;
}

async function fetchState(): Promise<StateRow | null> {
  const response = await fetch(
    `${supabaseUrl()}/rest/v1/${STATE_TABLE}?id=eq.${STATE_ID}&select=data,version`,
    {
      headers: authHeaders({ Accept: "application/json" }),
      cache: "no-store",
    },
  );
  if (!response.ok) {
    throw new Error(
      `Supabase database read failed (${await describeFailure(response)}). ` +
        "Did you run supabase/hosted.sql in the Supabase SQL editor?",
    );
  }
  const rows = (await response.json()) as Array<{ data?: unknown; version?: number | string }>;
  const row = Array.isArray(rows) ? rows[0] : undefined;
  if (!row) return null;
  return { data: normaliseDatabase(row.data), version: Number(row.version ?? 1) };
}

/** Read the hosted state row, creating the empty initial row when missing. */
export async function hostedReadState(): Promise<StateRow> {
  const existing = await fetchState();
  if (existing) return existing;

  const insert = await fetch(`${supabaseUrl()}/rest/v1/${STATE_TABLE}?on_conflict=id`, {
    method: "POST",
    headers: authHeaders({
      "Content-Type": "application/json",
      Prefer: "resolution=ignore-duplicates,return=minimal",
    }),
    body: JSON.stringify({ id: STATE_ID, data: emptyDatabase(), version: 1 }),
    cache: "no-store",
  });
  if (!insert.ok && insert.status !== 409) {
    throw new Error(
      `Supabase database initialisation failed (${await describeFailure(insert)}). ` +
        "Did you run supabase/hosted.sql in the Supabase SQL editor?",
    );
  }

  const created = await fetchState();
  if (!created) throw new Error("Supabase database state could not be initialised.");
  return created;
}

async function hostedWriteState(database: Database, expectedVersion: number): Promise<boolean> {
  const response = await fetch(
    `${supabaseUrl()}/rest/v1/${STATE_TABLE}?id=eq.${STATE_ID}&version=eq.${expectedVersion}`,
    {
      method: "PATCH",
      headers: authHeaders({
        "Content-Type": "application/json",
        Prefer: "return=representation",
      }),
      body: JSON.stringify({
        data: database,
        version: expectedVersion + 1,
        updated_at: new Date().toISOString(),
      }),
      cache: "no-store",
    },
  );
  if (!response.ok) {
    throw new Error(`Supabase database write failed (${await describeFailure(response)}).`);
  }
  const rows = (await response.json().catch(() => [])) as unknown[];
  return Array.isArray(rows) && rows.length > 0;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Optimistic read-modify-write against the hosted state row. When two
 * requests race, the loser re-runs its mutator on fresh data and retries.
 */
export async function hostedMutate<T>(
  mutator: (database: Database) => T | Promise<T>,
): Promise<T> {
  for (let attempt = 1; attempt <= MAX_MUTATE_ATTEMPTS; attempt++) {
    const { data, version } = await hostedReadState();
    const draft = structuredClone(data);
    const result = await mutator(draft);
    if (await hostedWriteState(draft, version)) return result;
    await wait(30 + Math.floor(Math.random() * 120));
  }
  throw new Error("The database is busy right now. Please try again in a moment.");
}

// ---------------------------------------------------------------------------
// Storage helpers
// ---------------------------------------------------------------------------

function encodePath(objectPath: string): string {
  return objectPath
    .split("/")
    .filter(Boolean)
    .map(encodeURIComponent)
    .join("/");
}

function storageObjectUrl(objectPath: string): string {
  return `${supabaseUrl()}/storage/v1/object/${MEDIA_BUCKET}/${encodePath(objectPath)}`;
}

/** Public URL for an object in the public `wedding-media` bucket. */
export function hostedPublicUploadUrl(objectPath: string): string {
  return `${supabaseUrl()}/storage/v1/object/public/${MEDIA_BUCKET}/${encodePath(objectPath)}`;
}

/** Upload an object with the service-role key (server-side uploads). */
export async function hostedUploadObject(
  objectPath: string,
  body: BodyInit,
  contentType: string,
): Promise<void> {
  const response = await fetch(storageObjectUrl(objectPath), {
    method: "POST",
    headers: authHeaders({
      "Content-Type": contentType,
      "cache-control": "max-age=31536000",
      "x-upsert": "false",
    }),
    body,
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Supabase storage upload failed (${await describeFailure(response)}).`);
  }
}

/** Create a short-lived signed URL so the browser can upload directly to Storage. */
export async function hostedCreateSignedUpload(
  objectPath: string,
): Promise<{ signedUrl: string; token: string }> {
  const response = await fetch(
    `${supabaseUrl()}/storage/v1/object/upload/sign/${MEDIA_BUCKET}/${encodePath(objectPath)}`,
    {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: "{}",
      cache: "no-store",
    },
  );
  if (!response.ok) {
    throw new Error(`Supabase signed upload failed (${await describeFailure(response)}).`);
  }
  const data = (await response.json()) as { url?: string; token?: string };
  if (!data.url || !data.token) throw new Error("Supabase signed upload returned no URL.");
  const absolute = data.url.startsWith("http")
    ? data.url
    : `${supabaseUrl()}/storage/v1${data.url.startsWith("/") ? "" : "/"}${data.url}`;
  return { signedUrl: absolute, token: data.token };
}

/** Fetch the first bytes of a stored object (used to verify magic bytes). */
export async function hostedReadObjectHead(
  objectPath: string,
  bytes = 32,
): Promise<{ buffer: Buffer; contentType: string; size: number } | null> {
  const headers = authHeaders({ Range: `bytes=0-${Math.max(0, bytes - 1)}` });
  let response = await fetch(storageObjectUrl(objectPath), {
    headers,
    cache: "no-store",
  });
  if (response.status === 404 || response.status === 400) return null;
  if (!response.ok && response.status !== 206) {
    throw new Error(`Supabase storage read failed (${await describeFailure(response)}).`);
  }

  const contentType = response.headers.get("content-type") ?? "application/octet-stream";
  // Range replies put the total size in Content-Range: bytes 0-31/12345
  const contentRange = response.headers.get("content-range");
  let size = Number(response.headers.get("content-length") ?? 0);
  if (contentRange) {
    const match = /\/(\d+)\s*$/.exec(contentRange);
    if (match) size = Number(match[1]);
  } else if (response.status === 200) {
    size = Number(response.headers.get("content-length") ?? 0);
  }
  if (!size) {
    // Some proxies ignore Range: fall back to object metadata via HEAD.
    const info = await fetch(storageObjectUrl(objectPath), {
      method: "HEAD",
      headers: authHeaders(),
      cache: "no-store",
    });
    if (!info.ok) return null;
    size = Number(info.headers.get("content-length") ?? 0);
    if (response.status === 200) {
      const buffer = Buffer.from(await response.arrayBuffer());
      return { buffer: buffer.subarray(0, bytes), contentType, size };
    }
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  return { buffer: buffer.subarray(0, bytes), contentType, size };
}

/** Delete an object from the media bucket. */
export async function hostedDeleteObject(objectPath: string): Promise<boolean> {
  const response = await fetch(storageObjectUrl(objectPath), {
    method: "DELETE",
    headers: authHeaders(),
    cache: "no-store",
  });
  return response.ok;
}

/** Recursively total the size of all objects in the media bucket. */
export async function hostedStorageSize(): Promise<number> {
  let total = 0;
  const walk = async (prefix: string): Promise<void> => {
    const pageSize = 1000;
    for (let offset = 0; ; offset += pageSize) {
      const response = await fetch(
        `${supabaseUrl()}/storage/v1/object/list/${MEDIA_BUCKET}`,
        {
          method: "POST",
          headers: authHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify({
            prefix,
            limit: pageSize,
            offset,
            sortBy: { column: "name", order: "asc" },
          }),
          cache: "no-store",
        },
      );
      if (!response.ok) return;
      const items = (await response.json()) as Array<{
        name: string;
        id: string | null;
        metadata?: { size?: number } | null;
      }>;
      if (!Array.isArray(items) || items.length === 0) return;
      for (const item of items) {
        const path = prefix ? `${prefix}/${item.name}` : item.name;
        if (item.id === null || !item.metadata) await walk(path);
        else total += Number(item.metadata.size ?? 0);
      }
      if (items.length < pageSize) return;
    }
  };
  try {
    await walk("");
  } catch {
    return total;
  }
  return total;
}

/** Rough size of the hosted JSON state, for the admin storage panel. */
export async function hostedDatabaseSize(): Promise<number> {
  try {
    const { data } = await hostedReadState();
    return Buffer.byteLength(JSON.stringify(data), "utf8");
  } catch {
    return 0;
  }
}
