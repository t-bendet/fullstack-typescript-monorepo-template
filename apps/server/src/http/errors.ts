import { Prisma } from "@repo/database";
import {
  AppError,
  createErrorResponse,
  ErrorCode,
  validationError,
} from "@repo/domain";
import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { clearSession } from "../auth/cookies.js";
import { env } from "../env.js";

function normalize(error: unknown): AppError | undefined {
  if (error instanceof AppError) return error;
  if (error instanceof ZodError) return validationError(error);
  if (error instanceof Prisma.PrismaClientValidationError) {
    return new AppError("Invalid query data.", ErrorCode.VALIDATION_ERROR);
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case "P2023":
        return new AppError(
          String(error.meta?.message ?? "Invalid ID"),
          ErrorCode.INVALID_ID,
        );
      case "P2002":
        return new AppError(
          `Duplicate field value: ${error.meta?.target}. Please use another value!`,
          ErrorCode.DUPLICATE_ENTRY,
        );
      case "P2025":
        return new AppError(
          "No document found with that ID",
          ErrorCode.NOT_FOUND,
        );
    }
  }
}

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  req,
  res,
  next,
) => {
  if (res.headersSent) return next(error);
  const development = env.NODE_ENV === "development";
  const failure = normalize(error);
  if (failure?.code === ErrorCode.INVALID_CREDENTIALS) clearSession(req, res);

  const internalMessage =
    development && error instanceof Error
      ? error.message
      : "Something went very wrong!";
  const statusCode = failure?.statusCode ?? 500;
  res.status(statusCode).json(
    createErrorResponse({
      code: failure?.code ?? ErrorCode.INTERNAL_ERROR,
      statusCode,
      message: failure?.message ?? internalMessage,
      details: failure?.details,
      stack: development && error instanceof Error ? error.stack : undefined,
    }),
  );
};
