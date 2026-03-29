export class ApiError extends Error {
  public statusCode: number;
  public code?: string;
  public details?: unknown;

  constructor(statusCode: number, message: string, details?: unknown, code?: string) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.name = "ApiError";
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message: string, details?: unknown) {
    return new ApiError(400, message, details, "BAD_REQUEST");
  }

  static unauthorized(message = "Unauthorized") {
    return new ApiError(401, message, undefined, "UNAUTHORIZED");
  }

  static forbidden(message = "Forbidden") {
    return new ApiError(403, message, undefined, "FORBIDDEN");
  }

  static notFound(message = "Resource not found") {
    return new ApiError(404, message, undefined, "NOT_FOUND");
  }

  static conflict(message: string, details?: unknown) {
    return new ApiError(409, message, details, "CONFLICT");
  }

  static quotaExceeded(message: string, details?: unknown) {
    return new ApiError(402, message, details, "QUOTA_EXCEEDED");
  }

  static internal(message = "Internal server error") {
    return new ApiError(500, message, undefined, "INTERNAL_ERROR");
  }
}
