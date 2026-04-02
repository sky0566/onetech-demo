import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse } from "@/lib/api-helpers";
import { updateCategory, deleteCategory } from "@/services/product.service";
import { categorySchema } from "@/schemas/product.schema";

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const body = await request.json();
  const result = categorySchema.partial().safeParse(body);
  if (!result.success) return errorResponse(result.error.issues[0].message);

  try {
    const cat = await updateCategory(Number(params.id), result.data);
    return successResponse(cat);
  } catch {
    return errorResponse("更新失败");
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  try {
    await deleteCategory(Number(params.id));
    return successResponse(null);
  } catch {
    return errorResponse("删除失败");
  }
}
