import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { mapFaq } from "@/lib/mappers";

export async function GET() {
  const rows = await db.faq.findMany({ orderBy: { category: "asc" } });
  return NextResponse.json({ data: rows.map(mapFaq) });
}
