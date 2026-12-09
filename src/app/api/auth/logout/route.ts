import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, cookieOptions } from "@/lib/auth";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE_NAME, "", cookieOptions(0));
  return res;
}
