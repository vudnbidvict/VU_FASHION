import "server-only";
import { scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, createSessionToken, SESSION_HOURS, verifySessionToken } from "./session-token";

/** Checks a password against ADMIN_PASSWORD_HASH ("scrypt:<salt>:<hex>"). */
function passwordMatches(password: string): boolean {
  const stored = process.env.ADMIN_PASSWORD_HASH ?? "";
  const [scheme, salt, hex] = stored.split(":");
  if (scheme !== "scrypt" || !salt || !hex) return false;
  const expected = Buffer.from(hex, "hex");
  const actual = scryptSync(password, salt, expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function emailMatches(email: string): boolean {
  const a = Buffer.from(email.trim().toLowerCase());
  const b = Buffer.from((process.env.ADMIN_EMAIL ?? "").trim().toLowerCase());
  return a.length === b.length && b.length > 0 && timingSafeEqual(a, b);
}

// Simple in-memory throttle: 5 failed attempts per IP per 15 minutes.
const attempts = new Map<string, { count: number; until: number }>();

export function isThrottled(ip: string): boolean {
  const entry = attempts.get(ip);
  return Boolean(entry && entry.count >= 5 && entry.until > Date.now());
}

function recordFailure(ip: string) {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || entry.until < now) attempts.set(ip, { count: 1, until: now + 15 * 60_000 });
  else entry.count += 1;
}

export async function signIn(email: string, password: string, ip: string): Promise<boolean> {
  // Evaluate both checks so timing does not reveal which one failed.
  const ok = [emailMatches(email), passwordMatches(password)].every(Boolean);
  if (!ok) {
    recordFailure(ip);
    return false;
  }
  attempts.delete(ip);
  const token = await createSessionToken(email.trim().toLowerCase());
  (await cookies()).set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_HOURS * 3600,
  });
  return true;
}

export async function signOut() {
  (await cookies()).delete(ADMIN_COOKIE);
}

/** Use in every admin page and server action. Redirects when not signed in. */
export async function requireAdmin(): Promise<{ email: string }> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  const session = token ? await verifySessionToken(token) : null;
  if (!session) redirect("/admin/login");
  return session;
}
