/**
 * [INPUT]:  PUT UpdateRoleInput / DELETE
 * [OUTPUT]: Updated/deleted role
 * [POS]:    Single role CRUD endpoint
 */
import { NextRequest } from "next/server";
import {
  requireAdmin,
  isErrorResponse,
  successResponse,
  errorResponse,
} from "@/lib/api-helpers";
import { createRoleSchema } from "@/schemas/role.schema";
import { prisma } from "@/lib/db";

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

    const body = await request.json();
    const parsed = createRoleSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0]?.message || "参数错误");
    }

    const { menuIds, ...data } = parsed.data;

    // Delete old menu associations
    await prisma.systemRoleMenu.deleteMany({ where: { roleId: id } });

    const role = await prisma.systemRole.update({
      where: { id },
      data: {
        ...data,
        menus: {
          create: menuIds.map((menuId) => ({ menuId })),
        },
      },
    });

    return successResponse(role, "修改成功");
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

    // Check if role is in use
    const adminCount = await prisma.systemAdminRole.count({
      where: { roleId: id },
    });
    if (adminCount > 0) {
      return errorResponse(`该角色下有 ${adminCount} 个管理员，无法删除`);
    }

    await prisma.systemRole.delete({ where: { id } });
    return successResponse(null, "删除成功");
  } catch {
    return errorResponse("服务器内部错误", 500);
  }
}
