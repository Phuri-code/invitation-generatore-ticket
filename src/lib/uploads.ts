import { promises as fs } from "node:fs";
import path from "node:path";

import {
  hostedCreateSignedUpload,
  hostedDeleteObject,
  hostedReadObjectHead,
  hostedUploadObject,
  isHosted,
} from "@/lib/hosted";
import type { Invitation } from "@/types/invitation";

export const UPLOAD_LIMITS = {
  image: 8 * 1024 * 1024,
  audio: 20 * 1024 * 1024,
  payment: 4 * 1024 * 1024,
} as const;

/** Runtime media deliberately lives outside `public/`, because Next does not
 *  serve files added to `public/` after the production build starts. */
export const UPLOAD_ROOT = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.join(process.cwd(), "storage", "uploads");

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const AUDIO_TYPES: Record<string, string> = {
  "audio/mpeg": "mp3",
  "audio/mp3": "mp3",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/wave": "wav",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "audio/m4a": "m4a",
  "audio/ogg": "ogg",
  "audio/vorbis": "ogg",
};

const EXTENSION_FALLBACK: Record<string, Record<string, string>> = {
  image: { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" },
  audio: { mp3: "audio/mpeg", wav: "audio/wav", m4a: "audio/mp4", ogg: "audio/ogg" },
  payment: { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" },
};

export type UploadKind = keyof typeof UPLOAD_LIMITS;

export interface StoredUpload {
  url: string;
  name: string;
  size: number;
  type: string;
}

export class UploadError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

function resolveMime(file: { name: string; type: string }, kind: UploadKind): string {
  const byMime = kind === "audio" ? AUDIO_TYPES[file.type] : IMAGE_TYPES[file.type];
  if (byMime) return file.type.toLowerCase();

  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const fallback = EXTENSION_FALLBACK[kind][extension];
  if (fallback) return fallback;

  throw new UploadError(
    kind === "audio"
      ? "Please upload an MP3, WAV, M4A or OGG audio file."
      : "Please upload a JPG, PNG or WEBP image.",
    415,
  );
}

function extensionFor(mime: string, kind: UploadKind): string {
  return kind === "audio" ? AUDIO_TYPES[mime] ?? "mp3" : IMAGE_TYPES[mime] ?? "jpg";
}

function startsWith(buffer: Buffer, bytes: number[], offset = 0): boolean {
  if (buffer.length < offset + bytes.length) return false;
  return bytes.every((byte, index) => buffer[offset + index] === byte);
}

/** Verify the file's magic bytes so a renamed executable cannot pose as media. */
function hasValidSignature(buffer: Buffer, mime: string): boolean {
  if (mime.startsWith("image/")) {
    if (mime === "image/jpeg") return startsWith(buffer, [0xff, 0xd8, 0xff]);
    if (mime === "image/png") return startsWith(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    if (mime === "image/webp") {
      return startsWith(buffer, [0x52, 0x49, 0x46, 0x46]) && startsWith(buffer, [0x57, 0x45, 0x42, 0x50], 8);
    }
    return false;
  }

  if (mime === "audio/mpeg" || mime === "audio/mp3") {
    return startsWith(buffer, [0x49, 0x44, 0x33]) || (buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0);
  }
  if (mime === "audio/wav" || mime === "audio/x-wav" || mime === "audio/wave") {
    return startsWith(buffer, [0x52, 0x49, 0x46, 0x46]) && startsWith(buffer, [0x57, 0x41, 0x56, 0x45], 8);
  }
  if (mime === "audio/mp4" || mime === "audio/x-m4a" || mime === "audio/m4a") {
    return startsWith(buffer, [0x66, 0x74, 0x79, 0x70], 4); // ftyp
  }
  if (mime === "audio/ogg" || mime === "audio/vorbis") {
    return startsWith(buffer, [0x4f, 0x67, 0x67, 0x53]); // OggS
  }
  return false;
}

function safeUserFolder(userId: string): string {
  const safeUserId = userId.replace(/[^a-zA-Z0-9_-]/g, "");
  if (!safeUserId) throw new UploadError("Invalid account.", 401);
  return safeUserId;
}

function cleanName(name: string, fallback: string): string {
  return (name || "").replace(/[^\w.\- ()]/g, "").slice(0, 160) || fallback;
}

function assertAllowedSize(size: number, kind: UploadKind): void {
  if (!size) throw new UploadError("The file is empty.");
  if (size > UPLOAD_LIMITS[kind]) {
    throw new UploadError(
      `This file is too large. Maximum size is ${Math.round(UPLOAD_LIMITS[kind] / 1024 / 1024)} MB.`,
      413,
    );
  }
}

/** Persist an uploaded file under the user's folder and return its public URL. */
export async function saveUpload(file: File, userId: string, kind: UploadKind): Promise<StoredUpload> {
  if (!file || typeof file === "string") throw new UploadError("No file received.");
  assertAllowedSize(file.size, kind);

  const safeUserId = safeUserFolder(userId);
  const mime = resolveMime(file, kind);
  const extension = extensionFor(mime, kind);
  const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${extension}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  if (!hasValidSignature(buffer, mime)) {
    throw new UploadError(
      "This file does not look like a valid media file. Please choose another file.",
      415,
    );
  }

  if (isHosted()) {
    // Hosted mode: media lives in the public Supabase Storage bucket.
    try {
      await hostedUploadObject(`${safeUserId}/${filename}`, buffer, mime);
    } catch (error) {
      console.error("Supabase upload failed", error);
      throw new UploadError("The upload failed. Please try again.", 502);
    }
  } else {
    const directory = path.join(UPLOAD_ROOT, safeUserId);
    await fs.mkdir(directory, { recursive: true });
    await fs.writeFile(path.join(directory, filename), buffer);
  }

  return {
    url: `/uploads/${safeUserId}/${filename}`,
    name: cleanName(file.name, filename),
    size: file.size,
    type: mime,
  };
}

export interface DirectUploadTicket {
  direct: true;
  uploadUrl: string;
  path: string;
  mime: string;
}

/**
 * Hosted mode upload step 1: issue a short-lived signed Storage URL so the
 * browser can upload large photos/music directly to Supabase, bypassing the
 * serverless request body limit (4.5 MB on Vercel).
 */
export async function createDirectUploadTicket(
  input: { name: string; type: string; size: number; kind: UploadKind },
  userId: string,
): Promise<DirectUploadTicket> {
  assertAllowedSize(input.size, input.kind);
  const safeUserId = safeUserFolder(userId);
  const mime = resolveMime({ name: input.name, type: input.type }, input.kind);
  const extension = extensionFor(mime, input.kind);
  const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${extension}`;
  const objectPath = `${safeUserId}/${filename}`;
  const { signedUrl } = await hostedCreateSignedUpload(objectPath);
  return { direct: true, uploadUrl: signedUrl, path: objectPath, mime };
}

/**
 * Hosted mode upload step 2: after the browser uploads the file, verify its
 * size and magic bytes server-side. Invalid files are deleted immediately.
 */
export async function completeDirectUpload(
  input: { path: string; name: string; kind: UploadKind },
  userId: string,
): Promise<StoredUpload> {
  const safeUserId = safeUserFolder(userId);
  const objectPath = input.path;
  const filename = objectPath.split("/").pop() ?? "";
  if (
    !objectPath.startsWith(`${safeUserId}/`) ||
    objectPath.includes("..") ||
    !/^[A-Za-z0-9._-]+$/.test(filename)
  ) {
    throw new UploadError("Invalid upload path.", 400);
  }

  const extension = filename.split(".").pop()?.toLowerCase() ?? "";
  const mime = EXTENSION_FALLBACK[input.kind][extension];
  if (!mime) throw new UploadError("This file type is not allowed.", 415);

  const head = await hostedReadObjectHead(objectPath);
  if (!head) throw new UploadError("No file received.", 400);

  try {
    assertAllowedSize(head.size, input.kind);
    if (!hasValidSignature(head.buffer, mime)) {
      throw new UploadError(
        "This file does not look like a valid media file. Please choose another file.",
        415,
      );
    }
  } catch (error) {
    await hostedDeleteObject(objectPath).catch(() => undefined);
    throw error;
  }

  return {
    url: `/uploads/${objectPath}`,
    name: cleanName(input.name, filename),
    size: head.size,
    type: mime,
  };
}

/** Every locally stored file referenced by an invitation. */
export function invitationMediaUrls(invitation: Invitation): string[] {
  const urls = [
    invitation.coverPhoto,
    invitation.thankYouPhoto,
    invitation.music?.url ?? "",
    invitation.qr?.paymentImage ?? "",
    ...invitation.photos.map((photo) => photo.url),
  ];
  return [...new Set(urls)].filter((url) => url.startsWith("/uploads/"));
}

/** Delete files no longer referenced by any invitation. */
export async function pruneOrphanUploads(
  candidates: string[],
  remainingInvitations: Invitation[],
  ownerId: string,
  isAdmin = false,
): Promise<void> {
  const stillUsed = new Set(remainingInvitations.flatMap((invitation) => invitationMediaUrls(invitation)));
  await Promise.all(
    candidates
      .filter((url) => !stillUsed.has(url))
      .map((url) => deleteUpload(url, ownerId, isAdmin)),
  );
}

/** Delete a file that lives under the user's own upload folder. */
export async function deleteUpload(url: string, userId: string, isAdmin = false): Promise<boolean> {
  if (!url.startsWith("/uploads/")) return false;
  const relative = url.replace(/^\/uploads\//, "").replace(/\\/g, "/");
  if (relative.includes("..")) return false;

  const [owner] = relative.split("/");
  if (!isAdmin && owner !== userId) return false;

  if (isHosted()) return hostedDeleteObject(relative);

  const target = path.join(UPLOAD_ROOT, relative);
  if (!target.startsWith(`${UPLOAD_ROOT}${path.sep}`)) return false;

  try {
    await fs.unlink(target);
    return true;
  } catch {
    return false;
  }
}
