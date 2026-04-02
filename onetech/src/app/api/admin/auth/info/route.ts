/**
 * [INPUT]:  GET with Bearer token
 * [OUTPUT]: { admin, menus, permissions }
 * [POS]:    Returns current admin info + permissions for session restore
 */
import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse } from "@/lib/api-helpers";
import { getAdminById } from "@/services/admin.service";
import { prisma } from "@/lib/db";
import type { MenuTreeNode } from "@/types/admin.types";

function buildMenuTree(menus: MenuTreeNode[], parentId = 0): MenuTreeNode[] {
  return menus
    .filter((m) => m.parentId === parentId)
    .sort((a, b) => a.sort - b.sort)
    .map((m) => ({ ...m, children: buildMenuTree(menus, m.id) }));
}

export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAdmin(request);
    if (isErrorResponse(authResult)) return authResult;

    const adminId = Number(authResult.sub);
    const admin = await getAdminById(adminId);

    if (!admin) {
      return errorResponse("管理员不存在", 404);
    }

    // Fetch menus for this admin's roles
    const roleIds = admin.roles.map((r) => r.id);
    const roleMenus = await prisma.systemRoleMenu.findMany({
      where: { roleId: { in: roleIds } },
      include: { menu: true },
    });

    const menuMap = new Map<number, MenuTreeNode>();
    for (const rm of roleMenus) {
      if (!menuMap.has(rm.menu.id)) {
        menuMap.set(rm.menu.id, {
          id: rm.menu.id,
          parentId: rm.menu.parentId,
          name: rm.menu.name,
          icon: rm.menu.icon,
          path: rm.menu.path,
          component: rm.menu.component,
          permission: rm.menu.permission,
          menuType: rm.menu.menuType,
          sort: rm.menu.sort,
          isShow: rm.menu.isShow,
          children: [],
        });
      }
    }

    const flatMenus = Array.from(menuMap.values());
    const permissions = flatMenus
      .filter((m) => m.permission)
      .map((m) => m.permission!);

    return successResponse({
      admin,
      menus: buildMenuTree(flatMenus),
      permissions,
    });
  } catch {
    return errorResponse("服务器内部错误", 500);
  }
}
