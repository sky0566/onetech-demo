import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const cats = await prisma.productCategory.findMany({
    where: { isShow: true },
    orderBy: [{ sort: "desc" }, { id: "asc" }],
  });

  // Build tree
  function buildTree(parentId = 0): unknown[] {
    return cats
      .filter((c) => c.parentId === parentId)
      .map((c) => ({ id: c.id, name: c.name, icon: c.icon, children: buildTree(c.id) }));
  }

  return NextResponse.json({ code: 200, message: "success", data: buildTree() });
}
