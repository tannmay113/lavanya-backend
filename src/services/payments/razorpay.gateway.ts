import { env } from "../../config/env";
import { badRequest } from "../../utils/errors";
import type { PaymentGateway, UpiCollectRequest, UpiCollectResult } from "./gateway";

/**
 * Gateway placeholder.
 * Real UPI collect with Razorpay requires account + correct product (UPI collect / QR / intent).
 * We keep this file so swapping to real API is localized.
 */
export class RazorpayGateway implements PaymentGateway {
  async createUpiCollect(req: UpiCollectRequest): Promise<UpiCollectResult> {
    if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
      // In dev without keys, return a fake ref so rest of system works.
      return { provider: "RAZORPAY", providerRef: `dev_upi_${Date.now()}`, status: "CREATED" };
    }

    // NOTE: Razorpay's exact API differs depending on whether you use Payments, Payment Links,
    // UPI intent/collect, or QR. We intentionally keep this abstraction layer.
    // When keys are present, you can implement the exact endpoint here.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const _auth = {
      username: env.RAZORPAY_KEY_ID,
      password: env.RAZORPAY_KEY_SECRET
    };

    // Placeholder: throw until we plug the correct Razorpay API for UPI collect.
    throw badRequest("Razorpay UPI collect not wired yet. Add gateway implementation in razorpay.gateway.ts");
  }
}

