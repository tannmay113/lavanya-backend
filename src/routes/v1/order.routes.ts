import { Router } from "express";
import { getBranchOrders, getOrderById, patchOrderStatus } from "../../controllers/order.controller";
import { requireAuth, requireRoles } from "../../middlewares/auth";

export const orderRouter = Router();

// staff/admin listing
orderRouter.get("/", requireAuth, requireRoles("COUNTER", "COOK", "ADMIN", "SUPER_ADMIN"), getBranchOrders);
orderRouter.get("/:orderId", requireAuth, getOrderById);

// kitchen/counter updates
orderRouter.patch(
  "/:orderId/status",
  requireAuth,
  requireRoles("COUNTER", "COOK", "ADMIN", "SUPER_ADMIN"),
  ...patchOrderStatus
);

