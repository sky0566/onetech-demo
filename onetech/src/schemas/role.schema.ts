/**
 * [INPUT]:  Raw request bodies for role CRUD operations
 * [OUTPUT]: Validated, typed data objects
 * [POS]:    Validation layer for role management
 */
import { z } from "zod";

export const createRoleSchema = z.object({
  name: z
    .string()
    .min(1, "角色名称不能为空")
    .max(64, "角色名称最多64个字符"),
  remark: z.string().max(255).optional().or(z.literal("")),
  menuIds: z.array(z.number().int().positive()).default([]),
  status: z.boolean().default(true),
});

export type CreateRoleInput = z.infer<typeof createRoleSchema>;
export type UpdateRoleInput = CreateRoleInput;
