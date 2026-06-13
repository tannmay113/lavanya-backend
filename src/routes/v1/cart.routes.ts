import { Router } from "express";
import { addToCart, checkout, deleteCartItem, getMyCart, patchCartItem } from "../../controllers/cart.controller";
import { requireAuth, requireRoles } from "../../middlewares/auth";

export const cartRouter = Router();

cartRouter.get("/me", requireAuth, getMyCart);
cartRouter.post("/items", requireAuth, ...addToCart);
cartRouter.patch("/items/:cartItemId", requireAuth, ...patchCartItem);
cartRouter.delete("/items/:cartItemId", requireAuth, deleteCartItem);

// customer checkout (creates order)
cartRouter.post("/checkout", requireAuth, requireRoles("CUSTOMER", "SUPER_ADMIN", "ADMIN"), ...checkout);

