import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse } from "@/lib/api-helpers";
import { getProductById, updateProduct, deleteProduct, restoreProduct } from "@/services/product.service";
import { updateProductSchema } from "@/schemas/product.schema";

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const product = await getProductById(Number(params.id));
  if (!product) return errorResponse("商品不存在", 404);
  return successResponse(product);
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const body = await request.json();

  // Handle restore action
  if (body._action === "restore") {
    try {
      const product = await restoreProduct(Number(params.id));
      return successResponse(product);
    } catch {
      return errorResponse("恢复失败");
    }
  }

  const result = updateProductSchema.safeParse(body);
  if (!result.success) return errorResponse(result.error.issues[0].message);

  try {
    const product = await updateProduct(Number(params.id), result.data);
    return successResponse(product);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "更新失败";
    return errorResponse(msg);
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const { searchParams } = new URL(request.url);
  const force = searchParams.get("force") === "true";

  try {
    await deleteProduct(Number(params.id), !force);
    return successResponse(null);
  } catch {
    return errorResponse("删除失败");
  }
}
