import { AppError, ErrorCode } from "@repo/domain";
import rateLimit from "express-rate-limit";
import ms from "ms";

function limiter(
  duration: ms.StringValue,
  {
    message,
    ...options
  }: { limit: number; message: string; skipSuccessfulRequests?: boolean },
) {
  return rateLimit({
    ...options,
    windowMs: ms(duration),
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, _res, next) =>
      next(
        new AppError(
          `${message} Please try again in ${duration}.`,
          ErrorCode.TOO_MANY_REQUESTS,
        ),
      ),
  });
}

export const apiLimiter = limiter("15 minutes", {
  limit: 500,
  message: "Too many requests from this IP.",
});

export const loginLimiter = limiter("15 minutes", {
  limit: 10,
  message: "Too many login attempts.",
  skipSuccessfulRequests: true,
});

export const signupLimiter = limiter("1 hour", {
  limit: 5,
  message: "Too many accounts created.",
});
