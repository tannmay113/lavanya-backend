import type { RequestHandler } from "express";
import { validateBody } from "../middlewares/validate";
import { createCategorySchema, updateCategorySchema } from "../validators/catalog.validators";
import { createCategory, listCategories, softDeleteCategory, updateCategory } from "../services/category.service";

export const getCategories: RequestHandler = async (req, res) => {
  const branchId = typeof req.query.branchId === "string" ? req.query.branchId : undefined;
  const items = await listCategories(branchId);
  res.json({ success: true, items });
};

export const postCategory: RequestHandler[] = [
  validateBody(createCategorySchema),
  async (req, res) => {
    const category = await createCategory(req.body);
    res.status(201).json({ success: true, category });
  }
];

export const patchCategory: RequestHandler[] = [
  validateBody(updateCategorySchema),
  async (req, res) => {
    const category = await updateCategory(req.params.id, req.body);
    res.json({ success: true, category });
  }
];

export const deleteCategory: RequestHandler = async (req, res) => {
  const category = await softDeleteCategory(req.params.id);
  res.json({ success: true, category });
};

