import { Router } from "express";
import { postUpiCollect } from "../../controllers/payment.controller";
import { requireAuth } from "../../middlewares/auth";

export const paymentRouter = Router();

// Customer enters UPI ID (VPA) to initiate collect
paymentRouter.post("/upi/collect", requireAuth, ...postUpiCollect);

