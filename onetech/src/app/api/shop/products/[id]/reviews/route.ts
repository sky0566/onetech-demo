import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getShopUserId, unauthorized } from "@/lib/shop-auth";

// POST /api/shop/products/[id]/reviews - submit a review
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getShopUserId(request);
  if (!userId) return unauthorized();

  const { id } = await params;
  const productId = Number(id);

  const body = await request.json();
  const { orderId, score, content, images } = body;

  if (!score || score < 1 || score > 5) {
    return NextResponse.json({ code: 400, message: "请选择评分" }, { status: 400 });
  }

  // Verify product exists
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    return NextResponse.json({ code: 400, message: "商品不存在" }, { status: 400 });
  }

  // If orderId provided, verify user owns this order and it's completed
  if (orderId) {
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order || order.userId !== userId) {
      return NextResponse.json({ code: 400, message: "订单不存在" }, { status: 400 });
    }
    if (order.status < 3) {
      return NextResponse.json({ code: 400, message: "订单未完成，暂不可评价" }, { status: 400 });
    }

    // Check if already reviewed this product for this order
    const existing = await prisma.productReview.findFirst({
      where: { productId, userId, orderId },
    });
    if (existing) {
      return NextResponse.json({ code: 400, message: "该商品已评价" }, { status: 400 });
    }
  }

  const review = await prisma.productReview.create({
    data: {
      productId,
      userId,
      orderId: orderId || null,
      score,
      content: content || "",
      images: images ? JSON.stringify(images) : null,
      isShow: true,
    },
  });

  return NextResponse.json({ code: 200, message: "评价成功", data: review });
}
