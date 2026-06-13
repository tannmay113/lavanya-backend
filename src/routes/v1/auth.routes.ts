import { Router } from "express";
import { googleLogin, logout, refresh, requestOtp, verifyOtp } from "../../controllers/auth.controller";
import { getMe } from "../../controllers/me.controller";
import { requireAuth } from "../../middlewares/auth";

export const authRouter = Router();

authRouter.post("/otp/request", ...requestOtp);
authRouter.post("/otp/verify", ...verifyOtp);
authRouter.post("/google", ...googleLogin);
authRouter.post("/refresh", refresh);
authRouter.post("/logout", logout);
authRouter.get("/me", requireAuth, getMe);

