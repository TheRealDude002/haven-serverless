import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { mapAgent } from "@/lib/mappers";

export async function GET() {
  const rows = await db.agent.findMany({ orderBy: { name: "asc" } });
  return NextResponse.json({ data: rows.map(mapAgent) });
}
