import type { RequestHandler } from "express";
import { validateBody } from "../middlewares/validate";
import { validateQuery } from "../middlewares/validateQuery";
import { createProductSchema, listProductsQuerySchema, updateProductSchema } from "../validators/catalog.validators";
import { createProduct, listProducts, softDeleteProduct, updateProduct } from "../services/product.service";
import { ProductType } from ".prisma/client";

export const getProducts: RequestHandler[] = [
  validateQuery(listProductsQuerySchema),
  async (req, res) => {
    const q = req.query as any;
    const data = await listProducts({
      q: q.q,
      categoryId: q.categoryId,
      branchId: q.branchId,
      type: q.type as ProductType | undefined,
      isVeg: q.isVeg,
      isAvailable: q.isAvailable,
      featured: q.featured,
      page: q.page,
      pageSize: q.pageSize
    });
    res.json({ success: true, ...data });
  }
];

export const postProduct: RequestHandler[] = [
  validateBody(createProductSchema),
  async (req, res) => {
    const product = await createProduct(req.body);
    res.status(201).json({ success: true, product });
  }
];

export const patchProduct: RequestHandler[] = [
  validateBody(updateProductSchema),
  async (req, res) => {
    const product = await updateProduct(req.params.id, req.body);
    res.json({ success: true, product });
  }
];

export const deleteProduct: RequestHandler = async (req, res) => {
  const product = await softDeleteProduct(req.params.id);
  res.json({ success: true, product });
};

