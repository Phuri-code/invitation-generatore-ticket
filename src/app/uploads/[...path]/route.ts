import { promises as fs } from "node:fs";
import path from "node:path";
import { UPLOAD_ROOT } from "@/lib/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIME_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".m4a": "audio/mp4",
  ".ogg": "audio/ogg",
};

function resolveFile(segments: string[]): string | null {
  if (!segments.length) return null;
  if (
    segments.some(
      (segment) =>
        !segment ||
        segment === "." ||
        segment === ".." ||
        segment.includes("/") ||
        segment.includes("\\"),
    )
  ) {
    return null;
  }

  const target = path.resolve(UPLOAD_ROOT, ...segments);
  if (target !== UPLOAD_ROOT && !target.startsWith(`${UPLOAD_ROOT}${path.sep}`)) {
    return null;
  }
  return target;
}

function headersFor(file: string, size: number): Headers {
  const headers = new Headers({
    "Content-Type": MIME_TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream",
    "Content-Length": String(size),
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
    "Content-Disposition": "inline",
  });
  return headers;
}

/**
 * Streams runtime-uploaded photographs, music and payment QR images.
 * Next's production server only serves `public/` files that existed at build
 * time, so files written after upload are served from `storage/uploads` here.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path: segments } = await params;
  const file = resolveFile(segments);
  if (!file) return new Response("Not found", { status: 404 });

  let size: number;
  try {
    const info = await fs.stat(file);
    if (!info.isFile()) return new Response("Not found", { status: 404 });
    size = info.size;
  } catch {
    return new Response("Not found", { status: 404 });
  }

  const range = request.headers.get("range");
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (match) {
      const start = match[1] ? Number(match[1]) : 0;
      const end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
      if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= size) {
        return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
      }
      const length = end - start + 1;
      const handle = await fs.open(file, "r");
      try {
        const chunk = Buffer.alloc(length);
        await handle.read(chunk, 0, length, start);
        const headers = headersFor(file, length);
        headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
        return new Response(chunk, { status: 206, headers });
      } finally {
        await handle.close();
      }
    }
  }

  const buffer = await fs.readFile(file);
  return new Response(buffer, { status: 200, headers: headersFor(file, buffer.length) });
}

export async function HEAD(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path: segments } = await params;
  const file = resolveFile(segments);
  if (!file) return new Response(null, { status: 404 });
  try {
    const info = await fs.stat(file);
    if (!info.isFile()) return new Response(null, { status: 404 });
    return new Response(null, { status: 200, headers: headersFor(file, info.size) });
  } catch {
    return new Response(null, { status: 404 });
  }
}
