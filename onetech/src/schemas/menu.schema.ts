/**
 * [INPUT]:  Raw request bodies for menu CRUD operations
 * [OUTPUT]: Validated, typed data objects
 * [POS]:    Validation layer for menu/permission management
 */
import { z } from "zod";

export const createMenuSchema = z.object({
  parentId: z.number().int().min(0).default(0),
  name: z
    .string()
    .min(1, "菜单名称不能为空")
    .max(64, "菜单名称最多64个字符"),
  icon: z.string().max(64).optional().or(z.literal("")),
  path: z.string().max(255).optional().or(z.literal("")),
  component: z.string().max(255).optional().or(z.literal("")),
  permission: z.string().max(128).optional().or(z.literal("")),
  menuType: z.number().int().min(1).max(3).default(1),
  sort: z.number().int().min(0).default(0),
  isShow: z.boolean().default(true),
  status: z.boolean().default(true),
});

export type CreateMenuInput = z.infer<typeof createMenuSchema>;
export type UpdateMenuInput = CreateMenuInput;
