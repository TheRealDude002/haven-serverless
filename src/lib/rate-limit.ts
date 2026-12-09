/**
 * Haven AI — server-side rate limiting.
 *
 * Per-fingerprint, rolling 24-hour window.
 *
 *   - DAILY_LIMIT: max messages per fingerprint per 24h
 *   - WINDOW_MS :  rolling window length (default 24h)
 *
 * Storage: Prisma `AiUsage` table (SQLite) for the Next.js API route.
 * The Express backend uses an equivalent Mongoose model (see
 * backend/src/models/AiUsage.js).
 *
 * If the fingerprint header is missing, we fall back to a hash of
 * IP + User-Agent so the limit still applies (less stable, but
 * better than nothing).
 */

import { db } from "@/lib/db";

export const DAILY_LIMIT = Number(process.env.HAVEN_AI_DAILY_LIMIT || 15);
export const WINDOW_MS = 24 * 60 * 60 * 1000; // 24h

export interface RateLimitResult {
  allowed: boolean;
  count: number;
  limit: number;
  remaining: number;
  /** Seconds until the window resets. */
  resetInSec: number;
  /** Percentage of quota used, 0–100. */
  pct: number;
}

/**
 * Derive the fingerprint key for the current request.
 * Priority: explicit header → IP+UA hash.
 */
export function deriveFingerprint(req: Request): string {
  const explicit = req.headers.get("x-haven-fp");
  if (explicit && /^[a-z0-9._-]{8,128}$/i.test(explicit)) {
    return explicit;
  }
  // Fallback: hash of IP + UA + Accept-Language
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";
  const ua = req.headers.get("user-agent") || "unknown";
  const lang = req.headers.get("accept-language") || "unknown";
  return simpleHash(`fp|${ip}|${ua}|${lang}`);
}

/**
 * Check + consume one credit for the given fingerprint.
 * Atomically resets the window if it's older than WINDOW_MS.
 */
export async function consumeQuota(
  fingerprint: string
): Promise<RateLimitResult> {
  const now = new Date();
  const cutoff = new Date(now.getTime() - WINDOW_MS);

  // Upsert: find existing or create new
  const existing = await db.aiUsage.findUnique({
    where: { fingerprint },
  });

  if (!existing) {
    await db.aiUsage.create({
      data: {
        fingerprint,
        count: 1,
        windowStart: now,
      },
    });
    return resultFor(1, DAILY_LIMIT, now.getTime(), now, true);
  }

  // If the window has expired, reset
  if (existing.windowStart < cutoff) {
    await db.aiUsage.update({
      where: { fingerprint },
      data: { count: 1, windowStart: now },
    });
    return resultFor(1, DAILY_LIMIT, now.getTime(), now, true);
  }

  // Still inside the window — check BEFORE incrementing so we don't allow
  // requests beyond the limit. Once the user is at the limit, subsequent
  // requests are denied without further incrementing the counter (so the
  // progress bar stays at 100% and the user can still see their quota).
  const atLimit = existing.count >= DAILY_LIMIT;
  if (atLimit) {
    return resultFor(
      Math.min(existing.count, DAILY_LIMIT),
      DAILY_LIMIT,
      existing.windowStart.getTime(),
      now,
      false
    );
  }

  // Otherwise consume one credit
  const newCount = existing.count + 1;
  await db.aiUsage.update({
    where: { fingerprint },
    data: { count: newCount },
  });
  return resultFor(
    newCount,
    DAILY_LIMIT,
    existing.windowStart.getTime(),
    now,
    newCount <= DAILY_LIMIT
  );
}

/**
 * Peek at the current usage WITHOUT consuming a credit.
 * Used by the GET /api/ai/usage endpoint to drive the progress bar.
 */
export async function peekQuota(
  fingerprint: string
): Promise<RateLimitResult> {
  const now = new Date();
  const cutoff = new Date(now.getTime() - WINDOW_MS);

  const existing = await db.aiUsage.findUnique({
    where: { fingerprint },
  });

  if (!existing || existing.windowStart < cutoff) {
    return resultFor(0, DAILY_LIMIT, now.getTime(), now, true);
  }

  const count = Math.min(existing.count, DAILY_LIMIT);
  return resultFor(
    count,
    DAILY_LIMIT,
    existing.windowStart.getTime(),
    now,
    existing.count < DAILY_LIMIT
  );
}

function resultFor(
  count: number,
  limit: number,
  windowStartMs: number,
  now: Date,
  allowed: boolean
): RateLimitResult {
  const remaining = Math.max(0, limit - count);
  const resetInSec = Math.max(
    0,
    Math.ceil((windowStartMs + WINDOW_MS - now.getTime()) / 1000)
  );
  const pct = Math.min(100, Math.round((count / limit) * 100));
  return {
    allowed,
    count,
    limit,
    remaining,
    resetInSec,
    pct,
  };
}

/**
 * Tiny non-crypto hash for fallback fingerprinting.
 * (djb2 — good enough for bucketing, not for security.)
 */
function simpleHash(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  }
  return `fp-${(h >>> 0).toString(36)}`;
}
