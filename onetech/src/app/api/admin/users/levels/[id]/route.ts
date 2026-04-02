import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse } from "@/lib/api-helpers";
import { updateUserLevel, deleteUserLevel } from "@/services/user.service";
import { userLevelSchema } from "@/schemas/user.schema";

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const body = await request.json();
  const result = userLevelSchema.partial().safeParse(body);
  if (!result.success) return errorResponse(result.error.issues[0].message);

  try {
    const level = await updateUserLevel(Number(params.id), result.data);
    return successResponse(level);
  } catch {
    return errorResponse("更新失败");
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  try {
    await deleteUserLevel(Number(params.id));
    return successResponse(null);
  } catch {
    return errorResponse("删除失败");
  }
}
