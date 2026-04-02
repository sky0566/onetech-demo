import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse } from "@/lib/api-helpers";
import { updateArticleCategory, deleteArticleCategory } from "@/services/content.service";
import { articleCategorySchema } from "@/schemas/content.schema";

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const body = await request.json();
  const result = articleCategorySchema.partial().safeParse(body);
  if (!result.success) return errorResponse(result.error.issues[0].message);

  try {
    const cat = await updateArticleCategory(Number(params.id), result.data);
    return successResponse(cat);
  } catch {
    return errorResponse("更新失败");
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  try {
    await deleteArticleCategory(Number(params.id));
    return successResponse(null);
  } catch {
    return errorResponse("删除失败");
  }
}
