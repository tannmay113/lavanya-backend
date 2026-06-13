import { z } from "zod";

export const addToCartSchema = z.object({
  branchId: z.string(),
  productId: z.string(),
  quantity: z.number().int().min(1).max(99).default(1)
});

export const updateCartItemSchema = z.object({
  quantity: z.number().int().min(1).max(99)
});

export const createOrderFromCartSchema = z.object({
  branchId: z.string(),
  addressId: z.string().optional(),
  couponCode: z.string().optional(),
  notes: z.string().max(500).optional(),
  isOnline: z.boolean().optional()
});

