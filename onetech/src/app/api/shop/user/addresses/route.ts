import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getShopUserId, unauthorized } from "@/lib/shop-auth";

// GET /api/shop/user/addresses
export async function GET(request: NextRequest) {
  const userId = await getShopUserId(request);
  if (!userId) return unauthorized();

  const addresses = await prisma.userAddress.findMany({
    where: { userId },
    orderBy: [{ isDefault: "desc" }, { updatedAt: "desc" }],
  });

  return NextResponse.json({ code: 200, data: addresses });
}

// POST /api/shop/user/addresses - create or update
export async function POST(request: NextRequest) {
  const userId = await getShopUserId(request);
  if (!userId) return unauthorized();

  const body = await request.json();
  const { id, realName, phone, province, city, district, detail, postCode, isDefault } = body;

  if (!realName || !phone || !province || !city || !district || !detail) {
    return NextResponse.json({ code: 400, message: "请填写完整信息" }, { status: 400 });
  }

  // If setting as default, unset other defaults
  if (isDefault) {
    await prisma.userAddress.updateMany({
      where: { userId, isDefault: true },
      data: { isDefault: false },
    });
  }

  if (id) {
    // Update
    const existing = await prisma.userAddress.findUnique({ where: { id } });
    if (!existing || existing.userId !== userId) {
      return NextResponse.json({ code: 404, message: "地址不存在" }, { status: 404 });
    }

    const updated = await prisma.userAddress.update({
      where: { id },
      data: { realName, phone, province, city, district, detail, postCode, isDefault: !!isDefault },
    });
    return NextResponse.json({ code: 200, data: updated });
  }

  // Create
  const address = await prisma.userAddress.create({
    data: { userId, realName, phone, province, city, district, detail, postCode, isDefault: !!isDefault },
  });

  return NextResponse.json({ code: 200, data: address });
}

// DELETE /api/shop/user/addresses?id=1
export async function DELETE(request: NextRequest) {
  const userId = await getShopUserId(request);
  if (!userId) return unauthorized();

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ code: 400, message: "参数错误" }, { status: 400 });
  }

  const address = await prisma.userAddress.findUnique({ where: { id } });
  if (!address || address.userId !== userId) {
    return NextResponse.json({ code: 404, message: "地址不存在" }, { status: 404 });
  }

  await prisma.userAddress.delete({ where: { id } });
  return NextResponse.json({ code: 200, message: "已删除" });
}
