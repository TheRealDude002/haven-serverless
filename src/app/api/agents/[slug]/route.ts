import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { mapAgent, mapProperty } from "@/lib/mappers";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const row = await db.agent.findUnique({ where: { slug } });
  if (!row) {
    return NextResponse.json({ error: "Agent not found" }, { status: 404 });
  }
  const listings = await db.property.findMany({
    where: { agentId: row.id },
    take: 6,
    orderBy: { listedAt: "desc" },
  });
  return NextResponse.json({
    data: mapAgent(row),
    listings: listings.map(mapProperty),
  });
}
