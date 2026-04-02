import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse, paginatedResponse } from "@/lib/api-helpers";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "logs";
  const page = Number(searchParams.get("page")) || 1;
  const pageSize = Number(searchParams.get("pageSize")) || 20;

  if (type === "logs") {
    const keyword = searchParams.get("keyword") || undefined;
    const where: Record<string, unknown> = {};
    if (keyword) {
      where.OR = [
        { adminName: { contains: keyword, mode: "insensitive" } },
        { action: { contains: keyword, mode: "insensitive" } },
        { path: { contains: keyword } },
      ];
    }

    const [list, total] = await Promise.all([
      prisma.systemLog.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { id: "desc" },
      }),
      prisma.systemLog.count({ where }),
    ]);

    return paginatedResponse(list, total, page, pageSize);
  }

  if (type === "attachments") {
    const categoryId = searchParams.get("categoryId") ? Number(searchParams.get("categoryId")) : undefined;
    const where: Record<string, unknown> = {};
    if (categoryId) where.categoryId = categoryId;

    const [list, total] = await Promise.all([
      prisma.systemAttachment.findMany({
        where,
        include: { category: { select: { id: true, name: true } } },
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { id: "desc" },
      }),
      prisma.systemAttachment.count({ where }),
    ]);

    return paginatedResponse(list, total, page, pageSize);
  }

  if (type === "attachment-categories") {
    const cats = await prisma.systemAttachmentCategory.findMany({ orderBy: { sort: "asc" } });
    return successResponse(cats);
  }

  return errorResponse("未知类型");
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const id = Number(searchParams.get("id"));

  if (!id) return errorResponse("缺少id");

  try {
    if (type === "log") {
      await prisma.systemLog.delete({ where: { id } });
    } else if (type === "attachment") {
      await prisma.systemAttachment.delete({ where: { id } });
    } else {
      return errorResponse("未知类型");
    }
    return successResponse(null);
  } catch {
    return errorResponse("删除失败");
  }
}
