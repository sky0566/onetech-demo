/**
 * [INPUT]:  Raw request bodies for auth operations
 * [OUTPUT]: Validated, typed data objects
 * [POS]:    Validation layer — used by auth API routes before processing
 */
import { z } from "zod";

export const loginSchema = z.object({
  account: z
    .string()
    .min(2, "账号至少2个字符")
    .max(32, "账号最多32个字符"),
  password: z
    .string()
    .min(6, "密码至少6个字符")
    .max(64, "密码最多64个字符"),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const createAdminSchema = z.object({
  account: z
    .string()
    .min(2, "账号至少2个字符")
    .max(32, "账号最多32个字符")
    .regex(/^[a-zA-Z0-9_]+$/, "账号只能包含字母、数字和下划线"),
  password: z
    .string()
    .min(6, "密码至少6个字符")
    .max(64, "密码最多64个字符"),
  realName: z
    .string()
    .min(1, "姓名不能为空")
    .max(64, "姓名最多64个字符"),
  phone: z
    .string()
    .max(20)
    .optional()
    .or(z.literal("")),
  roleIds: z.array(z.number().int().positive()).min(1, "至少选择一个角色"),
  status: z.boolean().default(true),
});

export type CreateAdminInput = z.infer<typeof createAdminSchema>;

export const updateAdminSchema = createAdminSchema
  .omit({ password: true })
  .extend({
    password: z
      .string()
      .min(6, "密码至少6个字符")
      .max(64, "密码最多64个字符")
      .optional()
      .or(z.literal("")),
  });

export type UpdateAdminInput = z.infer<typeof updateAdminSchema>;
