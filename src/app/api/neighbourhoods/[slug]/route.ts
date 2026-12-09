import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { mapNeighbourhood, mapProperty } from "@/lib/mappers";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const row = await db.neighbourhood.findUnique({ where: { slug } });
  if (!row) {
    return NextResponse.json({ error: "Neighbourhood not found" }, { status: 404 });
  }
  const properties = await db.property.findMany({
    where: { neighbourhood: slug },
    take: 6,
    orderBy: { listedAt: "desc" },
  });
  return NextResponse.json({
    data: mapNeighbourhood(row),
    properties: properties.map(mapProperty),
  });
}
