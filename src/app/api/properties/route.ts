import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { buildPropertyWhere, buildPropertyOrderBy, mapProperty, propertyInputToData, slugify } from "@/lib/mappers";
import { requireAdmin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const params = {
    type: sp.get("type") ?? undefined,
    city: sp.get("city") ?? undefined,
    neighbourhood: sp.get("neighbourhood") ?? undefined,
    propertyType: sp.get("propertyType") ?? undefined,
    devStatus: sp.get("devStatus") ?? undefined,
    minPrice: sp.get("minPrice") ?? undefined,
    maxPrice: sp.get("maxPrice") ?? undefined,
    beds: sp.get("beds") ?? undefined,
    baths: sp.get("baths") ?? undefined,
    minSqft: sp.get("minSqft") ?? undefined,
    maxSqft: sp.get("maxSqft") ?? undefined,
    furnished: sp.get("furnished") ?? undefined,
    parking: sp.get("parking") ?? undefined,
    garden: sp.get("garden") ?? undefined,
    petFriendly: sp.get("petFriendly") ?? undefined,
    newBuild: sp.get("newBuild") ?? undefined,
    listedWithin: sp.get("listedWithin") ?? undefined,
    sort: sp.get("sort") ?? undefined,
    q: sp.get("q") ?? undefined,
    page: sp.get("page") ?? undefined,
    limit: sp.get("limit") ?? undefined,
  };

  const page = Math.max(1, Number(params.page ?? "1"));
  // Cap matches the admin dashboard's request (limit=100) so it can list every property.
  const limit = Math.min(100, Math.max(1, Number(params.limit ?? "12")));
  const where = buildPropertyWhere(params);
  const orderBy = buildPropertyOrderBy(params.sort);

  const [rows, total] = await Promise.all([
    db.property.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.property.count({ where }),
  ]);

  return NextResponse.json({
    data: rows.map(mapProperty),
    total,
    page,
    limit,
    pages: Math.ceil(total / limit),
  });
}

// Admin: create a property
export async function POST(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const body = (await req.json()) || {};
    const data = propertyInputToData(body);
    if (!data.title || data.price === undefined) {
      return NextResponse.json({ error: "Title and price are required" }, { status: 400 });
    }
    if (!data.slug) data.slug = `${slugify(data.title) || "property"}-${Date.now()}`;
    if (!data.agentId) {
      // Admin form has no agent picker — default to an agent in the same city, else any agent.
      const agent =
        (await db.agent.findFirst({ where: { city: data.city } })) ?? (await db.agent.findFirst());
      if (!agent) return NextResponse.json({ error: "No agents exist to assign" }, { status: 400 });
      data.agentId = agent.id;
    }
    const created = await db.property.create({
      data: {
        description: "", propertyType: "apartment", type: "buy", city: "london",
        neighbourhood: "", neighbourhoodName: "", address: "", beds: 0, baths: 0, sqft: 0,
        images: "[]", features: "[]", nearbyAmenities: "[]",
        ...data,
      } as any,
    });
    return NextResponse.json({ data: mapProperty(created) }, { status: 201 });
  } catch (e: any) {
    if (e?.code === "P2002") return NextResponse.json({ error: "Slug already exists" }, { status: 409 });
    console.error("[properties POST]", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
