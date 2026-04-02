import { z } from "zod";

export const articleCategorySchema = z.object({
  name: z.string().min(1).max(64),
  sort: z.number().int().default(0),
  status: z.boolean().default(true),
});

export const articleSchema = z.object({
  categoryId: z.number().int().optional(),
  title: z.string().min(1).max(255),
  author: z.string().max(64).optional(),
  image: z.string().max(500).optional(),
  synopsis: z.string().max(500).optional(),
  content: z.string().min(1),
  sort: z.number().int().default(0),
  status: z.boolean().default(true),
});

export type ArticleCategoryInput = z.infer<typeof articleCategorySchema>;
export type ArticleInput = z.infer<typeof articleSchema>;
