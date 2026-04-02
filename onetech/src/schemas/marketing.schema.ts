import { z } from "zod";

export const couponSchema = z.object({
  name: z.string().min(1).max(128),
  type: z.number().int().min(1).max(2).default(1),
  money: z.number().int().min(1),
  minPrice: z.number().int().min(0).default(0),
  total: z.number().int().min(0).default(0),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  isPermanent: z.boolean().default(false),
  status: z.boolean().default(true),
  productIds: z.array(z.number().int()).default([]),
});

export const couponSendSchema = z.object({
  couponId: z.number().int(),
  userIds: z.array(z.number().int()).min(1),
});

export const bargainSchema = z.object({
  productId: z.number().int(),
  title: z.string().min(1).max(255),
  image: z.string().min(1).max(500),
  price: z.number().int().min(0),
  minPrice: z.number().int().min(0),
  quota: z.number().int().min(0).default(0),
  peopleNum: z.number().int().min(1).default(3),
  startTime: z.string(),
  endTime: z.string(),
  status: z.boolean().default(true),
});

export const groupBuySchema = z.object({
  productId: z.number().int(),
  title: z.string().min(1).max(255),
  image: z.string().min(1).max(500),
  price: z.number().int().min(0),
  quota: z.number().int().min(0).default(0),
  peopleNum: z.number().int().min(1).default(2),
  startTime: z.string(),
  endTime: z.string(),
  status: z.boolean().default(true),
});

export const flashSaleSchema = z.object({
  title: z.string().min(1).max(255),
  info: z.string().max(255).optional(),
  startTime: z.string(),
  endTime: z.string(),
  status: z.boolean().default(true),
  items: z.array(z.object({
    productId: z.number().int(),
    price: z.number().int().min(0),
    quota: z.number().int().min(0).default(0),
    sort: z.number().int().default(0),
  })).default([]),
});

export const signConfigSchema = z.object({
  day: z.number().int().min(1),
  integral: z.number().int().min(0).default(0),
  experience: z.number().int().min(0).default(0),
});

export type CouponInput = z.infer<typeof couponSchema>;
export type CouponSendInput = z.infer<typeof couponSendSchema>;
export type BargainInput = z.infer<typeof bargainSchema>;
export type GroupBuyInput = z.infer<typeof groupBuySchema>;
export type FlashSaleInput = z.infer<typeof flashSaleSchema>;
export type SignConfigInput = z.infer<typeof signConfigSchema>;
