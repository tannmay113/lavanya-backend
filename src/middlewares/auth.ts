import type { RequestHandler } from "express";
import { verifyAccessToken } from "../auth/tokens";
import { unauthorized, forbidden } from "../utils/errors";

declare global {
  namespace Express {
    interface Request {
      auth?: { userId: string; roles: string[]; branchId?: string };
    }
  }
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return next(unauthorized("Missing access token"));
  const token = header.slice("Bearer ".length);

  try {
    const payload = verifyAccessToken(token);
    req.auth = { userId: payload.sub, roles: payload.roles, branchId: payload.branchId };
    next();
  } catch {
    next(unauthorized("Invalid or expired access token"));
  }
};

export function requireRoles(...roles: string[]): RequestHandler {
  return (req, _res, next) => {
    const userRoles = req.auth?.roles ?? [];
    if (!roles.some((r) => userRoles.includes(r))) return next(forbidden("Insufficient role"));
    next();
  };
}

