import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { mapBlogPost } from "@/lib/mappers";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const row = await db.blogPost.findUnique({ where: { slug } });
  if (!row) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }
  const related = await db.blogPost.findMany({
    where: { AND: [{ id: { not: row.id } }, { category: row.category }] },
    take: 3,
    orderBy: { publishedAt: "desc" },
  });
  return NextResponse.json({
    data: mapBlogPost(row),
    related: related.map(mapBlogPost),
  });
}
