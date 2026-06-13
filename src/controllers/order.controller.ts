import type { RequestHandler } from "express";
import { validateBody } from "../middlewares/validate";
import { OrderStatus } from ".prisma/client";
import { getOrder, listBranchOrders, updateOrderStatus } from "../services/order.service";
import { updateOrderStatusSchema } from "../validators/order.validators";

export const getOrderById: RequestHandler = async (req, res) => {
  const order = await getOrder(req.params.orderId);
  res.json({ success: true, order });
};

export const getBranchOrders: RequestHandler = async (req, res) => {
  const branchId = req.query.branchId as string | undefined;
  if (!branchId) return res.status(400).json({ success: false, message: "branchId is required" });
  const status = req.query.status as OrderStatus | undefined;
  const items = await listBranchOrders(branchId, status);
  res.json({ success: true, items });
};

export const patchOrderStatus: RequestHandler[] = [
  validateBody(updateOrderStatusSchema),
  async (req, res) => {
    const order = await updateOrderStatus(req.params.orderId, req.body.status as OrderStatus);
    res.json({ success: true, order });
  }
];

