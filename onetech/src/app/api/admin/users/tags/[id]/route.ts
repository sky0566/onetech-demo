import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse } from "@/lib/api-helpers";
import { updateUserTag, deleteUserTag } from "@/services/user.service";
import { userTagSchema } from "@/schemas/user.schema";

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const body = await request.json();
  const result = userTagSchema.safeParse(body);
  if (!result.success) return errorResponse(result.error.issues[0].message);

  try {
    const tag = await updateUserTag(Number(params.id), result.data.name);
    return successResponse(tag);
  } catch {
    return errorResponse("更新失败");
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  try {
    await deleteUserTag(Number(params.id));
    return successResponse(null);
  } catch {
    return errorResponse("删除失败");
  }
}
