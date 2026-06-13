import type { RequestHandler } from "express";
import type { ZodSchema } from "zod";
import { badRequest } from "../utils/errors";

export function validateQuery<T>(schema: ZodSchema<T>): RequestHandler {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req.query);
    if (!parsed.success) return next(badRequest("Validation failed", parsed.error.flatten()));
    req.query = parsed.data as any;
    next();
  };
}

