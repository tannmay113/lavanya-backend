import jwt from "jsonwebtoken";
import { env } from "../config/env";

export type JwtAccessPayload = {
  sub: string;
  roles: string[];
  branchId?: string;
};

export type JwtRefreshPayload = {
  sub: string;
  sid: string;
};

export function signAccessToken(payload: JwtAccessPayload) {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, { expiresIn: env.JWT_ACCESS_EXPIRES_IN });
}

export function signRefreshToken(payload: JwtRefreshPayload) {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_EXPIRES_IN });
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtAccessPayload;
}

export function verifyRefreshToken(token: string) {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as JwtRefreshPayload;
}

