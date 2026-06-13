import { Router } from "express";
import { deleteProduct, getProducts, patchProduct, postProduct } from "../../controllers/product.controller";
import { requireAuth, requireRoles } from "../../middlewares/auth";

export const productRouter = Router();

// public catalog
productRouter.get("/", ...getProducts);

// admin
productRouter.post("/", requireAuth, requireRoles("ADMIN", "SUPER_ADMIN"), ...postProduct);
productRouter.patch("/:id", requireAuth, requireRoles("ADMIN", "SUPER_ADMIN"), ...patchProduct);
productRouter.delete("/:id", requireAuth, requireRoles("ADMIN", "SUPER_ADMIN"), deleteProduct);

