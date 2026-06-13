import { prisma } from "../prisma/client";
import { OTPChannel } from ".prisma/client";
import { sha256 } from "../utils/crypto";
import { signAccessToken, signRefreshToken } from "../auth/tokens";

export async function getOrCreateUserForOtp(channel: OTPChannel, identifier: string) {
  if (channel === "EMAIL") {
    return prisma.user.upsert({
      where: { email: identifier.toLowerCase() },
      update: { isActive: true },
      create: { email: identifier.toLowerCase(), isActive: true }
    });
  }
  return prisma.user.upsert({
    where: { phone: identifier },
    update: { isActive: true },
    create: { phone: identifier, isActive: true }
  });
}

export async function issueSession(userId: string, opts?: { userAgent?: string; ip?: string }) {
  const refreshTokenPlain = signRefreshToken({ sub: userId, sid: cryptoRandomId() });
  const refreshTokenHash = sha256(refreshTokenPlain);
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30);

  const session = await prisma.session.create({
    data: {
      userId,
      refreshTokenHash,
      userAgent: opts?.userAgent,
      ip: opts?.ip,
      expiresAt
    }
  });

  const roles = await prisma.userRole.findMany({
    where: { userId },
    include: { role: true }
  });

  const accessToken = signAccessToken({
    sub: userId,
    roles: roles.map((r) => r.role.name)
  });

  // Re-sign refresh token with actual session id for tracing (keeps structure stable)
  const refreshToken = signRefreshToken({ sub: userId, sid: session.id });

  // store hash for this refresh token version
  await prisma.session.update({
    where: { id: session.id },
    data: { refreshTokenHash: sha256(refreshToken) }
  });

  return { accessToken, refreshToken, sessionId: session.id };
}

export async function rotateRefreshToken(sessionId: string, refreshToken: string) {
  const session = await prisma.session.findUnique({ where: { id: sessionId } });
  if (!session) return { ok: false as const };
  if (session.revokedAt) return { ok: false as const };
  if (session.expiresAt.getTime() < Date.now()) return { ok: false as const };

  const valid = sha256(refreshToken) === session.refreshTokenHash;
  if (!valid) return { ok: false as const };

  const newRefresh = signRefreshToken({ sub: session.userId, sid: session.id });
  await prisma.session.update({
    where: { id: session.id },
    data: { refreshTokenHash: sha256(newRefresh) }
  });

  const roles = await prisma.userRole.findMany({
    where: { userId: session.userId },
    include: { role: true }
  });

  const accessToken = signAccessToken({
    sub: session.userId,
    roles: roles.map((r) => r.role.name)
  });

  return { ok: true as const, accessToken, refreshToken: newRefresh };
}

function cryptoRandomId() {
  // Non-guessable session id seed (used only inside JWT refresh payload prior to session creation)
  return require("crypto").randomBytes(18).toString("hex");
}

