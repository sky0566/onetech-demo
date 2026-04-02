import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse, paginatedResponse } from "@/lib/api-helpers";
import {
  listBalanceLogs, listWithdraws, handleWithdraw,
  listRechargeOrders, getFinanceStats,
  listDistributionLogs, listDistributionLevels,
  createDistributionLevel, deleteDistributionLevel,
} from "@/services/finance.service";
import { withdrawHandleSchema } from "@/schemas/finance.schema";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "balance";
  const page = Number(searchParams.get("page")) || 1;
  const pageSize = Number(searchParams.get("pageSize")) || 20;

  if (type === "stats") {
    const stats = await getFinanceStats();
    return successResponse(stats);
  }

  if (type === "balance") {
    const userId = searchParams.get("userId") ? Number(searchParams.get("userId")) : undefined;
    const { list, total } = await listBalanceLogs(page, pageSize, userId);
    return paginatedResponse(list, total, page, pageSize);
  }

  if (type === "withdraw") {
    const status = searchParams.get("status") !== null ? Number(searchParams.get("status")) : undefined;
    const { list, total } = await listWithdraws(page, pageSize, status);
    return paginatedResponse(list, total, page, pageSize);
  }

  if (type === "recharge") {
    const userId = searchParams.get("userId") ? Number(searchParams.get("userId")) : undefined;
    const { list, total } = await listRechargeOrders(page, pageSize, userId);
    return paginatedResponse(list, total, page, pageSize);
  }

  if (type === "distribution") {
    const userId = searchParams.get("userId") ? Number(searchParams.get("userId")) : undefined;
    const { list, total } = await listDistributionLogs(page, pageSize, userId);
    return paginatedResponse(list, total, page, pageSize);
  }

  if (type === "distribution-levels") {
    const levels = await listDistributionLevels();
    return successResponse(levels);
  }

  return errorResponse("未知类型");
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const body = await request.json();
  const action = body._action;

  try {
    if (action === "handle-withdraw") {
      const result = withdrawHandleSchema.safeParse(body);
      if (!result.success) return errorResponse(result.error.issues[0].message);
      const withdraw = await handleWithdraw(body.id, result.data.status, result.data.adminRemark);
      return successResponse(withdraw);
    }

    if (action === "create-distribution-level") {
      const level = await createDistributionLevel(body);
      return successResponse(level);
    }

    if (action === "delete-distribution-level") {
      await deleteDistributionLevel(body.id);
      return successResponse(null);
    }

    return errorResponse("未知操作");
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "操作失败";
    return errorResponse(msg);
  }
}
