import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse } from "@/lib/api-helpers";
import { listUserTags, createUserTag } from "@/services/user.service";
import { userTagSchema } from "@/schemas/user.schema";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const tags = await listUserTags();
  return successResponse(tags);
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const body = await request.json();
  const result = userTagSchema.safeParse(body);
  if (!result.success) return errorResponse(result.error.issues[0].message);

  try {
    const tag = await createUserTag(result.data.name);
    return successResponse(tag);
  } catch {
    return errorResponse("创建失败");
  }
}
