import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse } from "@/lib/api-helpers";
import { listArticleCategories, createArticleCategory } from "@/services/content.service";
import { articleCategorySchema } from "@/schemas/content.schema";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const categories = await listArticleCategories();
  return successResponse(categories);
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const body = await request.json();
  const result = articleCategorySchema.safeParse(body);
  if (!result.success) return errorResponse(result.error.issues[0].message);

  try {
    const cat = await createArticleCategory(result.data);
    return successResponse(cat);
  } catch {
    return errorResponse("创建失败");
  }
}
