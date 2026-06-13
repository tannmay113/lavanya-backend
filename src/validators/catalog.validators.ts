import { z } from "zod";

export const listProductsQuerySchema = z.object({
  q: z.string().optional(),
  categoryId: z.string().optional(),
  branchId: z.string().optional(),
  type: z.enum(["PIZZA", "COMBO", "DRINK", "OFFER", "OTHER"]).optional(),
  isVeg: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "true")),
  isAvailable: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "true")),
  featured: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "true")),
  page: z.string().optional(),
  pageSize: z.string().optional()
});

export const createCategorySchema = z.object({
  name: z.string().min(2),
  slug: z
    .string()
    .min(2)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be kebab-case"),
  description: z.string().optional(),
  isActive: z.boolean().optional()
});

export const updateCategorySchema = createCategorySchema.partial();

export const createProductSchema = z.object({
  branchId: z.string(),
  categoryId: z.string().optional(),
  type: z.enum(["PIZZA", "COMBO", "DRINK", "OFFER", "OTHER"]).optional(),
  name: z.string().min(2),
  slug: z
    .string()
    .min(2)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be kebab-case"),
  description: z.string().optional(),
  imageUrl: z.string().url().optional(),
  price: z.union([z.string(), z.number()]),
  compareAtPrice: z.union([z.string(), z.number()]).optional(),
  isVeg: z.boolean().optional(),
  isAvailable: z.boolean().optional(),
  isFeatured: z.boolean().optional()
});

export const updateProductSchema = createProductSchema.partial();

