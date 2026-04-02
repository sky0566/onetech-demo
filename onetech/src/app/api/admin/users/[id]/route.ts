import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse } from "@/lib/api-helpers";
import { getUserById, updateUser, deleteUser } from "@/services/user.service";
import { updateUserSchema } from "@/schemas/user.schema";

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const user = await getUserById(Number(params.id));
  if (!user) return errorResponse("用户不存在", 404);
  return successResponse(user);
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const body = await request.json();
  const result = updateUserSchema.safeParse(body);
  if (!result.success) {
    return errorResponse(result.error.issues[0].message);
  }

  try {
    const user = await updateUser(Number(params.id), result.data);
    return successResponse(user);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "更新失败";
    return errorResponse(msg);
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  try {
    await deleteUser(Number(params.id));
    return successResponse(null);
  } catch {
    return errorResponse("删除失败");
  }
}
