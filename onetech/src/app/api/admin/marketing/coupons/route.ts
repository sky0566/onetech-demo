import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse, paginatedResponse } from "@/lib/api-helpers";
import { listCoupons, createCoupon, sendCoupon } from "@/services/marketing.service";
import { couponSchema, couponSendSchema } from "@/schemas/marketing.schema";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const { searchParams } = new URL(request.url);
  const page = Number(searchParams.get("page")) || 1;
  const pageSize = Number(searchParams.get("pageSize")) || 20;
  const statusParam = searchParams.get("status");
  const status = statusParam !== null ? statusParam === "true" : undefined;

  const { list, total } = await listCoupons(page, pageSize, status);
  return paginatedResponse(list, total, page, pageSize);
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const body = await request.json();

  // Send coupon action
  if (body._action === "send") {
    const result = couponSendSchema.safeParse(body);
    if (!result.success) return errorResponse(result.error.issues[0].message);
    try {
      await sendCoupon(result.data);
      return successResponse(null, "发放成功");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "发放失败";
      return errorResponse(msg);
    }
  }

  const result = couponSchema.safeParse(body);
  if (!result.success) return errorResponse(result.error.issues[0].message);

  try {
    const coupon = await createCoupon(result.data);
    return successResponse(coupon);
  } catch {
    return errorResponse("创建失败");
  }
}
