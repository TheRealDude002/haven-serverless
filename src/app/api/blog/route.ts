import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { mapBlogPost } from "@/lib/mappers";

export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get("category");
  const rows = await db.blogPost.findMany({
    where: category ? { category } : undefined,
    orderBy: { publishedAt: "desc" },
  });
  return NextResponse.json({ data: rows.map(mapBlogPost) });
}
