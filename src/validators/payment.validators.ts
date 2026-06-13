import { z } from "zod";

export const upiCollectSchema = z.object({
  orderId: z.string(),
  vpa: z
    .string()
    .min(5)
    .regex(/^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}$/, "Invalid UPI ID")
});

export const paymentWebhookSchema = z.object({
  // Gateway-specific. We'll accept raw JSON and validate per provider later.
  provider: z.enum(["RAZORPAY", "PHONEPE", "OTHER"]).default("RAZORPAY"),
  payload: z.any()
});

