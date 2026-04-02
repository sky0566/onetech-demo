import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse } from "@/lib/api-helpers";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest, { params }: { params: { key: string } }) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  // If key is a groupName, return all configs in that group
  const configs = await prisma.systemConfig.findMany({
    where: { groupName: params.key },
    orderBy: { sort: "asc" },
  });

  if (configs.length > 0) {
    return successResponse(configs);
  }

  // Otherwise look up by key
  const config = await prisma.systemConfig.findUnique({ where: { key: params.key } });
  if (!config) return errorResponse("配置不存在", 404);
  return successResponse(config);
}

export async function PUT(request: NextRequest, { params }: { params: { key: string } }) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const body = await request.json();

  // Batch save configs
  if (Array.isArray(body.configs)) {
    for (const item of body.configs) {
      await prisma.systemConfig.upsert({
        where: { key: item.key },
        update: { value: String(item.value) },
        create: {
          key: item.key,
          value: String(item.value),
          type: item.type || "text",
          groupName: params.key,
          label: item.label || item.key,
        },
      });
    }
    return successResponse(null, "保存成功");
  }

  // Single config update
  try {
    const config = await prisma.systemConfig.update({
      where: { key: params.key },
      data: { value: String(body.value) },
    });
    return successResponse(config);
  } catch {
    return errorResponse("保存失败");
  }
}
