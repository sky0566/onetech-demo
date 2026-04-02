import { prisma } from "@/lib/db";
import type { CouponInput, CouponSendInput } from "@/schemas/marketing.schema";

// Coupons
export async function listCoupons(page: number, pageSize: number, status?: boolean) {
  const where: Record<string, unknown> = { isDel: false };
  if (status !== undefined) where.status = status;

  const [list, total] = await Promise.all([
    prisma.coupon.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { id: "desc" },
    }),
    prisma.coupon.count({ where }),
  ]);

  return { list, total };
}

export async function createCoupon(input: CouponInput) {
  const { productIds, startTime, endTime, ...data } = input;
  return prisma.coupon.create({
    data: {
      ...data,
      startTime: startTime ? new Date(startTime) : null,
      endTime: endTime ? new Date(endTime) : null,
      products: productIds.length > 0 ? {
        create: productIds.map((productId) => ({ productId })),
      } : undefined,
    },
  });
}

export async function updateCoupon(id: number, input: Partial<CouponInput>) {
  const { productIds, startTime, endTime, ...data } = input;
  const updateData: Record<string, unknown> = { ...data };
  if (startTime) updateData.startTime = new Date(startTime);
  if (endTime) updateData.endTime = new Date(endTime);

  if (productIds !== undefined) {
    await prisma.couponProduct.deleteMany({ where: { couponId: id } });
    if (productIds.length > 0) {
      await prisma.couponProduct.createMany({
        data: productIds.map((productId) => ({ couponId: id, productId })),
      });
    }
  }

  return prisma.coupon.update({ where: { id }, data: updateData });
}

export async function deleteCoupon(id: number) {
  return prisma.coupon.update({ where: { id }, data: { isDel: true } });
}

export async function sendCoupon(input: CouponSendInput) {
  const coupon = await prisma.coupon.findUnique({ where: { id: input.couponId } });
  if (!coupon || !coupon.status) throw new Error("优惠券不存在或已停用");

  await prisma.userCoupon.createMany({
    data: input.userIds.map((userId) => ({ userId, couponId: input.couponId })),
  });

  await prisma.coupon.update({
    where: { id: input.couponId },
    data: { received: { increment: input.userIds.length } },
  });
}

// Bargain Activities
export async function listBargains(page: number, pageSize: number) {
  const [list, total] = await Promise.all([
    prisma.bargainActivity.findMany({
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { id: "desc" },
    }),
    prisma.bargainActivity.count(),
  ]);
  return { list, total };
}

export async function createBargain(data: Record<string, unknown>) {
  const input = {
    ...data,
    startTime: new Date(data.startTime as string),
    endTime: new Date(data.endTime as string),
  };
  return prisma.bargainActivity.create({ data: input as never });
}

export async function deleteBargain(id: number) {
  return prisma.bargainActivity.delete({ where: { id } });
}

// Group Buy Activities
export async function listGroupBuys(page: number, pageSize: number) {
  const [list, total] = await Promise.all([
    prisma.groupBuyActivity.findMany({
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { id: "desc" },
    }),
    prisma.groupBuyActivity.count(),
  ]);
  return { list, total };
}

export async function createGroupBuy(data: Record<string, unknown>) {
  const input = {
    ...data,
    startTime: new Date(data.startTime as string),
    endTime: new Date(data.endTime as string),
  };
  return prisma.groupBuyActivity.create({ data: input as never });
}

export async function deleteGroupBuy(id: number) {
  return prisma.groupBuyActivity.delete({ where: { id } });
}

// Flash Sales
export async function listFlashSales(page: number, pageSize: number) {
  const [list, total] = await Promise.all([
    prisma.flashSaleActivity.findMany({
      include: { items: true },
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { id: "desc" },
    }),
    prisma.flashSaleActivity.count(),
  ]);
  return { list, total };
}

export async function createFlashSale(data: {
  title: string; info?: string; startTime: string; endTime: string;
  status?: boolean; items?: { productId: number; price: number; quota?: number; sort?: number }[];
}) {
  const { items, startTime, endTime, ...rest } = data;
  return prisma.flashSaleActivity.create({
    data: {
      ...rest,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      items: items ? { create: items } : undefined,
    },
    include: { items: true },
  });
}

export async function deleteFlashSale(id: number) {
  return prisma.flashSaleActivity.delete({ where: { id } });
}

// Sign Config
export async function listSignConfigs() {
  return prisma.signConfig.findMany({ orderBy: { day: "asc" } });
}

export async function upsertSignConfig(day: number, integral: number, experience: number) {
  return prisma.signConfig.upsert({
    where: { day },
    update: { integral, experience },
    create: { day, integral, experience },
  });
}
