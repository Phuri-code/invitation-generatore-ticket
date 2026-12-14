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

/** Upload a file to /api/upload and return its stored public URL. */
export async function uploadToServer(file: File, kind: ClientUploadKind): Promise<UploadedFile> {
  if (file.size > MAX_SIZES[kind]) {
    throw new Error(
      `“${file.name}” is too large. Maximum size is ${Math.round(MAX_SIZES[kind] / 1024 / 1024)} MB.`,
    );
  }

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

/** Best-effort removal of an uploaded file from disk. */
export async function deleteUploadedFile(url: string): Promise<void> {
  if (!url.startsWith("/uploads/")) return;
  await fetch("/api/upload", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  }).catch(() => undefined);
}
