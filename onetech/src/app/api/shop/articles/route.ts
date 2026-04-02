import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = Number(searchParams.get("page") || "1");
  const pageSize = Number(searchParams.get("pageSize") || "20");
  const categoryId = searchParams.get("categoryId");

  const where: Record<string, unknown> = { status: true };
  if (categoryId) where.categoryId = Number(categoryId);

  const [list, total] = await Promise.all([
    prisma.article.findMany({
      where,
      include: { category: { select: { name: true } } },
      orderBy: { sort: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.article.count({ where }),
  ]);

  return NextResponse.json({ code: 0, data: { list, total } });
}
