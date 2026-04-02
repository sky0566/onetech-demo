import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse } from "@/lib/api-helpers";
import { updateUserGroup, deleteUserGroup } from "@/services/user.service";
import { userGroupSchema } from "@/schemas/user.schema";

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const body = await request.json();
  const result = userGroupSchema.safeParse(body);
  if (!result.success) return errorResponse(result.error.issues[0].message);

  try {
    const group = await updateUserGroup(Number(params.id), result.data.name);
    return successResponse(group);
  } catch {
    return errorResponse("更新失败");
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  try {
    await deleteUserGroup(Number(params.id));
    return successResponse(null);
  } catch {
    return errorResponse("删除失败");
  }
}
