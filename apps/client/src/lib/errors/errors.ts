import {
  AppError,
  ErrorCode,
  ErrorResponseSchema,
  validationError,
} from "@repo/domain";
import { isAxiosError } from "axios";
import { ZodError } from "zod";

export function normalizeError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (error instanceof ZodError) return validationError(error, 422);

  if (isAxiosError(error)) {
    if (!error.response) {
      return new AppError(
        "Network connection failed. Please check your internet connection.",
        ErrorCode.EXTERNAL_SERVICE_ERROR,
        503,
      );
    }
    const result = ErrorResponseSchema.safeParse(error.response.data);
    if (result.success) {
      const { message, code, statusCode, details } = result.data.error;
      return new AppError(message, code, statusCode, details);
    }
    return new AppError(
      "Something went very wrong!",
      ErrorCode.INTERNAL_ERROR,
      error.response.status,
    );
  }

  return new AppError(
    "We encountered an unexpected issue. Please try again later.",
    ErrorCode.INTERNAL_ERROR,
  );
}

export function isCriticalError(error: AppError): boolean {
  return (
    error.statusCode >= 500 ||
    error.code === ErrorCode.INTERNAL_ERROR ||
    error.code === ErrorCode.EXTERNAL_SERVICE_ERROR
  );
}
