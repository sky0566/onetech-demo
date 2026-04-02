import { z } from "zod";

export const withdrawHandleSchema = z.object({
  status: z.number().int().min(1).max(3), // 1=approve 2=reject 3=complete
  adminRemark: z.string().max(255).optional(),
});

export type WithdrawHandleInput = z.infer<typeof withdrawHandleSchema>;
