/**
 * Haven API client.
 *
 * Haven is fully serverless: the API lives in the same Next.js deployment
 * (src/app/api/**) and runs as Vercel Functions, so every call is a
 * same-origin relative request. Admin auth uses an httpOnly session cookie.
 */

/** Build an API URL (same-origin, relative). */
export function apiUrl(path: string): string {
  return path;
}

/** Fetch wrapper that includes credentials (cookies) and throws on non-2xx. */
export async function apiFetch<T = any>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(apiUrl(path), {
    ...options,
    credentials: "include",
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

/** Options for admin (authenticated) requests. */
export function adminInit(extra?: RequestInit): RequestInit {
  return {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(extra?.headers || {}),
    },
    ...extra,
  };
}

/** Backwards-compat helper for older call sites. */
export function adminHeaders(extra?: Record<string, string>): Record<string, string> {
  return {
    "Content-Type": "application/json",
    ...(extra || {}),
  };
}

/** Always false — there is no external backend any more. */
export const hasExternalBackend = false;
