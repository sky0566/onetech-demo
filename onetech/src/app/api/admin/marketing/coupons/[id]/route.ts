import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse } from "@/lib/api-helpers";
import { updateCoupon, deleteCoupon } from "@/services/marketing.service";
import { couponSchema } from "@/schemas/marketing.schema";

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const body = await request.json();
  const result = couponSchema.partial().safeParse(body);
  if (!result.success) return errorResponse(result.error.issues[0].message);

  try {
    const coupon = await updateCoupon(Number(params.id), result.data);
    return successResponse(coupon);
  } catch {
    return errorResponse("更新失败");
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  try {
    await deleteCoupon(Number(params.id));
    return successResponse(null);
  } catch {
    return errorResponse("删除失败");
  }
}
