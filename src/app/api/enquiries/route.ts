import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, phone, message, propertySlug, propertyTitle, viewingDate } = body || {};
    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email and message are required." },
        { status: 400 }
      );
    }
    const created = await db.enquiry.create({
      data: {
        name,
        email,
        phone: phone ?? null,
        message,
        propertySlug: propertySlug ?? null,
        propertyTitle: propertyTitle ?? null,
        viewingDate: viewingDate ?? null,
        source: "website",
      },
    });
    return NextResponse.json({ ok: true, id: created.id });
  } catch (e) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
