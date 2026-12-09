import { NextRequest, NextResponse } from "next/server";
import { deriveFingerprint, peekQuota } from "@/lib/rate-limit";

/**
 * GET /api/ai/usage
 *
 * Returns the current rate-limit usage for the calling fingerprint.
 * Does NOT consume a credit — used by the AIFinderModal header to
 * render the session-usage progress bar.
 *
 * Response shape:
 *   { count, limit, remaining, pct, resetInSec, allowed }
 */
export async function GET(req: NextRequest) {
  try {
    const fingerprint = deriveFingerprint(req);
    const usage = await peekQuota(fingerprint);
    return NextResponse.json(usage);
  } catch (e) {
    console.error("[ai/usage] error:", e);
    return NextResponse.json(
      {
        count: 0,
        limit: 0,
        remaining: 0,
        pct: 0,
        resetInSec: 0,
        allowed: true,
      },
      { status: 200 }
    );
  }
}
