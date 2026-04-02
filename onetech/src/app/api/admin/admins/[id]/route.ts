/**
 * [INPUT]:  PUT UpdateAdminInput / DELETE
 * [OUTPUT]: Updated/deleted admin record
 * [POS]:    Single admin CRUD endpoint (update + delete)
 */
import { NextRequest } from "next/server";
import {
  requireAdmin,
  isErrorResponse,
  successResponse,
  errorResponse,
} from "@/lib/api-helpers";
import { updateAdmin, deleteAdmin, getAdminById } from "@/services/admin.service";
import { updateAdminSchema } from "@/schemas/admin.schema";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const authResult = await requireAdmin(request);
    if (isErrorResponse(authResult)) return authResult;

    const { id: idStr } = await params;
    const id = Number(idStr);
    if (!id) return errorResponse("无效的ID");

    const existing = await getAdminById(id);
    if (!existing) return errorResponse("管理员不存在", 404);

    const body = await request.json();
    const parsed = updateAdminSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0]?.message || "参数错误");
    }

    const admin = await updateAdmin(id, parsed.data);
    return successResponse(admin, "修改成功");
  } catch {
    return errorResponse("服务器内部错误", 500);
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const authResult = await requireAdmin(request);
    if (isErrorResponse(authResult)) return authResult;

    const { id: idStr } = await params;
    const id = Number(idStr);
    if (!id) return errorResponse("无效的ID");

    // Prevent self-deletion
    if (String(id) === authResult.sub) {
      return errorResponse("不能删除自己的账号");
    }

    const existing = await getAdminById(id);
    if (!existing) return errorResponse("管理员不存在", 404);

    await deleteAdmin(id);
    return successResponse(null, "删除成功");
  } catch {
    return errorResponse("服务器内部错误", 500);
  }
}
