import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse, paginatedResponse } from "@/lib/api-helpers";
import { listReviews, replyReview } from "@/services/product.service";
import { reviewReplySchema } from "@/schemas/product.schema";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const { searchParams } = new URL(request.url);
  const page = Number(searchParams.get("page")) || 1;
  const pageSize = Number(searchParams.get("pageSize")) || 20;
  const productId = searchParams.get("productId") ? Number(searchParams.get("productId")) : undefined;

  const { list, total } = await listReviews(page, pageSize, productId);
  return paginatedResponse(list, total, page, pageSize);
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const body = await request.json();
  const { id, ...replyData } = body;
  const result = reviewReplySchema.safeParse(replyData);
  if (!result.success) return errorResponse(result.error.issues[0].message);

  try {
    const review = await replyReview(id, result.data.reply, result.data.isShow);
    return successResponse(review);
  } catch {
    return errorResponse("回复失败");
  }
}
