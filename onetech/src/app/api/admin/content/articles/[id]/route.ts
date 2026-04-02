import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse } from "@/lib/api-helpers";
import { getArticleById, updateArticle, deleteArticle } from "@/services/content.service";
import { articleSchema } from "@/schemas/content.schema";

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const article = await getArticleById(Number(params.id));
  if (!article) return errorResponse("文章不存在", 404);
  return successResponse(article);
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const body = await request.json();
  const result = articleSchema.partial().safeParse(body);
  if (!result.success) return errorResponse(result.error.issues[0].message);

  try {
    const article = await updateArticle(Number(params.id), result.data);
    return successResponse(article);
  } catch {
    return errorResponse("更新失败");
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  try {
    await deleteArticle(Number(params.id));
    return successResponse(null);
  } catch {
    return errorResponse("删除失败");
  }
}
