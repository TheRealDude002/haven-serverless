import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  cookieOptions,
  createSessionToken,
  isAdminConfigured,
  safeEqual,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    if (!isAdminConfigured()) {
      return NextResponse.json(
        { error: "Admin password not configured on the server. Set ADMIN_TOKEN in the Vercel project environment variables." },
        { status: 503 }
      );
    }
    const body = await req.json().catch(() => ({}));
    const password = String(body?.password ?? "").trim();
    if (!safeEqual(password, process.env.ADMIN_TOKEN as string)) {
      await new Promise((r) => setTimeout(r, 400)); // slow brute force
      return NextResponse.json({ error: "Invalid password" }, { status: 401 });
    }
    const res = NextResponse.json({ ok: true });
    res.cookies.set(ADMIN_COOKIE_NAME, createSessionToken(), cookieOptions());
    return res;
  } catch (e) {
    console.error("[auth/login]", e);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
