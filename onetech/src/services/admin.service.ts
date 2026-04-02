/**
 * [INPUT]:  Login credentials, admin CRUD data
 * [OUTPUT]: Admin records, tokens, validation results
 * [POS]:    Business logic layer between API routes and database
 * [PROTOCOLS]:
 * 1. All password handling uses auth.ts — never hash/compare here directly.
 * 2. Returns plain objects, not Prisma models — for serialization safety.
 */
import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword, signAdminToken } from "@/lib/auth";
import type { AdminInfo, AdminLoginResponse, MenuTreeNode } from "@/types/admin.types";
import type { CreateAdminInput, UpdateAdminInput } from "@/schemas/admin.schema";

function buildMenuTree(menus: MenuTreeNode[], parentId = 0): MenuTreeNode[] {
  return menus
    .filter((m) => m.parentId === parentId)
    .sort((a, b) => a.sort - b.sort)
    .map((m) => ({ ...m, children: buildMenuTree(menus, m.id) }));
}

export async function loginAdmin(
  account: string,
  password: string,
  ip?: string
): Promise<AdminLoginResponse | null> {
  const admin = await prisma.systemAdmin.findUnique({
    where: { account },
    include: {
      roles: {
        include: {
          role: {
            include: {
              menus: { include: { menu: true } },
            },
          },
        },
      },
    },
  });

  if (!admin || !admin.status) return null;
  if (!verifyPassword(password, admin.password)) return null;

  await prisma.systemAdmin.update({
    where: { id: admin.id },
    data: { lastIp: ip || null, lastLogin: new Date() },
  });

  const token = await signAdminToken(admin.id, admin.account);

  const roles = admin.roles.map((ar) => ({
    id: ar.role.id,
    name: ar.role.name,
  }));

  const menuMap = new Map<number, MenuTreeNode>();
  for (const ar of admin.roles) {
    for (const rm of ar.role.menus) {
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
  }

  const flatMenus = Array.from(menuMap.values());
  const permissions = flatMenus
    .filter((m) => m.permission)
    .map((m) => m.permission!);

  return {
    token,
    admin: {
      id: admin.id,
      account: admin.account,
      realName: admin.realName,
      phone: admin.phone,
      avatarUrl: admin.avatarUrl,
      status: admin.status,
      lastIp: ip || admin.lastIp,
      lastLogin: new Date(),
      createdAt: admin.createdAt,
      roles,
    },
    menus: buildMenuTree(flatMenus),
    permissions,
  };
}

export async function getAdminById(id: number): Promise<AdminInfo | null> {
  const admin = await prisma.systemAdmin.findUnique({
    where: { id },
    include: {
      roles: { include: { role: { select: { id: true, name: true } } } },
    },
  });

  if (!admin) return null;

  return {
    id: admin.id,
    account: admin.account,
    realName: admin.realName,
    phone: admin.phone,
    avatarUrl: admin.avatarUrl,
    status: admin.status,
    lastIp: admin.lastIp,
    lastLogin: admin.lastLogin,
    createdAt: admin.createdAt,
    roles: admin.roles.map((ar) => ar.role),
  };
}

export async function listAdmins(
  page: number,
  pageSize: number,
  keyword?: string,
  status?: boolean
) {
  const where: Record<string, unknown> = {};

  if (keyword) {
    where.OR = [
      { account: { contains: keyword, mode: "insensitive" } },
      { realName: { contains: keyword, mode: "insensitive" } },
      { phone: { contains: keyword } },
    ];
  }

  if (status !== undefined) {
    where.status = status;
  }

  const [list, total] = await Promise.all([
    prisma.systemAdmin.findMany({
      where,
      include: {
        roles: { include: { role: { select: { id: true, name: true } } } },
      },
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { id: "desc" },
    }),
    prisma.systemAdmin.count({ where }),
  ]);

  const formatted = list.map((a) => ({
    id: a.id,
    account: a.account,
    realName: a.realName,
    phone: a.phone,
    avatarUrl: a.avatarUrl,
    status: a.status,
    lastIp: a.lastIp,
    lastLogin: a.lastLogin,
    createdAt: a.createdAt,
    roles: a.roles.map((ar) => ar.role),
  }));

  return { list: formatted, total };
}

export async function createAdmin(input: CreateAdminInput) {
  const { roleIds, ...data } = input;
  const admin = await prisma.systemAdmin.create({
    data: {
      ...data,
      password: hashPassword(data.password),
      roles: {
        create: roleIds.map((roleId) => ({ roleId })),
      },
    },
  });
  return admin;
}

export async function updateAdmin(id: number, input: UpdateAdminInput) {
  const { roleIds, password, ...data } = input;

  const updateData: Record<string, unknown> = { ...data };
  if (password) {
    updateData.password = hashPassword(password);
  }

  await prisma.systemAdminRole.deleteMany({ where: { adminId: id } });

  const admin = await prisma.systemAdmin.update({
    where: { id },
    data: {
      ...updateData,
      roles: {
        create: roleIds.map((roleId) => ({ roleId })),
      },
    },
  });

  return admin;
}

export async function deleteAdmin(id: number) {
  return prisma.systemAdmin.delete({ where: { id } });
}
