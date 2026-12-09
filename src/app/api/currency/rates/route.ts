import { NextResponse } from "next/server";
import { FALLBACK_RATES } from "@/lib/utils";

let cache: { rates: Record<string, number>; date: string; ts: number } | null = null;
const TTL = 60 * 60 * 1000; // 1 hour
// Static USD→NGN rate (frankfurter.app does not carry NGN).
const NGN_PER_USD = 1500;

export async function GET() {
  if (cache && Date.now() - cache.ts < TTL) {
    return NextResponse.json({
      base: "USD",
      date: cache.date,
      rates: cache.rates,
      cached: true,
    });
  }
  try {
    const res = await fetch("https://api.frankfurter.app/latest?from=USD", {
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error("upstream");
    const json = await res.json();
    const rates: Record<string, number> = { USD: 1, NGN: NGN_PER_USD, ...json.rates };
    cache = { rates, date: json.date, ts: Date.now() };
    return NextResponse.json({ base: "USD", date: json.date, rates, cached: false });
  } catch {
    return NextResponse.json({
      base: "USD",
      date: new Date().toISOString().split("T")[0],
      rates: FALLBACK_RATES,
      cached: false,
      fallback: true,
    });
  }
}
