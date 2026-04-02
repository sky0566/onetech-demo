/**
 * [INPUT]:  PUT UpdateMenuInput / DELETE
 * [OUTPUT]: Updated/deleted menu
 * [POS]:    Single menu CRUD endpoint
 */
import { NextRequest } from "next/server";
import {
  requireAdmin,
  isErrorResponse,
  successResponse,
  errorResponse,
} from "@/lib/api-helpers";
import { createMenuSchema } from "@/schemas/menu.schema";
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
    const parsed = createMenuSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0]?.message || "参数错误");
    }

    const menu = await prisma.systemMenu.update({
      where: { id },
      data: parsed.data,
    });

    return successResponse(menu, "修改成功");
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

    // Check for children
    const childCount = await prisma.systemMenu.count({
      where: { parentId: id },
    });
    if (childCount > 0) {
      return errorResponse("该菜单下有子菜单，请先删除子菜单");
    }

    await prisma.systemMenu.delete({ where: { id } });
    return successResponse(null, "删除成功");
  } catch {
    return errorResponse("服务器内部错误", 500);
  }
}
