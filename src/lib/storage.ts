import { promises as fs } from "node:fs";
import path from "node:path";
import { UPLOAD_ROOT } from "@/lib/uploads";

/** Recursively measure a directory. Used for admin storage reporting. */
export async function directorySize(directory: string): Promise<number> {
  let total = 0;
  try {
    const entries = await fs.readdir(directory, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        total += await directorySize(fullPath);
      } else if (entry.isFile()) {
        const stat = await fs.stat(fullPath);
        total += stat.size;
      }
    }
  } catch {
    return 0;
  }
  return total;
}

export async function uploadsSize(): Promise<number> {
  return directorySize(UPLOAD_ROOT);
}

export async function databaseSize(): Promise<number> {
  const dataDir = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(process.cwd(), "data");
  try {
    const stat = await fs.stat(path.join(dataDir, "db.json"));
    return stat.size;
  } catch {
    return 0;
  }
}
