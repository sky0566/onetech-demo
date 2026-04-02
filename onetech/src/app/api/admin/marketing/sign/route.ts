import { NextRequest } from "next/server";
import { requireAdmin, isErrorResponse, successResponse, errorResponse } from "@/lib/api-helpers";
import { listSignConfigs, upsertSignConfig } from "@/services/marketing.service";
import { signConfigSchema } from "@/schemas/marketing.schema";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const configs = await listSignConfigs();
  return successResponse(configs);
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isErrorResponse(auth)) return auth;

  const body = await request.json();
  const result = signConfigSchema.safeParse(body);
  if (!result.success) return errorResponse(result.error.issues[0].message);

  try {
    const config = await upsertSignConfig(result.data.day, result.data.integral, result.data.experience);
    return successResponse(config);
  } catch {
    return errorResponse("保存失败");
  }
}
