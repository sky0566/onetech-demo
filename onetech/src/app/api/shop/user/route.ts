import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getShopUserId, unauthorized } from "@/lib/shop-auth";

// GET /api/shop/user - get user profile
export async function GET(request: NextRequest) {
  const userId = await getShopUserId(request);
  if (!userId) return unauthorized();

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true, nickname: true, phone: true, avatarUrl: true,
      balance: true, integral: true, experience: true, sex: true,
      realName: true, birthday: true, createdAt: true,
      _count: {
        select: {
          orders: true,
          favorites: true,
          coupons: { where: { status: 0 } },
        },
      },
    },
  });

  if (!user) {
    return NextResponse.json({ code: 404, message: "用户不存在" }, { status: 404 });
  }

  // Get order counts by status
  const orderCounts = await prisma.order.groupBy({
    by: ["status"],
    where: { userId },
    _count: true,
  });

  const statusMap: Record<number, number> = {};
  orderCounts.forEach((o) => { statusMap[o.status] = o._count; });

  return NextResponse.json({
    code: 200,
    data: {
      ...user,
      orderStats: {
        pending: statusMap[0] || 0,    // 待付款
        paid: statusMap[1] || 0,       // 待发货
        shipped: statusMap[2] || 0,    // 待收货
        completed: statusMap[4] || 0,  // 已完成
        refund: 0,                     // 售后
      },
    },
  });
}

// PUT /api/shop/user - update profile
export async function PUT(request: NextRequest) {
  const userId = await getShopUserId(request);
  if (!userId) return unauthorized();

  const body = await request.json();
  const { nickname, avatarUrl, sex, birthday } = body;

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(nickname !== undefined && { nickname }),
      ...(avatarUrl !== undefined && { avatarUrl }),
      ...(sex !== undefined && { sex }),
      ...(birthday !== undefined && { birthday: birthday ? new Date(birthday) : null }),
    },
    select: {
      id: true, nickname: true, phone: true, avatarUrl: true,
      balance: true, integral: true, sex: true, birthday: true,
    },
  });

  return NextResponse.json({ code: 200, data: updated });
}
