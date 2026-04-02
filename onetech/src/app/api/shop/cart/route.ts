import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getShopUserId, unauthorized } from "@/lib/shop-auth";

// GET /api/shop/cart - list cart items
export async function GET(request: NextRequest) {
  const userId = await getShopUserId(request);
  if (!userId) return unauthorized();

  const items = await prisma.cartItem.findMany({
    where: { userId },
    include: {
      product: { select: { id: true, name: true, image: true, price: true, otPrice: true, stock: true, status: true, unitName: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  // Enrich with sku info
  const enriched = await Promise.all(
    items.map(async (item) => {
      let sku = null;
      if (item.skuId) {
        sku = await prisma.productSku.findUnique({
          where: { id: item.skuId },
          select: { id: true, specs: true, price: true, stock: true, image: true },
        });
      }
      return {
        id: item.id,
        productId: item.productId,
        skuId: item.skuId,
        quantity: item.quantity,
        product: item.product,
        sku,
      };
    })
  );

  return NextResponse.json({ code: 200, data: enriched });
}

// POST /api/shop/cart - add to cart
export async function POST(request: NextRequest) {
  const userId = await getShopUserId(request);
  if (!userId) return unauthorized();

  const body = await request.json();
  const { productId, skuId, quantity } = body;

  if (!productId || !quantity || quantity < 1) {
    return NextResponse.json({ code: 400, message: "参数错误" }, { status: 400 });
  }

  // Check product exists and is on sale
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || product.status !== 1) {
    return NextResponse.json({ code: 400, message: "商品不存在或已下架" }, { status: 400 });
  }

  // Check stock
  let availableStock = product.stock;
  if (skuId) {
    const sku = await prisma.productSku.findUnique({ where: { id: skuId } });
    if (!sku || sku.productId !== productId) {
      return NextResponse.json({ code: 400, message: "规格不存在" }, { status: 400 });
    }
    availableStock = sku.stock;
  }

  // Check if already in cart (upsert)
  const existing = await prisma.cartItem.findUnique({
    where: { userId_productId_skuId: { userId, productId, skuId: skuId ?? null } },
  });

  if (existing) {
    const newQty = existing.quantity + quantity;
    if (newQty > availableStock) {
      return NextResponse.json({ code: 400, message: "库存不足" }, { status: 400 });
    }
    const updated = await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: newQty },
    });
    return NextResponse.json({ code: 200, message: "已更新购物车", data: updated });
  }

  if (quantity > availableStock) {
    return NextResponse.json({ code: 400, message: "库存不足" }, { status: 400 });
  }

  const item = await prisma.cartItem.create({
    data: { userId, productId, skuId: skuId ?? null, quantity },
  });

  return NextResponse.json({ code: 200, message: "已加入购物车", data: item });
}

// PUT /api/shop/cart - update quantity
export async function PUT(request: NextRequest) {
  const userId = await getShopUserId(request);
  if (!userId) return unauthorized();

  const body = await request.json();
  const { id, quantity } = body;

  if (!id || !quantity || quantity < 1) {
    return NextResponse.json({ code: 400, message: "参数错误" }, { status: 400 });
  }

  const item = await prisma.cartItem.findUnique({ where: { id } });
  if (!item || item.userId !== userId) {
    return NextResponse.json({ code: 404, message: "购物车项目不存在" }, { status: 404 });
  }

  const updated = await prisma.cartItem.update({
    where: { id },
    data: { quantity },
  });

  return NextResponse.json({ code: 200, data: updated });
}

// DELETE /api/shop/cart - remove items
export async function DELETE(request: NextRequest) {
  const userId = await getShopUserId(request);
  if (!userId) return unauthorized();

  const { searchParams } = new URL(request.url);
  const ids = searchParams.get("ids");

  if (!ids) {
    return NextResponse.json({ code: 400, message: "参数错误" }, { status: 400 });
  }

  const idList = ids.split(",").map(Number).filter(Boolean);

  await prisma.cartItem.deleteMany({
    where: { id: { in: idList }, userId },
  });

  return NextResponse.json({ code: 200, message: "已删除" });
}
