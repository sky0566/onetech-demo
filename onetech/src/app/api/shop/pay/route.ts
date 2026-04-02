import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getShopUserId, unauthorized } from "@/lib/shop-auth";

// POST /api/shop/pay - simulate payment
export async function POST(request: NextRequest) {
  const userId = await getShopUserId(request);
  if (!userId) return unauthorized();

  const { orderId, payType } = await request.json();
  if (!orderId) {
    return NextResponse.json({ code: 400, message: "参数错误" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.userId !== userId) {
    return NextResponse.json({ code: 404, message: "订单不存在" }, { status: 404 });
  }

  if (order.status !== 0) {
    return NextResponse.json({ code: 400, message: "订单状态异常" }, { status: 400 });
  }

  // If balance payment, check balance
  if (payType === "balance") {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.balance < order.payPrice) {
      return NextResponse.json({ code: 400, message: "余额不足" }, { status: 400 });
    }

    await prisma.$transaction([
      prisma.order.update({
        where: { id: orderId },
        data: { status: 1, payType: "balance", paidAt: new Date() },
      }),
      prisma.user.update({
        where: { id: userId },
        data: { balance: { decrement: order.payPrice } },
      }),
      prisma.userBalanceLog.create({
        data: {
          userId,
          type: "consume",
          amount: -order.payPrice,
          balance: (user.balance - order.payPrice),
          remark: `订单支付 ${order.orderNo}`,
          orderId: order.id,
        },
      }),
      prisma.orderStatusLog.create({
        data: { orderId, status: 1, message: "余额支付成功" },
      }),
    ]);

    return NextResponse.json({ code: 200, message: "支付成功", data: { status: "paid" } });
  }

  // Simulate online payment (wechat/alipay) - instant success
  await prisma.$transaction([
    prisma.order.update({
      where: { id: orderId },
      data: { status: 1, payType: payType || "wechat", paidAt: new Date() },
    }),
    prisma.orderStatusLog.create({
      data: { orderId, status: 1, message: `${payType === "alipay" ? "支付宝" : "微信"}模拟支付成功` },
    }),
  ]);

  return NextResponse.json({ code: 200, message: "支付成功", data: { status: "paid" } });
}
