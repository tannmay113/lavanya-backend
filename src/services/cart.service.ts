import { prisma } from "../prisma/client";
import { badRequest, notFound } from "../utils/errors";

export async function getOrCreateActiveCart(userId: string, branchId: string) {
  const existing = await prisma.cart.findFirst({
    where: { userId, branchId, status: "ACTIVE", deletedAt: null },
    include: { items: { include: { product: true } } }
  });
  if (existing) return existing;

  return prisma.cart.create({
    data: { userId, branchId, status: "ACTIVE" },
    include: { items: { include: { product: true } } }
  });
}

export async function addItemToCart(userId: string, input: { branchId: string; productId: string; quantity: number }) {
  const product = await prisma.product.findFirst({
    where: { id: input.productId, branchId: input.branchId, deletedAt: null, isAvailable: true }
  });
  if (!product) throw notFound("Product not found");

  const cart = await getOrCreateActiveCart(userId, input.branchId);

  const existing = await prisma.cartItem.findUnique({
    where: { cartId_productId: { cartId: cart.id, productId: product.id } }
  });

  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: { increment: input.quantity } }
    });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId: product.id,
        quantity: input.quantity,
        unitPrice: product.price
      }
    });
  }

  return prisma.cart.findUniqueOrThrow({
    where: { id: cart.id },
    include: { items: { include: { product: true } } }
  });
}

export async function updateCartItem(userId: string, cartItemId: string, quantity: number) {
  const item = await prisma.cartItem.findUnique({
    where: { id: cartItemId },
    include: { cart: true, product: true }
  });
  if (!item || item.cart.userId !== userId) throw notFound("Cart item not found");
  if (quantity < 1) throw badRequest("Quantity must be >= 1");

  await prisma.cartItem.update({ where: { id: cartItemId }, data: { quantity } });
  return prisma.cart.findUniqueOrThrow({
    where: { id: item.cartId },
    include: { items: { include: { product: true } } }
  });
}

export async function removeCartItem(userId: string, cartItemId: string) {
  const item = await prisma.cartItem.findUnique({
    where: { id: cartItemId },
    include: { cart: true }
  });
  if (!item || item.cart.userId !== userId) throw notFound("Cart item not found");

  await prisma.cartItem.delete({ where: { id: cartItemId } });
  return prisma.cart.findUniqueOrThrow({
    where: { id: item.cartId },
    include: { items: { include: { product: true } } }
  });
}

export async function getMyActiveCart(userId: string, branchId: string) {
  return prisma.cart.findFirst({
    where: { userId, branchId, status: "ACTIVE", deletedAt: null },
    include: { items: { include: { product: true } } }
  });
}

