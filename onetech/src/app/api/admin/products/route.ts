import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse, paginatedResponse } from "@/lib/api-helpers";
import { listProducts, createProduct } from "@/services/product.service";
import { createProductSchema } from "@/schemas/product.schema";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const { searchParams } = new URL(request.url);
  const page = Number(searchParams.get("page")) || 1;
  const pageSize = Number(searchParams.get("pageSize")) || 20;
  const keyword = searchParams.get("keyword") || undefined;
  const categoryId = searchParams.get("categoryId") ? Number(searchParams.get("categoryId")) : undefined;
  const status = searchParams.get("status") !== null ? Number(searchParams.get("status")) : undefined;
  const isRecycle = searchParams.get("isRecycle") === "true";

  const { list, total } = await listProducts(page, pageSize, keyword, categoryId, status, isRecycle);
  return paginatedResponse(list, total, page, pageSize);
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const body = await request.json();
  const result = createProductSchema.safeParse(body);
  if (!result.success) return errorResponse(result.error.issues[0].message);

  try {
    const product = await createProduct(result.data);
    return successResponse(product);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "创建失败";
    return errorResponse(msg);
  }
}
