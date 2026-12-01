// Signed admin session token (HS256 JWT). Edge-safe: used by proxy.ts and
// by the server-side auth helpers.
import { jwtVerify, SignJWT } from "jose";

export const ADMIN_COOKIE = "vu_admin";
export const SESSION_HOURS = 8;

function secret(): Uint8Array | null {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) return null;
  return new TextEncoder().encode(s);
}

export async function createSessionToken(email: string): Promise<string> {
  const key = secret();
  if (!key) throw new Error("AUTH_SECRET must be set (at least 32 characters).");
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(email)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_HOURS}h`)
    .sign(key);
}

export async function verifySessionToken(token: string): Promise<{ email: string } | null> {
  const key = secret();
  if (!key) return null;
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    if (payload.role !== "admin" || typeof payload.sub !== "string") return null;
    return { email: payload.sub };
  } catch {
    return null;
  }
}
