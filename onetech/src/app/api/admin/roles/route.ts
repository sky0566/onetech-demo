/**
 * [INPUT]:  GET / POST CreateRoleInput
 * [OUTPUT]: Role list / Created role
 * [POS]:    Role CRUD endpoint (list + create)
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

export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAdmin(request);
    if (isErrorResponse(authResult)) return authResult;

    const roles = await prisma.systemRole.findMany({
      include: {
        menus: { select: { menuId: true } },
        _count: { select: { admins: true } },
      },
      orderBy: { id: "asc" },
    });

    const formatted = roles.map((r) => ({
      id: r.id,
      name: r.name,
      remark: r.remark,
      status: r.status,
      menuIds: r.menus.map((m) => m.menuId),
      adminCount: r._count.admins,
      createdAt: r.createdAt,
    }));

    return successResponse(formatted);
  } catch {
    return errorResponse("服务器内部错误", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAdmin(request);
    if (isErrorResponse(authResult)) return authResult;

    const body = await request.json();
    const parsed = createRoleSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0]?.message || "参数错误");
    }

    const { menuIds, ...data } = parsed.data;

    const existing = await prisma.systemRole.findUnique({
      where: { name: data.name },
    });
    if (existing) return errorResponse("该角色名称已存在");

    const role = await prisma.systemRole.create({
      data: {
        ...data,
        menus: {
          create: menuIds.map((menuId) => ({ menuId })),
        },
      },
    });

    return successResponse(role, "添加成功");
  } catch {
    return errorResponse("服务器内部错误", 500);
  }
}
