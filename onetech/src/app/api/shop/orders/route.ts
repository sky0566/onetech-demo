import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getShopUserId, unauthorized } from "@/lib/shop-auth";

function generateOrderNo() {
  const now = new Date();
  const y = now.getFullYear().toString();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const h = String(now.getHours()).padStart(2, "0");
  const min = String(now.getMinutes()).padStart(2, "0");
  const s = String(now.getSeconds()).padStart(2, "0");
  const rand = String(Math.floor(Math.random() * 100000)).padStart(5, "0");
  return `${y}${m}${d}${h}${min}${s}${rand}`;
}

// GET /api/shop/orders - list user orders
export async function GET(request: NextRequest) {
  const userId = await getShopUserId(request);
  if (!userId) return unauthorized();

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const page = Number(searchParams.get("page")) || 1;
  const pageSize = Number(searchParams.get("pageSize")) || 10;

  const where: Record<string, unknown> = { userId };
  if (status !== null && status !== "" && status !== "all") {
    where.status = Number(status);
  }

  const [total, list] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      include: {
        items: {
          select: {
            id: true, productName: true, image: true, specs: true,
            price: true, quantity: true, totalPrice: true,
          },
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
      list,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    },
  });
}

// POST /api/shop/orders - create order
export async function POST(request: NextRequest) {
  const userId = await getShopUserId(request);
  if (!userId) return unauthorized();

  const body = await request.json();
  const { addressId, cartItemIds, remark, couponId } = body;

  if (!addressId || !cartItemIds?.length) {
    return NextResponse.json({ code: 400, message: "请选择收货地址和商品" }, { status: 400 });
  }

  // Get address
  const address = await prisma.userAddress.findUnique({ where: { id: addressId } });
  if (!address || address.userId !== userId) {
    return NextResponse.json({ code: 400, message: "收货地址不存在" }, { status: 400 });
  }

  // Get cart items
  const cartItems = await prisma.cartItem.findMany({
    where: { id: { in: cartItemIds }, userId },
    include: { product: true },
  });

  if (cartItems.length === 0) {
    return NextResponse.json({ code: 400, message: "购物车商品不存在" }, { status: 400 });
  }

  // Calculate prices and validate stock
  let totalPrice = 0;
  const orderItems: {
    productId: number;
    skuId: number | null;
    productName: string;
    image: string;
    specs: string | null;
    price: number;
    quantity: number;
    totalPrice: number;
  }[] = [];

  for (const ci of cartItems) {
    let unitPrice = ci.product.price;
    let specs: string | null = null;

    if (ci.skuId) {
      const sku = await prisma.productSku.findUnique({ where: { id: ci.skuId } });
      if (!sku || sku.stock < ci.quantity) {
        return NextResponse.json({ code: 400, message: `${ci.product.name} 库存不足` }, { status: 400 });
      }
      unitPrice = sku.price;
      specs = sku.specs;
    } else {
      if (ci.product.stock < ci.quantity) {
        return NextResponse.json({ code: 400, message: `${ci.product.name} 库存不足` }, { status: 400 });
      }
    }

    const itemTotal = unitPrice * ci.quantity;
    totalPrice += itemTotal;
    orderItems.push({
      productId: ci.productId,
      skuId: ci.skuId,
      productName: ci.product.name,
      image: ci.product.image,
      specs,
      price: unitPrice,
      quantity: ci.quantity,
      totalPrice: itemTotal,
    });
  }

  // Coupon discount
  let couponDiscount = 0;
  let usedCouponId: number | undefined;
  if (couponId) {
    const userCoupon = await prisma.userCoupon.findFirst({
      where: { id: couponId, userId, status: 0 },
      include: { coupon: true },
    });
    if (userCoupon && totalPrice >= userCoupon.coupon.minPrice) {
      couponDiscount = userCoupon.coupon.money;
      usedCouponId = userCoupon.id;
    }
  }

  const payPrice = Math.max(0, totalPrice - couponDiscount);
  const orderNo = generateOrderNo();

  // Create order in transaction
  const order = await prisma.$transaction(async (tx) => {
    const newOrder = await tx.order.create({
      data: {
        orderNo,
        userId,
        totalPrice,
        payPrice,
        couponPrice: couponDiscount,
        couponId: usedCouponId ? couponId : undefined,
        realName: address.realName,
        phone: address.phone,
        province: address.province,
        city: address.city,
        district: address.district,
        address: address.detail,
        remark,
        status: 0, // pending payment
        items: { create: orderItems },
      },
      include: { items: true },
    });

    // Update coupon status
    if (usedCouponId) {
      await tx.userCoupon.update({
        where: { id: usedCouponId },
        data: { status: 1, usedAt: new Date(), orderId: newOrder.id },
      });
    }

    // Remove cart items
    await tx.cartItem.deleteMany({
      where: { id: { in: cartItemIds }, userId },
    });

    // Deduct stock
    for (const ci of cartItems) {
      if (ci.skuId) {
        await tx.productSku.update({
          where: { id: ci.skuId },
          data: { stock: { decrement: ci.quantity }, sales: { increment: ci.quantity } },
        });
      }
      await tx.product.update({
        where: { id: ci.productId },
        data: { stock: { decrement: ci.quantity }, sales: { increment: ci.quantity } },
      });
    }

    // Create status log
    await tx.orderStatusLog.create({
      data: { orderId: newOrder.id, status: 0, message: "订单创建成功" },
    });

    return newOrder;
  });

  return NextResponse.json({ code: 200, data: { id: order.id, orderNo: order.orderNo, payPrice: order.payPrice } });
}
