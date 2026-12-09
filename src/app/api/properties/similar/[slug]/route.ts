import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { mapProperty } from "@/lib/mappers";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const source = await db.property.findUnique({ where: { slug } });
  if (!source) {
    return NextResponse.json({ error: "Property not found" }, { status: 404 });
  }
  const rows = await db.property.findMany({
    where: {
      AND: [
        { id: { not: source.id } },
        {
          OR: [
            { city: source.city },
            { propertyType: source.propertyType },
            { neighbourhood: source.neighbourhood },
          ],
        },
      ],
    },
    take: 3,
    orderBy: { listedAt: "desc" },
  });
  return NextResponse.json({ data: rows.map(mapProperty) });
}
