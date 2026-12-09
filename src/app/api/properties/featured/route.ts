import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { mapProperty } from "@/lib/mappers";

export async function GET() {
  const rows = await db.property.findMany({
    where: { isFeatured: 1 },
    take: 6,
    orderBy: { listedAt: "desc" },
  });
  return NextResponse.json({ data: rows.map(mapProperty) });
}
