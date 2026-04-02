import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse } from "@/lib/api-helpers";
import { getOrderById, deliverOrder, updateOrderRemark, updateOrderPrice } from "@/services/order.service";
import { orderDeliverSchema, orderRemarkSchema, orderPriceSchema } from "@/schemas/order.schema";

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const order = await getOrderById(Number(params.id));
  if (!order) return errorResponse("订单不存在", 404);
  return successResponse(order);
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const body = await request.json();
  const action = body._action;
  const id = Number(params.id);

  try {
    if (action === "deliver") {
      const result = orderDeliverSchema.safeParse(body);
      if (!result.success) return errorResponse(result.error.issues[0].message);
      const order = await deliverOrder(id, result.data, auth.account);
      return successResponse(order);
    }

    if (action === "remark") {
      const result = orderRemarkSchema.safeParse(body);
      if (!result.success) return errorResponse(result.error.issues[0].message);
      const order = await updateOrderRemark(id, result.data.adminRemark);
      return successResponse(order);
    }

    if (action === "price") {
      const result = orderPriceSchema.safeParse(body);
      if (!result.success) return errorResponse(result.error.issues[0].message);
      const order = await updateOrderPrice(id, result.data.payPrice, result.data.payPostage);
      return successResponse(order);
    }

    return errorResponse("未知操作");
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "操作失败";
    return errorResponse(msg);
  }
}
