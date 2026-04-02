import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import type { CreateUserInput, UpdateUserInput } from "@/schemas/user.schema";

export async function listUsers(
  page: number,
  pageSize: number,
  keyword?: string,
  groupId?: number,
  levelId?: number,
  status?: boolean
) {
  const where: Record<string, unknown> = {};

  if (keyword) {
    where.OR = [
      { nickname: { contains: keyword, mode: "insensitive" } },
      { phone: { contains: keyword } },
      { email: { contains: keyword, mode: "insensitive" } },
      { realName: { contains: keyword, mode: "insensitive" } },
    ];
  }
  if (groupId !== undefined) where.groupId = groupId;
  if (levelId !== undefined) where.levelId = levelId;
  if (status !== undefined) where.status = status;

  const [list, total] = await Promise.all([
    prisma.user.findMany({
      where,
      include: {
        group: { select: { id: true, name: true } },
        level: { select: { id: true, name: true } },
        tags: { include: { tag: { select: { id: true, name: true } } } },
      },
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { id: "desc" },
    }),
    prisma.user.count({ where }),
  ]);

  const formatted = list.map((u) => ({
    id: u.id,
    nickname: u.nickname,
    phone: u.phone,
    email: u.email,
    avatarUrl: u.avatarUrl,
    realName: u.realName,
    sex: u.sex,
    balance: u.balance,
    integral: u.integral,
    experience: u.experience,
    isPromoter: u.isPromoter,
    status: u.status,
    lastIp: u.lastIp,
    lastLogin: u.lastLogin,
    createdAt: u.createdAt,
    group: u.group,
    level: u.level,
    tags: u.tags.map((t) => t.tag),
  }));

  return { list: formatted, total };
}

export async function getUserById(id: number) {
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      group: { select: { id: true, name: true } },
      level: { select: { id: true, name: true } },
      tags: { include: { tag: { select: { id: true, name: true } } } },
      addresses: true,
    },
  });
  if (!user) return null;
  return {
    ...user,
    tags: user.tags.map((t) => t.tag),
  };
}

export async function createUser(input: CreateUserInput) {
  const { tagIds, ...data } = input;
  return prisma.user.create({
    data: {
      ...data,
      password: data.password ? hashPassword(data.password) : null,
      tags: { create: tagIds.map((tagId) => ({ tagId })) },
    },
  });
}

export async function updateUser(id: number, input: UpdateUserInput) {
  const { tagIds, birthday, ...data } = input;
  const updateData: Record<string, unknown> = { ...data };
  if (birthday) updateData.birthday = new Date(birthday);

  if (tagIds !== undefined) {
    await prisma.userTagRelation.deleteMany({ where: { userId: id } });
    if (tagIds.length > 0) {
      await prisma.userTagRelation.createMany({
        data: tagIds.map((tagId) => ({ userId: id, tagId })),
      });
    }
  }

  return prisma.user.update({ where: { id }, data: updateData });
}

export async function deleteUser(id: number) {
  return prisma.user.delete({ where: { id } });
}

// User Groups
export async function listUserGroups() {
  return prisma.userGroup.findMany({ orderBy: { id: "asc" } });
}
export async function createUserGroup(name: string) {
  return prisma.userGroup.create({ data: { name } });
}
export async function updateUserGroup(id: number, name: string) {
  return prisma.userGroup.update({ where: { id }, data: { name } });
}
export async function deleteUserGroup(id: number) {
  return prisma.userGroup.delete({ where: { id } });
}

// User Tags
export async function listUserTags() {
  return prisma.userTag.findMany({ orderBy: { id: "asc" } });
}
export async function createUserTag(name: string) {
  return prisma.userTag.create({ data: { name } });
}
export async function updateUserTag(id: number, name: string) {
  return prisma.userTag.update({ where: { id }, data: { name } });
}
export async function deleteUserTag(id: number) {
  return prisma.userTag.delete({ where: { id } });
}

// User Levels
export async function listUserLevels() {
  return prisma.userLevel.findMany({ orderBy: { grade: "asc" } });
}
export async function createUserLevel(data: {
  name: string;
  grade: number;
  icon?: string;
  experience?: number;
  discount?: number;
  status?: boolean;
}) {
  return prisma.userLevel.create({ data });
}
export async function updateUserLevel(id: number, data: Record<string, unknown>) {
  return prisma.userLevel.update({ where: { id }, data });
}
export async function deleteUserLevel(id: number) {
  return prisma.userLevel.delete({ where: { id } });
}
