import "server-only";
import { headers } from "next/headers";

/** Public base URL, e.g. https://vufashion.vn (no trailing slash). */
export function siteUrl(): string {
  return (process.env.SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
}

export async function clientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || h.get("x-real-ip") || "127.0.0.1";
}
