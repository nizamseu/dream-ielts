import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/api-error";
import { logger } from "../utils/logger";

/**
 * Global error handling middleware.
 * Must be registered last in the middleware chain.
 */
export function errorMiddleware(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  // Handle ApiError
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      code: err.code,
      details: err.details,
    });
  }

  // Handle Prisma errors
  if (err.name === "PrismaClientKnownRequestError") {
    const prismaErr = err as any;
    if (prismaErr.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A record with this value already exists",
        code: "CONFLICT",
        details: prismaErr.meta,
      });
    }
    if (prismaErr.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Record not found",
        code: "NOT_FOUND",
      });
    }
  }

  // Log unexpected errors
  logger.error({ err }, "Unhandled error");

  return res.status(500).json({
    success: false,
    message:
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message,
    code: "INTERNAL_ERROR",
  });
}
