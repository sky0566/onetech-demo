import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, paginatedResponse } from "@/lib/api-helpers";
import { listOrders, getOrderStats } from "@/services/order.service";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const { searchParams } = new URL(request.url);

  // Stats endpoint
  if (searchParams.get("_action") === "stats") {
    const stats = await getOrderStats();
    return successResponse(stats);
  }

  const page = Number(searchParams.get("page")) || 1;
  const pageSize = Number(searchParams.get("pageSize")) || 20;
  const status = searchParams.get("status") !== null ? Number(searchParams.get("status")) : undefined;
  const keyword = searchParams.get("keyword") || undefined;

  const { list, total } = await listOrders(page, pageSize, status, keyword);
  return paginatedResponse(list, total, page, pageSize);
}
