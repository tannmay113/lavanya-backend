import type { RequestHandler } from "express";
import { validateBody } from "../middlewares/validate";
import { addToCartSchema, createOrderFromCartSchema, updateCartItemSchema } from "../validators/cart.validators";
import { addItemToCart, getMyActiveCart, removeCartItem, updateCartItem } from "../services/cart.service";
import { createOrderFromCart } from "../services/order.service";

export const getMyCart: RequestHandler = async (req, res) => {
  const branchId = req.query.branchId as string | undefined;
  if (!branchId) return res.status(400).json({ success: false, message: "branchId is required" });
  const cart = await getMyActiveCart(req.auth!.userId, branchId);
  res.json({ success: true, cart });
};

export const addToCart: RequestHandler[] = [
  validateBody(addToCartSchema),
  async (req, res) => {
    const cart = await addItemToCart(req.auth!.userId, req.body);
    res.json({ success: true, cart });
  }
];

export const patchCartItem: RequestHandler[] = [
  validateBody(updateCartItemSchema),
  async (req, res) => {
    const cart = await updateCartItem(req.auth!.userId, req.params.cartItemId, req.body.quantity);
    res.json({ success: true, cart });
  }
];

export const deleteCartItem: RequestHandler = async (req, res) => {
  const cart = await removeCartItem(req.auth!.userId, req.params.cartItemId);
  res.json({ success: true, cart });
};

export const checkout: RequestHandler[] = [
  validateBody(createOrderFromCartSchema),
  async (req, res) => {
    const order = await createOrderFromCart(req.auth!.userId, req.body);
    res.status(201).json({ success: true, order });
  }
];

