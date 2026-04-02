import { prisma } from "@/lib/db";

// Balance Logs
export async function listBalanceLogs(page: number, pageSize: number, userId?: number) {
  const where: Record<string, unknown> = {};
  if (userId !== undefined) where.userId = userId;

  const [list, total] = await Promise.all([
    prisma.userBalanceLog.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { id: "desc" },
    }),
    prisma.userBalanceLog.count({ where }),
  ]);
  return { list, total };
}

// Integral Logs
export async function listIntegralLogs(page: number, pageSize: number, userId?: number) {
  const where: Record<string, unknown> = {};
  if (userId !== undefined) where.userId = userId;

  const [list, total] = await Promise.all([
    prisma.userIntegralLog.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { id: "desc" },
    }),
    prisma.userIntegralLog.count({ where }),
  ]);
  return { list, total };
}

// Withdraw Requests
export async function listWithdraws(page: number, pageSize: number, status?: number) {
  const where: Record<string, unknown> = {};
  if (status !== undefined) where.status = status;

  const [list, total] = await Promise.all([
    prisma.withdrawRequest.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { id: "desc" },
    }),
    prisma.withdrawRequest.count({ where }),
  ]);
  return { list, total };
}

export async function handleWithdraw(id: number, status: number, adminRemark?: string) {
  return prisma.withdrawRequest.update({
    where: { id },
    data: { status, adminRemark },
  });
}

// Recharge Orders
export async function listRechargeOrders(page: number, pageSize: number, userId?: number) {
  const where: Record<string, unknown> = {};
  if (userId !== undefined) where.userId = userId;

  const [list, total] = await Promise.all([
    prisma.rechargeOrder.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { id: "desc" },
    }),
    prisma.rechargeOrder.count({ where }),
  ]);
  return { list, total };
}

// Distribution Logs
export async function listDistributionLogs(page: number, pageSize: number, userId?: number) {
  const where: Record<string, unknown> = {};
  if (userId !== undefined) where.userId = userId;

  const [list, total] = await Promise.all([
    prisma.distributionLog.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { id: "desc" },
    }),
    prisma.distributionLog.count({ where }),
  ]);
  return { list, total };
}

// Distribution Levels
export async function listDistributionLevels() {
  return prisma.distributionLevel.findMany({ orderBy: { grade: "asc" } });
}

export async function createDistributionLevel(data: {
  name: string; grade: number; icon?: string;
  oneRate?: number; twoRate?: number;
  orderCount?: number; orderAmount?: number;
  status?: boolean;
}) {
  return prisma.distributionLevel.create({ data });
}

export async function updateDistributionLevel(id: number, data: Record<string, unknown>) {
  return prisma.distributionLevel.update({ where: { id }, data });
}

export async function deleteDistributionLevel(id: number) {
  return prisma.distributionLevel.delete({ where: { id } });
}

// Finance Stats
export async function getFinanceStats() {
  const [totalBalance, totalWithdraw, pendingWithdraw, totalRecharge] = await Promise.all([
    prisma.user.aggregate({ _sum: { balance: true } }),
    prisma.withdrawRequest.aggregate({ _sum: { amount: true }, where: { status: 3 } }),
    prisma.withdrawRequest.count({ where: { status: 0 } }),
    prisma.rechargeOrder.aggregate({ _sum: { price: true }, where: { paid: true } }),
  ]);

  return {
    totalBalance: totalBalance._sum.balance ?? 0,
    totalWithdraw: totalWithdraw._sum.amount ?? 0,
    pendingWithdraw,
    totalRecharge: totalRecharge._sum.price ?? 0,
  };
}
