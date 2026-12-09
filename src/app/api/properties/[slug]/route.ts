import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { mapProperty, propertyInputToData } from "@/lib/mappers";
import { requireAdmin } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const row = await db.property.findUnique({ where: { slug } });
  if (!row) {
    return NextResponse.json({ error: "Property not found" }, { status: 404 });
  }
  // increment view count (fire and forget)
  db.property
    .update({ where: { id: row.id }, data: { viewCount: { increment: 1 } } })
    .catch(() => {});
  return NextResponse.json({ data: mapProperty(row) });
}

// Admin: update a property
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  const { slug } = await params;
  try {
    const body = (await req.json()) || {};
    const data = propertyInputToData(body);
    const updated = await db.property.update({ where: { slug }, data });
    return NextResponse.json({ data: mapProperty(updated) });
  } catch (e: any) {
    if (e?.code === "P2025") return NextResponse.json({ error: "Property not found" }, { status: 404 });
    if (e?.code === "P2002") return NextResponse.json({ error: "Slug already exists" }, { status: 409 });
    console.error("[properties PUT]", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// Admin: delete a property
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  const { slug } = await params;
  try {
    const deleted = await db.property.delete({ where: { slug } });
    return NextResponse.json({ ok: true, id: deleted.id });
  } catch (e: any) {
    if (e?.code === "P2025") return NextResponse.json({ error: "Property not found" }, { status: 404 });
    console.error("[properties DELETE]", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
