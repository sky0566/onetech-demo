import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse, paginatedResponse } from "@/lib/api-helpers";
import { listUsers, createUser } from "@/services/user.service";
import { createUserSchema } from "@/schemas/user.schema";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const { searchParams } = new URL(request.url);
  const page = Number(searchParams.get("page")) || 1;
  const pageSize = Number(searchParams.get("pageSize")) || 20;
  const keyword = searchParams.get("keyword") || undefined;
  const groupId = searchParams.get("groupId") ? Number(searchParams.get("groupId")) : undefined;
  const levelId = searchParams.get("levelId") ? Number(searchParams.get("levelId")) : undefined;
  const statusParam = searchParams.get("status");
  const status = statusParam !== null ? statusParam === "true" : undefined;

  const { list, total } = await listUsers(page, pageSize, keyword, groupId, levelId, status);
  return paginatedResponse(list, total, page, pageSize);
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const body = await request.json();
  const result = createUserSchema.safeParse(body);
  if (!result.success) {
    return errorResponse(result.error.issues[0].message);
  }

  try {
    const user = await createUser(result.data);
    return successResponse(user);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "创建失败";
    return errorResponse(msg);
  }
}
