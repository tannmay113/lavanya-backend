import { PaymentProvider, PaymentStatus, UpiCollectStatus } from ".prisma/client";
import { prisma } from "../../prisma/client";
import { badRequest, notFound } from "../../utils/errors";
import { RazorpayGateway } from "./razorpay.gateway";

const gateway = new RazorpayGateway();

export async function startUpiCollect(userId: string, input: { orderId: string; vpa: string }) {
  const order = await prisma.order.findFirst({
    where: { id: input.orderId, deletedAt: null },
    include: { payment: true, user: true }
  });
  if (!order) throw notFound("Order not found");
  if (order.userId && order.userId !== userId) throw badRequest("Not your order");
  if (!order.payment) throw badRequest("Payment record missing");
  if (order.payment.status === PaymentStatus.CAPTURED) throw badRequest("Already paid");

  const result = await gateway.createUpiCollect({
    orderNo: order.orderNo,
    amountInr: String(order.total),
    vpa: input.vpa,
    customer: { name: order.user?.name ?? undefined, email: order.user?.email ?? undefined, phone: order.user?.phone ?? undefined }
  });

  const payment = await prisma.payment.update({
    where: { orderId: order.id },
    data: {
      provider: result.provider === "RAZORPAY" ? PaymentProvider.RAZORPAY : PaymentProvider.UPI,
      status: PaymentStatus.PENDING,
      upiVpa: input.vpa,
      upiCollectRef: result.providerRef,
      upiCollectStatus: result.status === "REQUESTED" ? UpiCollectStatus.REQUESTED : UpiCollectStatus.CREATED
    }
  });

  return payment;
}

