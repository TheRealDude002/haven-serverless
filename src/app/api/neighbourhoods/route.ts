import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { mapNeighbourhood } from "@/lib/mappers";

export async function GET() {
  const rows = await db.neighbourhood.findMany({ orderBy: { name: "asc" } });
  return NextResponse.json({ data: rows.map(mapNeighbourhood) });
}
