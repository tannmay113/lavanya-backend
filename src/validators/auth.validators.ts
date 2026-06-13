import { z } from "zod";

export const requestOtpSchema = z.object({
  channel: z.enum(["PHONE", "EMAIL"]),
  identifier: z.string().min(3)
});

export const verifyOtpSchema = z.object({
  channel: z.enum(["PHONE", "EMAIL"]),
  identifier: z.string().min(3),
  otp: z.string().min(4).max(8)
});

export const googleLoginSchema = z.object({
  idToken: z.string().min(20)
});

export const refreshSchema = z.object({
  // cookie-based; body optional for future
});

