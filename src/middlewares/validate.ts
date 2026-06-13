import type { RequestHandler } from "express";
import type { ZodSchema } from "zod";
import { badRequest } from "../utils/errors";

export function validateBody<T>(schema: ZodSchema<T>): RequestHandler {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return next(badRequest("Validation failed", parsed.error.flatten()));
    req.body = parsed.data;
    next();
  };
}

