import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getShopUserId, unauthorized } from "@/lib/shop-auth";

// GET /api/shop/favorites
export async function GET(request: NextRequest) {
  const userId = await getShopUserId(request);
  if (!userId) return unauthorized();

  const { searchParams } = new URL(request.url);
  const page = Number(searchParams.get("page")) || 1;
  const pageSize = Number(searchParams.get("pageSize")) || 20;

  const [total, list] = await Promise.all([
    prisma.userFavorite.count({ where: { userId } }),
    prisma.userFavorite.findMany({
      where: { userId },
      include: {
        product: {
          select: { id: true, name: true, image: true, price: true, otPrice: true, sales: true, status: true },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return NextResponse.json({
    code: 200,
    data: {
      list: list.map((f) => ({ id: f.id, createdAt: f.createdAt, product: f.product })),
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    },
  });
}

// POST /api/shop/favorites - toggle favorite
export async function POST(request: NextRequest) {
  const userId = await getShopUserId(request);
  if (!userId) return unauthorized();

  const { productId } = await request.json();
  if (!productId) {
    return NextResponse.json({ code: 400, message: "参数错误" }, { status: 400 });
  }

  const existing = await prisma.userFavorite.findUnique({
    where: { userId_productId: { userId, productId } },
  });

  if (existing) {
    await prisma.userFavorite.delete({ where: { id: existing.id } });
    return NextResponse.json({ code: 200, data: { isFavorite: false }, message: "已取消收藏" });
  }

  await prisma.userFavorite.create({ data: { userId, productId } });
  return NextResponse.json({ code: 200, data: { isFavorite: true }, message: "已收藏" });
}
