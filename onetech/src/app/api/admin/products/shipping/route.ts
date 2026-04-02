import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse } from "@/lib/api-helpers";
import { listShippingTemplates, createShippingTemplate, deleteShippingTemplate } from "@/services/product.service";
import { shippingTemplateSchema } from "@/schemas/product.schema";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const templates = await listShippingTemplates();
  return successResponse(templates);
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const body = await request.json();
  const result = shippingTemplateSchema.safeParse(body);
  if (!result.success) return errorResponse(result.error.issues[0].message);

  try {
    const template = await createShippingTemplate(result.data);
    return successResponse(template);
  } catch {
    return errorResponse("创建失败");
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!id) return errorResponse("缺少id参数");

  try {
    await deleteShippingTemplate(id);
    return successResponse(null);
  } catch {
    return errorResponse("删除失败");
  }
}
