import { z } from "zod";

const skuSchema = z.object({
  specs: z.string().min(1).max(255),
  price: z.number().int().min(0),
  otPrice: z.number().int().min(0).default(0),
  cost: z.number().int().min(0).default(0),
  stock: z.number().int().min(0).default(0),
  image: z.string().max(500).optional(),
  barCode: z.string().max(64).optional(),
  weight: z.number().int().min(0).default(0),
});

const attrSchema = z.object({
  name: z.string().min(1).max(64),
  values: z.array(z.string()),
});

export const createProductSchema = z.object({
  name: z.string().min(1).max(255),
  image: z.string().min(1).max(500),
  images: z.array(z.string()).default([]),
  categoryId: z.number().int().optional(),
  keyword: z.string().max(255).optional(),
  description: z.string().optional(),
  content: z.string().optional(),
  price: z.number().int().min(0),
  otPrice: z.number().int().min(0).default(0),
  cost: z.number().int().min(0).default(0),
  stock: z.number().int().min(0).default(0),
  unitName: z.string().max(16).default("件"),
  sort: z.number().int().default(0),
  isHot: z.boolean().default(false),
  isBest: z.boolean().default(false),
  isNew: z.boolean().default(false),
  specType: z.boolean().default(false),
  givIntegral: z.number().int().default(0),
  status: z.number().int().min(0).max(2).default(1),
  isPostage: z.boolean().default(true),
  postageId: z.number().int().optional(),
  attrs: z.array(attrSchema).default([]),
  skus: z.array(skuSchema).default([]),
});

export const updateProductSchema = createProductSchema.partial();

export const categorySchema = z.object({
  parentId: z.number().int().default(0),
  name: z.string().min(1).max(64),
  icon: z.string().max(500).optional(),
  sort: z.number().int().default(0),
  isShow: z.boolean().default(true),
});

export const reviewReplySchema = z.object({
  reply: z.string().min(1),
  isShow: z.boolean().optional(),
});

export const shippingTemplateSchema = z.object({
  name: z.string().min(1).max(64),
  type: z.number().int().min(1).max(3).default(1),
  appoint: z.boolean().default(false),
  sort: z.number().int().default(0),
  regions: z.array(z.object({
    cityIds: z.array(z.number()),
    first: z.number().int().min(1).default(1),
    firstPrice: z.number().int().min(0).default(0),
    renewal: z.number().int().min(1).default(1),
    renewalPrice: z.number().int().min(0).default(0),
  })).default([]),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type ReviewReplyInput = z.infer<typeof reviewReplySchema>;
export type ShippingTemplateInput = z.infer<typeof shippingTemplateSchema>;
