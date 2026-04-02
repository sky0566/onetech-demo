import { z } from "zod";

export const orderDeliverSchema = z.object({
  deliveryType: z.enum(["express", "pickup"]),
  deliveryName: z.string().max(64).optional(),
  deliveryNo: z.string().max(64).optional(),
});

export const orderRemarkSchema = z.object({
  adminRemark: z.string().max(500),
});

export const orderPriceSchema = z.object({
  payPrice: z.number().int().min(0),
  payPostage: z.number().int().min(0).optional(),
});

export const refundHandleSchema = z.object({
  status: z.number().int().min(1).max(3), // 1=approve 2=reject 3=refund
  adminRemark: z.string().max(500).optional(),
});

export const createOrderSchema = z.object({
  addressId: z.number().int(),
  couponId: z.number().int().optional(),
  useIntegral: z.number().int().min(0).default(0),
  remark: z.string().max(500).optional(),
  items: z.array(z.object({
    productId: z.number().int(),
    skuId: z.number().int().optional(),
    quantity: z.number().int().min(1),
  })).min(1),
});

export type OrderDeliverInput = z.infer<typeof orderDeliverSchema>;
export type OrderRemarkInput = z.infer<typeof orderRemarkSchema>;
export type OrderPriceInput = z.infer<typeof orderPriceSchema>;
export type RefundHandleInput = z.infer<typeof refundHandleSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
