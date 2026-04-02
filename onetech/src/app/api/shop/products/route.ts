import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = Number(searchParams.get("page")) || 1;
  const pageSize = Number(searchParams.get("pageSize")) || 20;
  const keyword = searchParams.get("keyword") || undefined;
  const categoryId = searchParams.get("categoryId") ? Number(searchParams.get("categoryId")) : undefined;
  const sort = searchParams.get("sort") || "default"; // default, price_asc, price_desc, sales

  const where: Record<string, unknown> = { status: 1, isRecycle: false };
  if (keyword) {
    where.OR = [
      { name: { contains: keyword, mode: "insensitive" } },
      { keyword: { contains: keyword, mode: "insensitive" } },
    ];
  }
  if (categoryId) where.categoryId = categoryId;

  let orderBy: Record<string, string>[];
  if (sort === "price_asc") orderBy = [{ price: "asc" }];
  else if (sort === "price_desc") orderBy = [{ price: "desc" }];
  else if (sort === "sales") orderBy = [{ sales: "desc" }];
  else orderBy = [{ sort: "desc" }, { id: "desc" }];

  const [list, total] = await Promise.all([
    prisma.product.findMany({
      where,
      select: {
        id: true, name: true, image: true, price: true, otPrice: true,
        sales: true, stock: true, unitName: true,
      },
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy,
    }),
    prisma.product.count({ where }),
  ]);

  return NextResponse.json({
    code: 200,
    message: "success",
    data: { list, total, page, pageSize, totalPages: Math.ceil(total / pageSize) },
  });
}
