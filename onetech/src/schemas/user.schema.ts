import { z } from "zod";

export const createUserSchema = z.object({
  nickname: z.string().min(1).max(64),
  phone: z.string().max(20).optional(),
  email: z.string().email().max(128).optional(),
  password: z.string().min(6).max(32).optional(),
  realName: z.string().max(64).optional(),
  sex: z.number().int().min(0).max(2).default(0),
  groupId: z.number().int().optional(),
  levelId: z.number().int().optional(),
  status: z.boolean().default(true),
  tagIds: z.array(z.number().int()).default([]),
});

export const updateUserSchema = z.object({
  nickname: z.string().min(1).max(64).optional(),
  phone: z.string().max(20).optional(),
  email: z.string().email().max(128).optional(),
  realName: z.string().max(64).optional(),
  sex: z.number().int().min(0).max(2).optional(),
  birthday: z.string().optional(),
  balance: z.number().int().optional(),
  integral: z.number().int().optional(),
  groupId: z.number().int().nullable().optional(),
  levelId: z.number().int().nullable().optional(),
  status: z.boolean().optional(),
  tagIds: z.array(z.number().int()).optional(),
});

export const userGroupSchema = z.object({
  name: z.string().min(1).max(64),
});

export const userTagSchema = z.object({
  name: z.string().min(1).max(64),
});

export const userLevelSchema = z.object({
  name: z.string().min(1).max(64),
  grade: z.number().int().min(1),
  icon: z.string().max(500).optional(),
  experience: z.number().int().min(0).default(0),
  discount: z.number().int().min(1).max(100).default(100),
  status: z.boolean().default(true),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UserGroupInput = z.infer<typeof userGroupSchema>;
export type UserTagInput = z.infer<typeof userTagSchema>;
export type UserLevelInput = z.infer<typeof userLevelSchema>;
