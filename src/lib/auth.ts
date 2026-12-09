/**
 * Haven admin auth — stateless, serverless-friendly.
 *
 * The old Express backend stored sessions in MongoDB. On Vercel we avoid a
 * DB hit per request by issuing an HMAC-signed, expiring cookie instead:
 *
 *   token = base64url(JSON{exp}) + "." + base64url(HMAC_SHA256(payload))
 *
 * Env:
 *   ADMIN_TOKEN   — the admin password (required)
 *   SESSION_SECRET — HMAC key (optional; falls back to a key derived from ADMIN_TOKEN)
 */
import crypto from "node:crypto";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export const ADMIN_COOKIE_NAME = "haven_admin_session";
export const SESSION_TTL_SEC = 24 * 60 * 60; // 24h

function secret(): string | null {
  const pw = process.env.ADMIN_TOKEN;
  if (!pw || pw === "haven-admin-change-me") return null;
  return process.env.SESSION_SECRET || `haven-session|${pw}`;
}

export function isAdminConfigured(): boolean {
  return secret() !== null;
}

function sign(payload: string, key: string): string {
  return crypto.createHmac("sha256", key).update(payload).digest("base64url");
}

export function safeEqual(a: string, b: string): boolean {
  const ab = crypto.createHash("sha256").update(a).digest();
  const bb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ab, bb);
}

export function createSessionToken(): string {
  const key = secret();
  if (!key) throw new Error("Admin password not configured");
  const payload = Buffer.from(
    JSON.stringify({ exp: Date.now() + SESSION_TTL_SEC * 1000, n: crypto.randomBytes(8).toString("hex") })
  ).toString("base64url");
  return `${payload}.${sign(payload, key)}`;
}

export function verifySessionToken(token: string | undefined | null): boolean {
  const key = secret();
  if (!key || !token) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  if (!safeEqual(sig, sign(payload, key))) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return typeof exp === "number" && exp > Date.now();
  } catch {
    return false;
  }
}

export function isAdminRequest(req: NextRequest): boolean {
  return verifySessionToken(req.cookies.get(ADMIN_COOKIE_NAME)?.value);
}

/** Returns a 401 response if the request isn't an authenticated admin, else null. */
export function requireAdmin(req: NextRequest): NextResponse | null {
  if (isAdminRequest(req)) return null;
  return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
}

export const cookieOptions = (maxAge = SESSION_TTL_SEC) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge,
});
