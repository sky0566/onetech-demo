import { prisma } from "@/lib/db";

function generateOrderNo(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const h = String(now.getHours()).padStart(2, "0");
  const mi = String(now.getMinutes()).padStart(2, "0");
  const s = String(now.getSeconds()).padStart(2, "0");
  const rand = String(Math.floor(Math.random() * 1000000)).padStart(6, "0");
  return `${y}${m}${d}${h}${mi}${s}${rand}`;
}

export async function listOrders(
  page: number,
  pageSize: number,
  status?: number,
  keyword?: string,
  userId?: number
) {
  const where: Record<string, unknown> = {};
  if (status !== undefined) where.status = status;
  if (userId !== undefined) where.userId = userId;
  if (keyword) {
    where.OR = [
      { orderNo: { contains: keyword } },
      { realName: { contains: keyword, mode: "insensitive" } },
      { phone: { contains: keyword } },
    ];
  }

  const [list, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        items: true,
        user: { select: { id: true, nickname: true, avatarUrl: true } },
      },
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { id: "desc" },
    }),
    prisma.order.count({ where }),
  ]);

  return { list, total };
}

export async function getOrderById(id: number) {
  return prisma.order.findUnique({
    where: { id },
    include: {
      items: { include: { product: { select: { id: true, name: true, image: true } } } },
      user: { select: { id: true, nickname: true, phone: true, avatarUrl: true } },
      statusLogs: { orderBy: { createdAt: "desc" } },
      refunds: { orderBy: { createdAt: "desc" } },
    },
  });
}

export async function createOrder(
  userId: number,
  data: {
    addressId: number;
    couponId?: number;
    useIntegral?: number;
    remark?: string;
    items: { productId: number; skuId?: number; quantity: number }[];
  }
) {
  const address = await prisma.userAddress.findUnique({ where: { id: data.addressId } });
  if (!address || address.userId !== userId) throw new Error("地址不存在");

  let totalPrice = 0;
  const orderItems: {
    productId: number; skuId: number | null; productName: string;
    image: string; specs: string | null; price: number; quantity: number; totalPrice: number;
  }[] = [];

  for (const item of data.items) {
    const product = await prisma.product.findUnique({ where: { id: item.productId } });
    if (!product || product.status !== 1) throw new Error(`商品 ${item.productId} 不可购买`);

    let price = product.price;
    let specs: string | null = null;

    if (item.skuId) {
      const sku = await prisma.productSku.findUnique({ where: { id: item.skuId } });
      if (!sku || sku.productId !== product.id) throw new Error("SKU不存在");
      if (sku.stock < item.quantity) throw new Error(`${product.name} 库存不足`);
      price = sku.price;
      specs = sku.specs;
    } else if (product.stock < item.quantity) {
      throw new Error(`${product.name} 库存不足`);
    }

    const itemTotal = price * item.quantity;
    totalPrice += itemTotal;

    orderItems.push({
      productId: product.id,
      skuId: item.skuId ?? null,
      productName: product.name,
      image: product.image,
      specs,
      price,
      quantity: item.quantity,
      totalPrice: itemTotal,
    });
  }

  const couponDiscount = 0;
  const integralDiscount = 0;
  const payPrice = totalPrice - couponDiscount - integralDiscount;

  const order = await prisma.order.create({
    data: {
      orderNo: generateOrderNo(),
      userId,
      totalPrice,
      payPrice: payPrice > 0 ? payPrice : 0,
      couponPrice: couponDiscount,
      integralPrice: integralDiscount,
      couponId: data.couponId,
      useIntegral: data.useIntegral ?? 0,
      remark: data.remark,
      realName: address.realName,
      phone: address.phone,
      province: address.province,
      city: address.city,
      district: address.district,
      address: address.detail,
      items: { create: orderItems },
      statusLogs: { create: { status: 0, message: "订单创建" } },
    },
    include: { items: true },
  });

  // deduct stock
  for (const item of data.items) {
    if (item.skuId) {
      await prisma.productSku.update({
        where: { id: item.skuId },
        data: { stock: { decrement: item.quantity }, sales: { increment: item.quantity } },
      });
    }
    await prisma.product.update({
      where: { id: item.productId },
      data: { stock: { decrement: item.quantity }, sales: { increment: item.quantity } },
    });
  }

  return order;
}

export async function deliverOrder(id: number, data: { deliveryType: string; deliveryName?: string; deliveryNo?: string }, operator?: string) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.update({
      where: { id },
      data: { status: 2, ...data },
    });
    await tx.orderStatusLog.create({
      data: { orderId: id, status: 2, message: "已发货", operator },
    });
    return order;
  });
}

export async function updateOrderRemark(id: number, remark: string) {
  return prisma.order.update({ where: { id }, data: { adminRemark: remark } });
}

export async function updateOrderPrice(id: number, payPrice: number, payPostage?: number) {
  const data: Record<string, unknown> = { payPrice };
  if (payPostage !== undefined) data.payPostage = payPostage;
  return prisma.order.update({ where: { id }, data });
}

// Refunds
export async function listRefunds(page: number, pageSize: number, status?: number) {
  const where: Record<string, unknown> = {};
  if (status !== undefined) where.status = status;

  const [list, total] = await Promise.all([
    prisma.orderRefund.findMany({
      where,
      include: { order: { select: { orderNo: true, userId: true, totalPrice: true } } },
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { id: "desc" },
    }),
    prisma.orderRefund.count({ where }),
  ]);

  return { list, total };
}

export async function handleRefund(id: number, status: number, adminRemark?: string) {
  const refund = await prisma.orderRefund.update({
    where: { id },
    data: { status, adminRemark },
  });

  if (status === 3) {
    await prisma.order.update({
      where: { id: refund.orderId },
      data: { refundStatus: 3 },
    });
  }

  return refund;
}

// Stats
export async function getOrderStats() {
  const [totalOrders, pendingPay, pendingShip, completed, totalRevenue] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { status: 0 } }),
    prisma.order.count({ where: { status: 1 } }),
    prisma.order.count({ where: { status: 4 } }),
    prisma.order.aggregate({ _sum: { payPrice: true }, where: { status: { gte: 1 } } }),
  ]);

  return {
    totalOrders,
    pendingPay,
    pendingShip,
    completed,
    totalRevenue: totalRevenue._sum.payPrice ?? 0,
  };
}
