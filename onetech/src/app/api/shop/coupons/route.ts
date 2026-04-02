import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getShopUserId, unauthorized } from "@/lib/shop-auth";

// GET /api/shop/coupons - list available coupons
export async function GET(request: NextRequest) {
  const userId = await getShopUserId(request);
  if (!userId) return unauthorized();

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type"); // "available" | "mine"

  if (type === "mine") {
    const userCoupons = await prisma.userCoupon.findMany({
      where: { userId },
      include: { coupon: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({
      code: 200,
      data: userCoupons.map((uc) => ({
        id: uc.id,
        status: uc.status,
        createdAt: uc.createdAt,
        usedAt: uc.usedAt,
        coupon: {
          id: uc.coupon.id,
          name: uc.coupon.name,
          money: uc.coupon.money,
          minPrice: uc.coupon.minPrice,
          endTime: uc.coupon.endTime,
          isPermanent: uc.coupon.isPermanent,
        },
      })),
    });
  }

  // Available coupons to claim
  const now = new Date();
  const coupons = await prisma.coupon.findMany({
    where: {
      status: true,
      isDel: false,
      OR: [
        { isPermanent: true },
        { endTime: { gte: now } },
      ],
    },
    orderBy: { createdAt: "desc" },
  });

  // Check which ones user already has
  const userCouponIds = new Set(
    (await prisma.userCoupon.findMany({
      where: { userId, couponId: { in: coupons.map((c) => c.id) } },
      select: { couponId: true },
    })).map((uc) => uc.couponId)
  );

  return NextResponse.json({
    code: 200,
    data: coupons.map((c) => ({
      id: c.id,
      name: c.name,
      type: c.type,
      money: c.money,
      minPrice: c.minPrice,
      total: c.total,
      received: c.received,
      startTime: c.startTime,
      endTime: c.endTime,
      isPermanent: c.isPermanent,
      hasClaimed: userCouponIds.has(c.id),
    })),
  });
}

// POST /api/shop/coupons - claim a coupon
export async function POST(request: NextRequest) {
  const userId = await getShopUserId(request);
  if (!userId) return unauthorized();

  const { couponId } = await request.json();
  if (!couponId) {
    return NextResponse.json({ code: 400, message: "参数错误" }, { status: 400 });
  }

  const coupon = await prisma.coupon.findUnique({ where: { id: couponId } });
  if (!coupon || !coupon.status || coupon.isDel) {
    return NextResponse.json({ code: 400, message: "优惠券不存在" }, { status: 400 });
  }

  if (coupon.total > 0 && coupon.received >= coupon.total) {
    return NextResponse.json({ code: 400, message: "优惠券已领完" }, { status: 400 });
  }

  const existing = await prisma.userCoupon.findFirst({
    where: { userId, couponId },
  });
  if (existing) {
    return NextResponse.json({ code: 400, message: "您已领取过该优惠券" }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.userCoupon.create({ data: { userId, couponId } }),
    prisma.coupon.update({ where: { id: couponId }, data: { received: { increment: 1 } } }),
  ]);

  return NextResponse.json({ code: 200, message: "领取成功" });
}
