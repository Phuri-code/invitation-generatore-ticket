export type ClientUploadKind = "image" | "audio" | "payment";

export interface UploadedFile {
  url: string;
  name: string;
  size: number;
  type: string;
}

const MAX_SIZES: Record<ClientUploadKind, number> = {
  image: 8 * 1024 * 1024,
  audio: 20 * 1024 * 1024,
  payment: 4 * 1024 * 1024,
};

interface DirectTicket {
  direct: true;
  uploadUrl: string;
  path: string;
  mime: string;
}

async function readError(response: Response, fallback: string): Promise<string> {
  const data = (await response.json().catch(() => ({}))) as { error?: string };
  return data.error ?? fallback;
}

/**
 * Upload a file and return its stored public URL (`/uploads/...`).
 * Local mode posts the file to /api/upload. Hosted mode asks the server for a
 * signed Supabase Storage URL and uploads straight from the browser, so large
 * files work on serverless hosts too.
 */
export async function uploadToServer(file: File, kind: ClientUploadKind): Promise<UploadedFile> {
  if (file.size > MAX_SIZES[kind]) {
    throw new Error(
      `“${file.name}” is too large. Maximum size is ${Math.round(MAX_SIZES[kind] / 1024 / 1024)} MB.`,
    );
  }

  // Step 1: check whether direct (hosted) upload is available.
  const signResponse = await fetch("/api/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "sign",
      kind,
      name: file.name,
      type: file.type,
      size: file.size,
    }),
  });
  if (!signResponse.ok) {
    throw new Error(await readError(signResponse, "Upload failed. Please try again."));
  }
  const signed = (await signResponse.json().catch(() => ({}))) as { ticket?: DirectTicket };
  const ticket = signed.ticket;

  if (ticket?.direct) {
    // Step 2: upload the file directly to Supabase Storage with the signed URL.
    const uploadResponse = await fetch(ticket.uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": ticket.mime, "x-upsert": "false" },
      body: file,
    }).catch(() => null);
    if (!uploadResponse || !uploadResponse.ok) {
      throw new Error("Upload failed. Please check your connection and try again.");
    }

    // Step 3: server verifies size + magic bytes and deletes invalid files.
    const completeResponse = await fetch("/api/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "complete", kind, path: ticket.path, name: file.name }),
    });
    const completed = (await completeResponse.json().catch(() => ({}))) as {
      upload?: UploadedFile;
      error?: string;
    };
    if (!completeResponse.ok || !completed.upload) {
      throw new Error(completed.error ?? "Upload failed. Please try again.");
    }
    return completed.upload;
  }

  // Local mode: send the file through the server as before.
  const formData = new FormData();
  formData.append("file", file);
  formData.append("kind", kind);

  const response = await fetch("/api/upload", { method: "POST", body: formData });
  const data = (await response.json().catch(() => ({}))) as {
    upload?: UploadedFile;
    error?: string;
  };
  if (!response.ok || !data.upload) {
    throw new Error(data.error ?? "Upload failed. Please try again.");
  }
  return data.upload;
}

/** Best-effort removal of an uploaded file from storage. */
export async function deleteUploadedFile(url: string): Promise<void> {
  if (!url.startsWith("/uploads/")) return;
  await fetch("/api/upload", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  }).catch(() => undefined);
}
