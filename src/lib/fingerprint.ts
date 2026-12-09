/**
 * Haven AI — browser fingerprinting.
 *
 * Uses FingerprintJS (open-source) to generate a stable visitor identifier.
 * The fingerprint is computed once per browser profile, cached in
 * localStorage, and sent to the server on every AI request as the
 * `x-haven-fp` header. The server uses it as the rate-limit key.
 *
 * Why fingerprinting instead of IP?
 *   - Incognito sessions share the same fingerprint as the parent profile,
 *     so users cannot reset their quota by opening a private window.
 *   - The fingerprint is largely VPN-independent (it's based on screen,
 *     fonts, GPU, audio, etc., not IP).
 *
 * Note: open-source FingerprintJS gives ~60–80% stability. For
 * production-grade anti-abuse, upgrade to FingerprintJS Pro. The server
 * also falls back to a hash of IP + User-Agent if the header is missing.
 */
"use client";

import FingerprintJS from "@fingerprintjs/fingerprintjs";

const FP_CACHE_KEY = "haven-ai-fp";
const FP_CACHE_TS_KEY = "haven-ai-fp-ts";
const CACHE_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

let cachedFp: string | null = null;
let initPromise: Promise<string | null> | null = null;

/**
 * Get the browser fingerprint, computing it on first use and caching
 * the result in localStorage for subsequent calls.
 *
 * Returns null if called during SSR or if FingerprintJS fails to load.
 */
export function getFingerprint(): Promise<string | null> {
  if (typeof window === "undefined") {
    return Promise.resolve(null);
  }

  // Already in memory
  if (cachedFp) return Promise.resolve(cachedFp);

  // De-dupe concurrent initialisations
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      // 1) Check cache first (avoid re-running the agent on every page load)
      const cached = localStorage.getItem(FP_CACHE_KEY);
      const cachedTs = Number(localStorage.getItem(FP_CACHE_TS_KEY) || 0);
      if (cached && Date.now() - cachedTs < CACHE_TTL_MS) {
        cachedFp = cached;
        return cached;
      }

      // 2) Compute fresh fingerprint
      const fp = await FingerprintJS.load({ monitoring: false });
      const result = await fp.get();
      const visitorId = result.visitorId;

      // 3) Persist
      localStorage.setItem(FP_CACHE_KEY, visitorId);
      localStorage.setItem(FP_CACHE_TS_KEY, String(Date.now()));
      cachedFp = visitorId;
      return visitorId;
    } catch {
      // If FingerprintJS fails (e.g. blocked), generate a random ID so the
      // user can still chat with a fresh quota this session. Better than
      // hard-blocking them.
      const fallback = `anon-${Math.random().toString(36).slice(2)}-${Date.now()}`;
      try {
        localStorage.setItem(FP_CACHE_KEY, fallback);
        localStorage.setItem(FP_CACHE_TS_KEY, String(Date.now()));
      } catch {
        /* ignore */
      }
      cachedFp = fallback;
      return fallback;
    }
  })();

  return initPromise;
}

/**
 * Add the fingerprint header to a fetch init object. No-op on the server.
 */
export async function withFingerprintHeader(
  init: RequestInit = {}
): Promise<RequestInit> {
  if (typeof window === "undefined") return init;
  const fp = await getFingerprint();
  if (!fp) return init;
  const headers = new Headers(init.headers || {});
  headers.set("x-haven-fp", fp);
  return { ...init, headers };
}
