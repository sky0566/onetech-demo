import { prisma } from "@/lib/db";
import type { CreateProductInput, UpdateProductInput } from "@/schemas/product.schema";

export async function listProducts(
  page: number,
  pageSize: number,
  keyword?: string,
  categoryId?: number,
  status?: number,
  isRecycle?: boolean
) {
  const where: Record<string, unknown> = {};
  if (keyword) {
    where.OR = [
      { name: { contains: keyword, mode: "insensitive" } },
      { keyword: { contains: keyword, mode: "insensitive" } },
    ];
  }
  if (categoryId !== undefined) where.categoryId = categoryId;
  if (status !== undefined) where.status = status;
  where.isRecycle = isRecycle ?? false;

  const [list, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        category: { select: { id: true, name: true } },
        _count: { select: { skus: true, reviews: true } },
      },
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: [{ sort: "desc" }, { id: "desc" }],
    }),
    prisma.product.count({ where }),
  ]);

  return { list, total };
}

export async function getProductById(id: number) {
  return prisma.product.findUnique({
    where: { id },
    include: {
      category: { select: { id: true, name: true } },
      skus: true,
      attrs: true,
    },
  });
}

export async function createProduct(input: CreateProductInput) {
  const { attrs, skus, images, ...data } = input;
  return prisma.product.create({
    data: {
      ...data,
      images: JSON.stringify(images),
      attrs: { create: attrs.map((a) => ({ name: a.name, values: JSON.stringify(a.values) })) },
      skus: { create: skus },
    },
    include: { skus: true, attrs: true },
  });
}

export async function updateProduct(id: number, input: UpdateProductInput) {
  const { attrs, skus, images, ...data } = input;
  const updateData: Record<string, unknown> = { ...data };
  if (images) updateData.images = JSON.stringify(images);

  if (attrs !== undefined) {
    await prisma.productAttr.deleteMany({ where: { productId: id } });
    if (attrs.length > 0) {
      await prisma.productAttr.createMany({
        data: attrs.map((a) => ({ productId: id, name: a.name, values: JSON.stringify(a.values) })),
      });
    }
  }

  if (skus !== undefined) {
    await prisma.productSku.deleteMany({ where: { productId: id } });
    if (skus.length > 0) {
      await prisma.productSku.createMany({
        data: skus.map((s) => ({ productId: id, ...s })),
      });
    }
  }

  return prisma.product.update({
    where: { id },
    data: updateData,
    include: { skus: true, attrs: true },
  });
}

export async function deleteProduct(id: number, recycle = true) {
  if (recycle) {
    return prisma.product.update({ where: { id }, data: { isRecycle: true } });
  }
  return prisma.product.delete({ where: { id } });
}

export async function restoreProduct(id: number) {
  return prisma.product.update({ where: { id }, data: { isRecycle: false } });
}

// Categories
export async function listCategories() {
  const cats = await prisma.productCategory.findMany({ orderBy: [{ sort: "desc" }, { id: "asc" }] });
  return buildCategoryTree(cats);
}

function buildCategoryTree(cats: { id: number; parentId: number; name: string; icon: string | null; sort: number; isShow: boolean }[], parentId = 0): unknown[] {
  return cats
    .filter((c) => c.parentId === parentId)
    .map((c) => ({ ...c, children: buildCategoryTree(cats, c.id) }));
}

export async function createCategory(data: { parentId?: number; name: string; icon?: string; sort?: number; isShow?: boolean }) {
  return prisma.productCategory.create({ data });
}

export async function updateCategory(id: number, data: Record<string, unknown>) {
  return prisma.productCategory.update({ where: { id }, data });
}

export async function deleteCategory(id: number) {
  return prisma.productCategory.delete({ where: { id } });
}

// Reviews
export async function listReviews(page: number, pageSize: number, productId?: number) {
  const where: Record<string, unknown> = {};
  if (productId) where.productId = productId;

  const [list, total] = await Promise.all([
    prisma.productReview.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { id: "desc" },
    }),
    prisma.productReview.count({ where }),
  ]);

  return { list, total };
}

export async function replyReview(id: number, reply: string, isShow?: boolean) {
  const data: Record<string, unknown> = { reply, isReply: true };
  if (isShow !== undefined) data.isShow = isShow;
  return prisma.productReview.update({ where: { id }, data });
}

// Shipping Templates
export async function listShippingTemplates() {
  return prisma.shippingTemplate.findMany({
    include: { regions: true },
    orderBy: [{ sort: "desc" }, { id: "asc" }],
  });
}

export async function createShippingTemplate(data: {
  name: string;
  type?: number;
  appoint?: boolean;
  sort?: number;
  regions?: { cityIds: number[]; first: number; firstPrice: number; renewal: number; renewalPrice: number }[];
}) {
  const { regions, ...templateData } = data;
  return prisma.shippingTemplate.create({
    data: {
      ...templateData,
      regions: regions ? {
        create: regions.map((r) => ({ ...r, cityIds: JSON.stringify(r.cityIds) })),
      } : undefined,
    },
    include: { regions: true },
  });
}

export async function deleteShippingTemplate(id: number) {
  return prisma.shippingTemplate.delete({ where: { id } });
}
