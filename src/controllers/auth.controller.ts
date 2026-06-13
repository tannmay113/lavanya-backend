import type { RequestHandler } from "express";
import { OTPChannel } from ".prisma/client";
import { validateBody } from "../middlewares/validate";
import { googleLoginSchema, requestOtpSchema, verifyOtpSchema } from "../validators/auth.validators";
import { createLoginOtp, verifyLoginOtp } from "../services/otp.service";
import { getOrCreateUserForOtp, issueSession, rotateRefreshToken } from "../services/auth.service";
import { badRequest, unauthorized } from "../utils/errors";
import { setRefreshCookie, clearRefreshCookie } from "../auth/cookies";
import { verifyRefreshToken } from "../auth/tokens";
import { prisma } from "../prisma/client";
import { sha256 } from "../utils/crypto";
import { verifyGoogleIdToken } from "../services/googleAuth.service";

export const requestOtp: RequestHandler[] = [
  validateBody(requestOtpSchema),
  async (req, res) => {
    const { channel, identifier } = req.body as { channel: "PHONE" | "EMAIL"; identifier: string };
    const result = await createLoginOtp(channel as OTPChannel, identifier);
    res.json({ success: true, expiresAt: result.expiresAt, devOtp: result.otp });
  }
];

export const verifyOtp: RequestHandler[] = [
  validateBody(verifyOtpSchema),
  async (req, res, next) => {
    const { channel, identifier, otp } = req.body as {
      channel: "PHONE" | "EMAIL";
      identifier: string;
      otp: string;
    };

    const verified = await verifyLoginOtp(channel as OTPChannel, identifier, otp);
    if (!verified.ok) return next(badRequest("Invalid OTP", verified));

    const user = await getOrCreateUserForOtp(channel as OTPChannel, identifier);
    const { accessToken, refreshToken } = await issueSession(user.id, {
      userAgent: req.headers["user-agent"],
      ip: req.ip
    });

    setRefreshCookie(res, refreshToken);
    res.json({ success: true, accessToken, user: { id: user.id, email: user.email, phone: user.phone, name: user.name } });
  }
];

export const refresh: RequestHandler = async (req, res, next) => {
  const cookieToken = req.cookies?.lp_refresh as string | undefined;
  const token = cookieToken ?? (req.body?.refreshToken as string | undefined);
  if (!token) return next(unauthorized("Missing refresh token"));

  let payload: { sub: string; sid: string };
  try {
    payload = verifyRefreshToken(token);
  } catch {
    return next(unauthorized("Invalid refresh token"));
  }

  const rotated = await rotateRefreshToken(payload.sid, token);
  if (!rotated.ok) return next(unauthorized("Refresh revoked"));

  setRefreshCookie(res, rotated.refreshToken);
  res.json({ success: true, accessToken: rotated.accessToken });
};

export const logout: RequestHandler = async (req, res) => {
  const cookieToken = req.cookies?.lp_refresh as string | undefined;
  if (cookieToken) {
    // best-effort revoke
    await prisma.session.updateMany({
      where: { refreshTokenHash: sha256(cookieToken), revokedAt: null },
      data: { revokedAt: new Date() }
    });
  }
  clearRefreshCookie(res);
  res.json({ success: true });
};

export const googleLogin: RequestHandler[] = [
  validateBody(googleLoginSchema),
  async (req, res, next) => {
    const { idToken } = req.body as { idToken: string };
    let profile: Awaited<ReturnType<typeof verifyGoogleIdToken>>;
    try {
      profile = await verifyGoogleIdToken(idToken);
    } catch (e) {
      return next(e);
    }

    const user = await prisma.user.upsert({
      where: profile.email ? { email: profile.email.toLowerCase() } : { googleId: profile.googleId },
      update: {
        googleId: profile.googleId,
        email: profile.email?.toLowerCase(),
        name: profile.name,
        avatarUrl: profile.avatarUrl,
        isActive: true
      },
      create: {
        googleId: profile.googleId,
        email: profile.email?.toLowerCase(),
        name: profile.name,
        avatarUrl: profile.avatarUrl,
        isActive: true
      }
    });

    const { accessToken, refreshToken } = await issueSession(user.id, {
      userAgent: req.headers["user-agent"],
      ip: req.ip
    });

    setRefreshCookie(res, refreshToken);
    res.json({ success: true, accessToken, user: { id: user.id, email: user.email, phone: user.phone, name: user.name } });
  }
];

