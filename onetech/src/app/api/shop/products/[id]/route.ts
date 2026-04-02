import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const product = await prisma.product.findUnique({
    where: { id: Number(params.id), status: 1, isRecycle: false },
    include: {
      category: { select: { id: true, name: true } },
      skus: true,
      attrs: true,
      reviews: {
        where: { isShow: true },
        take: 10,
        orderBy: { id: "desc" },
      },
    },
  });

  if (!product) {
    return NextResponse.json({ code: 404, message: "商品不存在" }, { status: 404 });
  }

  // Parse JSON fields
  const formatted = {
    ...product,
    images: JSON.parse(product.images || "[]"),
    attrs: product.attrs.map((a) => ({
      ...a,
      values: JSON.parse(a.values || "[]"),
    })),
  };

  return NextResponse.json({ code: 200, message: "success", data: formatted });
}
