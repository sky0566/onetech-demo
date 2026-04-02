/**
 * [INPUT]:  Incoming NextRequest
 * [OUTPUT]: Validated admin payload or JSON error response
 * [POS]:    API middleware — sits between route handlers and auth layer
 * [PROTOCOLS]:
 * 1. Extracts Bearer token from Authorization header.
 * 2. Returns 401 JSON on missing/invalid token.
 * 3. Route handlers call this at the top to gate access.
 */
import { NextRequest, NextResponse } from "next/server";
import { verifyAdminToken, type AdminTokenPayload } from "@/lib/auth";

export type AuthenticatedRequest = NextRequest & {
  admin: AdminTokenPayload;
};

export async function requireAdmin(
  request: NextRequest
): Promise<AdminTokenPayload | NextResponse> {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json(
      { code: 401, message: "未登录或登录已过期" },
      { status: 401 }
    );
  }

  const token = authHeader.slice(7);
  const payload = await verifyAdminToken(token);
  if (!payload) {
    return NextResponse.json(
      { code: 401, message: "未登录或登录已过期" },
      { status: 401 }
    );
  }

  return payload;
}

export function isErrorResponse(
  result: AdminTokenPayload | NextResponse
): result is NextResponse {
  return result instanceof NextResponse;
}

export function successResponse<T>(data: T, message = "success") {
  return NextResponse.json({ code: 200, message, data });
}

export function errorResponse(message: string, status = 400) {
  return NextResponse.json({ code: status, message }, { status });
}

export function paginatedResponse<T>(
  list: T[],
  total: number,
  page: number,
  pageSize: number
) {
  return NextResponse.json({
    code: 200,
    message: "success",
    data: {
      list,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    },
  });
}
