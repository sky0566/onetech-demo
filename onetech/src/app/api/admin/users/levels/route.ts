import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse } from "@/lib/api-helpers";
import { listUserLevels, createUserLevel } from "@/services/user.service";
import { userLevelSchema } from "@/schemas/user.schema";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const levels = await listUserLevels();
  return successResponse(levels);
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const body = await request.json();
  const result = userLevelSchema.safeParse(body);
  if (!result.success) return errorResponse(result.error.issues[0].message);

  try {
    const level = await createUserLevel(result.data);
    return successResponse(level);
  } catch {
    return errorResponse("创建失败");
  }
}
