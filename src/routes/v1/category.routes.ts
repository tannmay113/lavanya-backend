import { Router } from "express";
import { deleteCategory, getCategories, patchCategory, postCategory } from "../../controllers/category.controller";
import { requireAuth, requireRoles } from "../../middlewares/auth";

export const categoryRouter = Router();

// public
categoryRouter.get("/", getCategories);

// admin
categoryRouter.post("/", requireAuth, requireRoles("ADMIN", "SUPER_ADMIN"), ...postCategory);
categoryRouter.patch("/:id", requireAuth, requireRoles("ADMIN", "SUPER_ADMIN"), ...patchCategory);
categoryRouter.delete("/:id", requireAuth, requireRoles("ADMIN", "SUPER_ADMIN"), deleteCategory);

