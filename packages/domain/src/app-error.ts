import { z } from "zod";
import {
  ErrorCode,
  ErrorCodeSchema,
  ERROR_CODE_TO_STATUS,
} from "./error-codes.js";

const ErrorDetailSchema = z.object({
  code: z.string(),
  message: z.string(),
  path: z.array(z.string()).optional(),
});

export type ErrorDetail = z.infer<typeof ErrorDetailSchema>;

export const ErrorObjectSchema = z.object({
  code: ErrorCodeSchema,
  message: z.string(),
  details: z.array(ErrorDetailSchema).optional(),
  stack: z.string().optional(),
  statusCode: z.number(),
});

export type ErrorObject = z.infer<typeof ErrorObjectSchema>;

export class AppError extends Error implements ErrorObject {
  constructor(
    message: string,
    readonly code: ErrorCode,
    readonly statusCode: number = ERROR_CODE_TO_STATUS[code],
    readonly details?: ErrorDetail[],
  ) {
    super(message);
  }
}

export function validationError(error: z.ZodError, statusCode?: number) {
  return new AppError(
    `Validation failed: ${error.issues.length} error(s)`,
    ErrorCode.VALIDATION_ERROR,
    statusCode,
    error.issues.map(({ code, message, path }) => ({
      code,
      message,
      path: path.length ? path.map(String) : undefined,
    })),
  );
}
