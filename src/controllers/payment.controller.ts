import type { RequestHandler } from "express";
import { validateBody } from "../middlewares/validate";
import { upiCollectSchema } from "../validators/payment.validators";
import { startUpiCollect } from "../services/payments/payment.service";

export const postUpiCollect: RequestHandler[] = [
  validateBody(upiCollectSchema),
  async (req, res) => {
    const payment = await startUpiCollect(req.auth!.userId, { orderId: req.body.orderId, vpa: req.body.vpa });
    res.status(201).json({ success: true, payment });
  }
];

