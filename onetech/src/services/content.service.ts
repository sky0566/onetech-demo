import { prisma } from "@/lib/db";

// Articles
export async function listArticles(page: number, pageSize: number, categoryId?: number) {
  const where: Record<string, unknown> = {};
  if (categoryId !== undefined) where.categoryId = categoryId;

  const [list, total] = await Promise.all([
    prisma.article.findMany({
      where,
      include: { category: { select: { id: true, name: true } } },
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: [{ sort: "desc" }, { id: "desc" }],
    }),
    prisma.article.count({ where }),
  ]);

  return { list, total };
}

export async function getArticleById(id: number) {
  return prisma.article.findUnique({
    where: { id },
    include: { category: { select: { id: true, name: true } } },
  });
}

export async function createArticle(data: {
  categoryId?: number; title: string; author?: string;
  image?: string; synopsis?: string; content: string;
  sort?: number; status?: boolean;
}) {
  return prisma.article.create({ data });
}

export async function updateArticle(id: number, data: Record<string, unknown>) {
  return prisma.article.update({ where: { id }, data });
}

export async function deleteArticle(id: number) {
  return prisma.article.delete({ where: { id } });
}

// Article Categories
export async function listArticleCategories() {
  return prisma.articleCategory.findMany({ orderBy: [{ sort: "desc" }, { id: "asc" }] });
}

export async function createArticleCategory(data: { name: string; sort?: number; status?: boolean }) {
  return prisma.articleCategory.create({ data });
}

export async function updateArticleCategory(id: number, data: Record<string, unknown>) {
  return prisma.articleCategory.update({ where: { id }, data });
}

export async function deleteArticleCategory(id: number) {
  return prisma.articleCategory.delete({ where: { id } });
}
