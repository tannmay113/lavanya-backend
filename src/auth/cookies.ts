import type { Response } from "express";
import { env } from "../config/env";

const baseCookie = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: env.COOKIE_SECURE
};

export function setRefreshCookie(res: Response, token: string) {
  res.cookie("lp_refresh", token, {
    ...baseCookie,
    path: `${env.API_PREFIX}/auth/refresh`,
    domain: env.COOKIE_DOMAIN || undefined,
    maxAge: 1000 * 60 * 60 * 24 * 30 // 30d (client-side hint)
  });
}

export function clearRefreshCookie(res: Response) {
  res.clearCookie("lp_refresh", {
    ...baseCookie,
    path: `${env.API_PREFIX}/auth/refresh`,
    domain: env.COOKIE_DOMAIN || undefined
  });
}

