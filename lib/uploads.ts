import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

export const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

/**
 * Where admin uploads live. Must be OUTSIDE the app folder in production:
 * every Hostinger redeploy rebuilds and replaces the app folder, which would
 * delete the images. So in production a missing or relative UPLOAD_DIR falls
 * back to ~/vu-fashion-uploads (the hosting account's home directory).
 */
export function uploadDir(): string {
  const configured = process.env.UPLOAD_DIR?.trim();
  if (configured && path.isAbsolute(configured)) return configured;
  if (process.env.NODE_ENV === "production") return path.join(os.homedir(), "vu-fashion-uploads");
  return path.resolve(configured || "./uploads");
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
