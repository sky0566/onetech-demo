import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getShopUserId, unauthorized } from "@/lib/shop-auth";

// GET /api/shop/orders/[id] - order detail
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getShopUserId(request);
  if (!userId) return unauthorized();

  const { id } = await params;
  const orderId = Number(id);

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: true,
      statusLogs: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!order || order.userId !== userId) {
    return NextResponse.json({ code: 404, message: "订单不存在" }, { status: 404 });
  }

  return NextResponse.json({ code: 200, data: order });
}

// PUT /api/shop/orders/[id] - cancel or confirm receipt
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getShopUserId(request);
  if (!userId) return unauthorized();

  const { id } = await params;
  const orderId = Number(id);
  const body = await request.json();
  const { action } = body; // "cancel" | "confirm"

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.userId !== userId) {
    return NextResponse.json({ code: 404, message: "订单不存在" }, { status: 404 });
  }

  if (action === "cancel") {
    if (order.status !== 0) {
      return NextResponse.json({ code: 400, message: "当前状态不可取消" }, { status: 400 });
    }

    await prisma.$transaction([
      prisma.order.update({
        where: { id: orderId },
        data: { status: 5, cancelledAt: new Date() },
      }),
      prisma.orderStatusLog.create({
        data: { orderId, status: 5, message: "用户取消订单" },
      }),
    ]);

    return NextResponse.json({ code: 200, message: "订单已取消" });
  }

  if (action === "confirm") {
    if (order.status !== 2) {
      return NextResponse.json({ code: 400, message: "当前状态不可确认收货" }, { status: 400 });
    }

    await prisma.$transaction([
      prisma.order.update({
        where: { id: orderId },
        data: { status: 3 },
      }),
      prisma.orderStatusLog.create({
        data: { orderId, status: 3, message: "用户确认收货" },
      }),
    ]);

    return NextResponse.json({ code: 200, message: "已确认收货" });
  }

  return NextResponse.json({ code: 400, message: "无效操作" }, { status: 400 });
}
