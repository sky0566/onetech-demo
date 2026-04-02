/**
 * [INPUT]:  POST { account, password }
 * [OUTPUT]: { token, admin, menus, permissions }
 * [POS]:    Admin authentication endpoint
 * [PROTOCOLS]:
 * 1. Validates input with Zod before processing.
 * 2. Rate-limiting should be added in production (middleware level).
 */
import { NextRequest } from "next/server";
import { loginSchema } from "@/schemas/admin.schema";
import { loginAdmin } from "@/services/admin.service";
import { successResponse, errorResponse } from "@/lib/api-helpers";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || "参数错误";
      return errorResponse(firstError);
    }

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";

    const result = await loginAdmin(parsed.data.account, parsed.data.password, ip);

    if (!result) {
      return errorResponse("账号或密码错误", 401);
    }

    return successResponse(result);
  } catch {
    return errorResponse("服务器内部错误", 500);
  }
}
