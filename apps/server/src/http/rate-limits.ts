import { AppError, ErrorCode } from "@repo/domain";
import rateLimit, { type Options } from "express-rate-limit";

const policy = {
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res, next, { message }) =>
    next(new AppError(message, ErrorCode.TOO_MANY_REQUESTS)),
} satisfies Partial<Options>;

const minute = 60_000;

export const apiLimiter = rateLimit({
  ...policy,
  limit: 500,
  windowMs: 15 * minute,
  message: "Too many requests from this IP, please try again in 15 minutes!",
});

export const loginLimiter = rateLimit({
  ...policy,
  limit: 10,
  windowMs: 15 * minute,
  message: "Too many login attempts. Please try again in 15 minutes.",
  skipSuccessfulRequests: true,
});

export const signupLimiter = rateLimit({
  ...policy,
  limit: 5,
  windowMs: 60 * minute,
  message: "Too many accounts created. Please try again in an hour.",
});
