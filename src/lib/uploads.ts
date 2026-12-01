import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

export function uploadDir(): string {
  return path.resolve(process.env.UPLOAD_DIR || "./uploads");
}

/** Saves an uploaded image and returns its public URL (/api/media/<file>). */
export async function saveImage(file: File): Promise<string> {
  const ext = ALLOWED_TYPES[file.type];
  if (!ext) throw new Error("Unsupported image type. Use JPG, PNG, WebP or AVIF.");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("Image is larger than 8 MB.");
  const name = `${Date.now().toString(36)}-${randomBytes(6).toString("hex")}${ext}`;
  await mkdir(uploadDir(), { recursive: true });
  await writeFile(path.join(uploadDir(), name), Buffer.from(await file.arrayBuffer()));
  return `/api/media/${name}`;
}
