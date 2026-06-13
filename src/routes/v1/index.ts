import { Router } from "express";
import { authRouter } from "./auth.routes";
import { productRouter } from "./product.routes";
import { categoryRouter } from "./category.routes";
import { cartRouter } from "./cart.routes";
import { orderRouter } from "./order.routes";
import { paymentRouter } from "./payment.routes";
import { branchRouter } from "./branch.routes";

export const v1Router = Router();

v1Router.use("/auth", authRouter);
v1Router.use("/products", productRouter);
v1Router.use("/categories", categoryRouter);
v1Router.use("/cart", cartRouter);
v1Router.use("/orders", orderRouter);
v1Router.use("/payments", paymentRouter);
v1Router.use("/branches", branchRouter);

