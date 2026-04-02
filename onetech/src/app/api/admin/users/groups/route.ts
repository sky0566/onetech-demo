import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse } from "@/lib/api-helpers";
import { listUserGroups, createUserGroup } from "@/services/user.service";
import { userGroupSchema } from "@/schemas/user.schema";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const groups = await listUserGroups();
  return successResponse(groups);
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const body = await request.json();
  const result = userGroupSchema.safeParse(body);
  if (!result.success) return errorResponse(result.error.issues[0].message);

  try {
    const group = await createUserGroup(result.data.name);
    return successResponse(group);
  } catch {
    return errorResponse("创建失败");
  }
}
