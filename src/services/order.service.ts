import { OrderStatus, PaymentProvider, PaymentStatus } from ".prisma/client";
import { prisma } from "../prisma/client";
import { badRequest, notFound } from "../utils/errors";
import { generateOrderNo } from "./orderNo";
import { emitToBranch, emitToOrder } from "../socket/emitter";

export async function createOrderFromCart(userId: string, input: { branchId: string; addressId?: string; couponCode?: string; notes?: string; isOnline?: boolean }) {
  const cart = await prisma.cart.findFirst({
    where: { userId, branchId: input.branchId, status: "ACTIVE", deletedAt: null },
    include: { items: { include: { product: true } } }
  });
  if (!cart) throw badRequest("Cart is empty");
  if (cart.items.length === 0) throw badRequest("Cart is empty");

  const coupon = input.couponCode
    ? await prisma.coupon.findFirst({ where: { code: input.couponCode.toUpperCase(), isActive: true, deletedAt: null } })
    : null;

  // compute totals (simple version; tax rules can be extended)
  const subtotal = cart.items.reduce((sum, it) => sum + Number(it.product.price) * it.quantity, 0);
  let discount = 0;
  if (coupon) {
    if (coupon.minOrderAmount && subtotal < Number(coupon.minOrderAmount)) throw badRequest("Coupon minimum not met");
    if (coupon.percentOff) discount = (subtotal * coupon.percentOff) / 100;
    if (coupon.amountOff) discount = Number(coupon.amountOff);
    if (coupon.maxDiscountAmount) discount = Math.min(discount, Number(coupon.maxDiscountAmount));
  }
  discount = Math.max(0, Math.min(discount, subtotal));
  const tax = 0;
  const deliveryFee = 0;
  const total = subtotal - discount + tax + deliveryFee;

  // order no retry
  for (let attempt = 0; attempt < 5; attempt++) {
    const orderNo = generateOrderNo();
    try {
      const order = await prisma.$transaction(async (tx) => {
        const created = await tx.order.create({
          data: {
            orderNo,
            branchId: input.branchId,
            userId,
            addressId: input.addressId,
            couponId: coupon?.id,
            status: OrderStatus.PENDING,
            notes: input.notes,
            isOnline: input.isOnline ?? true,
            subtotal: String(subtotal),
            discount: String(discount),
            tax: String(tax),
            deliveryFee: String(deliveryFee),
            total: String(total),
            placedAt: new Date()
          }
        });

        await tx.orderItem.createMany({
          data: cart.items.map((it) => ({
            orderId: created.id,
            productId: it.productId,
            nameSnapshot: it.product.name,
            unitPrice: it.product.price,
            quantity: it.quantity,
            lineTotal: String(Number(it.product.price) * it.quantity)
          }))
        });

        await tx.payment.create({
          data: {
            orderId: created.id,
            provider: PaymentProvider.RAZORPAY,
            status: PaymentStatus.PENDING,
            amount: String(total),
            currency: "INR"
          }
        });

        // close cart
        await tx.cart.update({ where: { id: cart.id }, data: { status: "CHECKED_OUT" } });

        return tx.order.findUniqueOrThrow({
          where: { id: created.id },
          include: { items: true, payment: true }
        });
      });

      emitToBranch(order.branchId, "order:created", { orderId: order.id, orderNo: order.orderNo, status: order.status });
      emitToOrder(order.id, "order:status", { orderId: order.id, status: order.status });

      return order;
    } catch (e: any) {
      // unique orderNo collision
      if (String(e?.code) === "P2002") continue;
      throw e;
    }
  }

  throw badRequest("Failed to create order. Please try again.");
}

export async function listBranchOrders(branchId: string, status?: OrderStatus) {
  return prisma.order.findMany({
    where: { branchId, deletedAt: null, status: status ?? undefined },
    orderBy: { placedAt: "desc" },
    include: { items: true, payment: true, user: true }
  });
}

export async function getOrder(orderId: string) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, deletedAt: null },
    include: { items: true, payment: true, address: true }
  });
  if (!order) throw notFound("Order not found");
  return order;
}

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  const order = await prisma.order.update({
    where: { id: orderId },
    data: {
      status,
      preparedAt: status === OrderStatus.READY ? new Date() : undefined,
      completedAt: status === OrderStatus.COMPLETED ? new Date() : undefined
    }
  });

  emitToBranch(order.branchId, "order:status", { orderId: order.id, status: order.status });
  emitToOrder(order.id, "order:status", { orderId: order.id, status: order.status });
  return order;
}

