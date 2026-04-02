/**
 * [INPUT]:  GET / POST CreateMenuInput
 * [OUTPUT]: Menu tree / Created menu
 * [POS]:    Menu CRUD endpoint (list as tree + create)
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
import type { MenuTreeNode } from "@/types/admin.types";

function buildTree(menus: MenuTreeNode[], parentId = 0): MenuTreeNode[] {
  return menus
    .filter((m) => m.parentId === parentId)
    .sort((a, b) => a.sort - b.sort)
    .map((m) => ({ ...m, children: buildTree(menus, m.id) }));
}

export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAdmin(request);
    if (isErrorResponse(authResult)) return authResult;

    const menus = await prisma.systemMenu.findMany({
      orderBy: [{ sort: "asc" }, { id: "asc" }],
    });

    const flat: MenuTreeNode[] = menus.map((m) => ({
      id: m.id,
      parentId: m.parentId,
      name: m.name,
      icon: m.icon,
      path: m.path,
      component: m.component,
      permission: m.permission,
      menuType: m.menuType,
      sort: m.sort,
      isShow: m.isShow,
      children: [],
    }));

    return successResponse(buildTree(flat));
  } catch {
    return errorResponse("服务器内部错误", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAdmin(request);
    if (isErrorResponse(authResult)) return authResult;

    const body = await request.json();
    const parsed = createMenuSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0]?.message || "参数错误");
    }

    const menu = await prisma.systemMenu.create({ data: parsed.data });
    return successResponse(menu, "添加成功");
  } catch {
    return errorResponse("服务器内部错误", 500);
  }
}
