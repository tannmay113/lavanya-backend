import type { ErrorRequestHandler } from "express";
import { AppError } from "../utils/errors";
import { logger } from "../utils/logger";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const appErr = err instanceof AppError ? err : undefined;

  const statusCode = appErr?.statusCode ?? 500;
  const code = appErr?.code ?? "INTERNAL_ERROR";
  const message = appErr?.message ?? "Internal server error";

  if (statusCode >= 500) {
    logger.error({ err }, "Unhandled error");
  }

  res.status(statusCode).json({
    success: false,
    code,
    message,
    details: appErr?.details
  });
};

