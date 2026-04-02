import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse, paginatedResponse } from "@/lib/api-helpers";
import { listRefunds, handleRefund } from "@/services/order.service";
import { refundHandleSchema } from "@/schemas/order.schema";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const { searchParams } = new URL(request.url);
  const page = Number(searchParams.get("page")) || 1;
  const pageSize = Number(searchParams.get("pageSize")) || 20;
  const status = searchParams.get("status") !== null ? Number(searchParams.get("status")) : undefined;

  const { list, total } = await listRefunds(page, pageSize, status);
  return paginatedResponse(list, total, page, pageSize);
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const body = await request.json();
  const { id, ...handleData } = body;
  const result = refundHandleSchema.safeParse(handleData);
  if (!result.success) return errorResponse(result.error.issues[0].message);

  try {
    const refund = await handleRefund(id, result.data.status, result.data.adminRemark);
    return successResponse(refund);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "操作失败";
    return errorResponse(msg);
  }
}
