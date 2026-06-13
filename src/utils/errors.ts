export class AppError extends Error {
  public statusCode: number;
  public code: string;
  public details?: unknown;

  constructor(opts: { message: string; statusCode?: number; code?: string; details?: unknown }) {
    super(opts.message);
    this.name = "AppError";
    this.statusCode = opts.statusCode ?? 500;
    this.code = opts.code ?? "INTERNAL_ERROR";
    this.details = opts.details;
  }
}

export const notFound = (message = "Not found") =>
  new AppError({ message, statusCode: 404, code: "NOT_FOUND" });

export const unauthorized = (message = "Unauthorized") =>
  new AppError({ message, statusCode: 401, code: "UNAUTHORIZED" });

export const forbidden = (message = "Forbidden") =>
  new AppError({ message, statusCode: 403, code: "FORBIDDEN" });

export const badRequest = (message = "Bad request", details?: unknown) =>
  new AppError({ message, statusCode: 400, code: "BAD_REQUEST", details });

