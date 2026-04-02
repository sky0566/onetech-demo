import { NextRequest, NextResponse } from "next/server";
import { verifyAdminToken } from "@/lib/auth";

export async function getShopUserId(request: NextRequest): Promise<number | null> {
  const auth = request.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return null;
  const token = auth.slice(7);
  const payload = await verifyAdminToken(token);
  if (!payload?.sub) return null;
  return Number(payload.sub);
}

export function unauthorized() {
  return NextResponse.json(
    { code: 401, message: "请先登录" },
    { status: 401 }
  );
}
