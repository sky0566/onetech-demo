import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const articleId = Number(id);

  const article = await prisma.article.findUnique({
    where: { id: articleId, status: true },
    include: { category: { select: { id: true, name: true } } },
  });

  if (!article) {
    return NextResponse.json({ code: 404, message: "文章不存在" }, { status: 404 });
  }

  // Increment views
  await prisma.article.update({
    where: { id: articleId },
    data: { views: { increment: 1 } },
  });

  return NextResponse.json({ code: 200, data: article });
}
