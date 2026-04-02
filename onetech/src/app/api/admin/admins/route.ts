/**
 * [INPUT]:  GET ?page&pageSize&keyword&status / POST CreateAdminInput
 * [OUTPUT]: Paginated admin list / Created admin record
 * [POS]:    Admin CRUD endpoint (list + create)
 */
import { NextRequest } from "next/server";
import {
  requireAdmin,
  isErrorResponse,
  successResponse,
  paginatedResponse,
  errorResponse,
} from "@/lib/api-helpers";
import { listAdmins, createAdmin } from "@/services/admin.service";
import { createAdminSchema } from "@/schemas/admin.schema";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAdmin(request);
    if (isErrorResponse(authResult)) return authResult;

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize")) || 20));
    const keyword = searchParams.get("keyword") || undefined;
    const statusParam = searchParams.get("status");
    const status = statusParam === null ? undefined : statusParam === "true";

    const { list, total } = await listAdmins(page, pageSize, keyword, status);
    return paginatedResponse(list, total, page, pageSize);
  } catch {
    return errorResponse("服务器内部错误", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAdmin(request);
    if (isErrorResponse(authResult)) return authResult;

    const body = await request.json();
    const parsed = createAdminSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0]?.message || "参数错误");
    }

    // Check duplicate account
    const existing = await prisma.systemAdmin.findUnique({
      where: { account: parsed.data.account },
    });
    if (existing) {
      return errorResponse("该账号已存在");
    }

    const admin = await createAdmin(parsed.data);
    return successResponse(admin, "添加成功");
  } catch {
    return errorResponse("服务器内部错误", 500);
  }
}
