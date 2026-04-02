import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse } from "@/lib/api-helpers";
import { listCategories, createCategory } from "@/services/product.service";
import { categorySchema } from "@/schemas/product.schema";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const tree = await listCategories();
  return successResponse(tree);
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const body = await request.json();
  const result = categorySchema.safeParse(body);
  if (!result.success) return errorResponse(result.error.issues[0].message);

  try {
    const cat = await createCategory(result.data);
    return successResponse(cat);
  } catch {
    return errorResponse("创建失败");
  }
}
