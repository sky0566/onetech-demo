import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse, paginatedResponse } from "@/lib/api-helpers";
import {
  listBargains, createBargain, deleteBargain,
  listGroupBuys, createGroupBuy, deleteGroupBuy,
  listFlashSales, createFlashSale, deleteFlashSale,
} from "@/services/marketing.service";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "bargain";
  const page = Number(searchParams.get("page")) || 1;
  const pageSize = Number(searchParams.get("pageSize")) || 20;

  let result;
  if (type === "bargain") result = await listBargains(page, pageSize);
  else if (type === "groupbuy") result = await listGroupBuys(page, pageSize);
  else result = await listFlashSales(page, pageSize);

  return paginatedResponse(result.list as Record<string, unknown>[], result.total, page, pageSize);
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const body = await request.json();
  const type = body._type;

  try {
    let result;
    if (type === "bargain") result = await createBargain(body);
    else if (type === "groupbuy") result = await createGroupBuy(body);
    else if (type === "flashsale") result = await createFlashSale(body);
    else return errorResponse("未知活动类型");

    return successResponse(result);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "创建失败";
    return errorResponse(msg);
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "bargain";
  const id = Number(searchParams.get("id"));
  if (!id) return errorResponse("缺少id参数");

  try {
    if (type === "bargain") await deleteBargain(id);
    else if (type === "groupbuy") await deleteGroupBuy(id);
    else await deleteFlashSale(id);
    return successResponse(null);
  } catch {
    return errorResponse("删除失败");
  }
}
