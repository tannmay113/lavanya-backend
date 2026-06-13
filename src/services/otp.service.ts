import { OTPChannel, OTPPurpose } from ".prisma/client";
import { prisma } from "../prisma/client";
import { env } from "../config/env";
import { randomNumericCode, sha256 } from "../utils/crypto";

const OTP_TTL_MINUTES = 10;
const OTP_MAX_ATTEMPTS = 5;

export async function createLoginOtp(channel: OTPChannel, identifier: string) {
  const otp = randomNumericCode(6);
  const otpHash = sha256(`${otp}:${env.OTP_PEPPER}`);
  const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60_000);

  await prisma.oTPVerification.create({
    data: {
      channel,
      purpose: OTPPurpose.LOGIN,
      identifier,
      otpHash,
      expiresAt
    }
  });

  // TODO: integrate SMS/Email provider. For now we return OTP only in development.
  const isDev = env.NODE_ENV !== "production";
  return { expiresAt, otp: isDev ? otp : undefined };
}

export async function verifyLoginOtp(channel: OTPChannel, identifier: string, otp: string) {
  const latest = await prisma.oTPVerification.findFirst({
    where: { channel, identifier, purpose: OTPPurpose.LOGIN },
    orderBy: { createdAt: "desc" }
  });
  if (!latest) return { ok: false as const, reason: "OTP_NOT_FOUND" as const };
  if (latest.consumedAt) return { ok: false as const, reason: "OTP_ALREADY_USED" as const };
  if (latest.expiresAt.getTime() < Date.now()) return { ok: false as const, reason: "OTP_EXPIRED" as const };
  if (latest.attempts >= OTP_MAX_ATTEMPTS) return { ok: false as const, reason: "OTP_LOCKED" as const };

  const expected = sha256(`${otp}:${env.OTP_PEPPER}`);
  if (expected !== latest.otpHash) {
    await prisma.oTPVerification.update({
      where: { id: latest.id },
      data: { attempts: { increment: 1 } }
    });
    return { ok: false as const, reason: "OTP_INVALID" as const };
  }

  await prisma.oTPVerification.update({
    where: { id: latest.id },
    data: { consumedAt: new Date() }
  });

  return { ok: true as const };
}

